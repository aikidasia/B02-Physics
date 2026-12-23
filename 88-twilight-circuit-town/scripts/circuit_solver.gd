class_name CircuitSolver
extends RefCounted
## Evaluates Series vs. Parallel branches, voltage division, current draw, and burnout faults.

const DIRS: Array[Vector2i] = [
	Vector2i(1, 0),
	Vector2i(-1, 0),
	Vector2i(0, 1),
	Vector2i(0, -1),
]


## Evaluates the electrical network.
## edges: Dictionary of edge_key(a, b) -> true
## buildings: Dictionary of Vector2i -> Dictionary {
##   "resistance": float, "min_voltage": float, "burned_out": bool, "kind": String
## }
## Returns Dictionary:
## {
##   "bus_tiles": Dictionary (Vector2i -> true),
##   "powered_edges": Dictionary (edge_key -> float voltage_ratio 0..1),
##   "building_results": Dictionary (Vector2i -> {
##       "voltage": float, "current": float, "powered": bool,
##       "bright": bool, "topology": String ("off"|"parallel"|"series"|"burned_out"|"tripped"),
##       "chain_size": int
##   }),
##   "total_current": float,
##   "overloaded": bool,
## }
static func solve(
	battery_cell: Vector2i,
	source_voltage: float,
	max_current: float,
	breaker_tripped: bool,
	edges: Dictionary,
	buildings: Dictionary
) -> Dictionary:
	var bus_tiles: Dictionary = {}
	var powered_edges: Dictionary = {}
	var building_results: Dictionary = {}

	for cell in buildings.keys():
		var b: Dictionary = buildings[cell]
		var topo := "tripped" if breaker_tripped else ("burned_out" if bool(b.get("burned_out", false)) else "off")
		building_results[cell] = {
			"voltage": 0.0,
			"current": 0.0,
			"powered": false,
			"bright": false,
			"topology": topo,
			"chain_size": 0,
		}

	if breaker_tripped:
		return {
			"bus_tiles": bus_tiles,
			"powered_edges": powered_edges,
			"building_results": building_results,
			"total_current": 0.0,
			"overloaded": false,
		}

	# Step 1: BFS from battery_cell through street tiles (never stepping OUT of a building tile)
	# to find the Main Supply Bus at full source_voltage.
	var queue: Array[Vector2i] = [battery_cell]
	bus_tiles[battery_cell] = true
	var q_idx := 0
	while q_idx < queue.size():
		var cur: Vector2i = queue[q_idx]
		q_idx += 1
		for d in DIRS:
			var nxt: Vector2i = cur + d
			var ek := IsoMath.edge_key(cur, nxt)
			if not edges.has(ek):
				continue
			if buildings.has(nxt):
				# Connects bus to a building root; mark edge as potentially live later
				continue
			if not bus_tiles.has(nxt):
				bus_tiles[nxt] = true
				powered_edges[ek] = 1.0
				queue.append(nxt)
			else:
				powered_edges[ek] = 1.0

	# Step 2: Identify all buildings directly connected to bus_tiles (branch roots).
	var root_buildings: Array[Vector2i] = []
	for cell in buildings.keys():
		for d in DIRS:
			var nb: Vector2i = cell + d
			var ek := IsoMath.edge_key(cell, nb)
			if edges.has(ek) and bus_tiles.has(nb):
				root_buildings.append(cell)
				break

	# Step 3: For each root building, explore any downstream non-bus series component.
	# If a downstream building is ALSO a root building (touches bus_tiles directly),
	# it is powered independently in parallel rather than forced into series.
	var root_set: Dictionary = {}
	for rb in root_buildings:
		root_set[rb] = true

	var visited_downstream: Dictionary = {}
	var total_current: float = 0.0

	for rb in root_buildings:
		var chain_buildings: Array[Vector2i] = [rb]
		var chain_edges: Array[String] = []
		# Add bus-to-root edges
		for d in DIRS:
			var nb: Vector2i = rb + d
			var ek := IsoMath.edge_key(rb, nb)
			if edges.has(ek) and bus_tiles.has(nb):
				chain_edges.append(ek)

		# BFS downstream from rb without entering bus_tiles or other root buildings
		var sub_q: Array[Vector2i] = [rb]
		var sub_visited: Dictionary = {rb: true}
		var sq_idx := 0
		while sq_idx < sub_q.size():
			var cur: Vector2i = sub_q[sq_idx]
			sq_idx += 1
			for d in DIRS:
				var nxt: Vector2i = cur + d
				var ek := IsoMath.edge_key(cur, nxt)
				if not edges.has(ek):
					continue
				if bus_tiles.has(nxt):
					continue
				if root_set.has(nxt) and nxt != rb:
					continue
				if visited_downstream.has(nxt):
					continue
				if not sub_visited.has(nxt):
					sub_visited[nxt] = true
					chain_edges.append(ek)
					sub_q.append(nxt)
					if buildings.has(nxt):
						chain_buildings.append(nxt)
						visited_downstream[nxt] = true

		# Check if ANY building in this series chain is burned out (open circuit!)
		var any_burned := false
		for bc in chain_buildings:
			var bdict: Dictionary = buildings[bc]
			if bool(bdict.get("burned_out", false)):
				any_burned = true
				break

		if any_burned:
			for bc in chain_buildings:
				var bdict: Dictionary = buildings[bc]
				var is_self_burned := bool(bdict.get("burned_out", false))
				building_results[bc] = {
					"voltage": 0.0,
					"current": 0.0,
					"powered": false,
					"bright": false,
					"topology": "burned_out" if is_self_burned else "series_open",
					"chain_size": chain_buildings.size(),
				}
			continue

		# Compute total series resistance for this branch
		var r_total: float = 0.0
		for bc in chain_buildings:
			var bdict: Dictionary = buildings[bc]
			r_total += maxf(0.5, float(bdict.get("resistance", 3.0)))

		var i_branch: float = source_voltage / r_total
		total_current += i_branch

		var is_series: bool = chain_buildings.size() > 1
		var v_ratio: float = clampf(1.0 / float(chain_buildings.size()), 0.35, 1.0)
		for ek in chain_edges:
			powered_edges[ek] = maxf(float(powered_edges.get(ek, 0.0)), v_ratio)

		for bc in chain_buildings:
			var bdict: Dictionary = buildings[bc]
			var r_b: float = maxf(0.5, float(bdict.get("resistance", 3.0)))
			var v_b: float = i_branch * r_b
			var min_v: float = float(bdict.get("min_voltage", 10.0))
			var is_bright: bool = v_b >= min_v - 0.05
			building_results[bc] = {
				"voltage": v_b,
				"current": i_branch,
				"powered": true,
				"bright": is_bright,
				"topology": "series" if is_series else "parallel",
				"chain_size": chain_buildings.size(),
			}

	var overloaded: bool = total_current > max_current + 0.05
	return {
		"bus_tiles": bus_tiles,
		"powered_edges": powered_edges,
		"building_results": building_results,
		"total_current": total_current,
		"overloaded": overloaded,
	}
