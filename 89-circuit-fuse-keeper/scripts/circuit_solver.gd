class_name CircuitSolver
extends RefCounted

## Pure Ohm's Law & Electrical Power circuit solver + handcrafted level data
## and EIA 4-band resistor color code lookup.

const RESISTOR_CATALOG: Array[Dictionary] = [
	{"id": "r10",   "ohms": 10.0,   "label": "10 Ω",   "short": "10Ω",   "is_jumper": false},
	{"id": "r22",   "ohms": 22.0,   "label": "22 Ω",   "short": "22Ω",   "is_jumper": false},
	{"id": "r47",   "ohms": 47.0,   "label": "47 Ω",   "short": "47Ω",   "is_jumper": false},
	{"id": "r100",  "ohms": 100.0,  "label": "100 Ω",  "short": "100Ω",  "is_jumper": false},
	{"id": "r220",  "ohms": 220.0,  "label": "220 Ω",  "short": "220Ω",  "is_jumper": false},
	{"id": "r470",  "ohms": 470.0,  "label": "470 Ω",  "short": "470Ω",  "is_jumper": false},
	{"id": "r1000", "ohms": 1000.0, "label": "1 kΩ",   "short": "1kΩ",   "is_jumper": false},
	{"id": "wire",  "ohms": 0.0,    "label": "Jumper", "short": "0Ω",    "is_jumper": true},
]

const BAND_COLORS: Dictionary = {
	0: Color(0.11, 0.11, 0.13), # Black
	1: Color(0.48, 0.24, 0.10), # Brown
	2: Color(0.84, 0.16, 0.16), # Red
	3: Color(0.95, 0.48, 0.10), # Orange
	4: Color(0.96, 0.84, 0.14), # Yellow
	5: Color(0.14, 0.62, 0.26), # Green
	6: Color(0.16, 0.42, 0.86), # Blue
	7: Color(0.55, 0.24, 0.78), # Violet
	8: Color(0.52, 0.54, 0.58), # Gray
	9: Color(0.96, 0.96, 0.98), # White
}
const GOLD_COLOR := Color(0.85, 0.69, 0.22)

static func get_resistor_bands(ohms: float) -> Array[Color]:
	var val := int(round(ohms))
	if val <= 0:
		return [Color(0.25, 0.78, 0.92), Color(0.25, 0.78, 0.92), Color(0.25, 0.78, 0.92), GOLD_COLOR]
	var mult := 0
	var sig := val
	while sig >= 100:
		sig = int(round(float(sig) / 10.0))
		mult += 1
	var d1 := clampi(sig / 10, 0, 9)
	var d2 := clampi(sig % 10, 0, 9)
	var m := clampi(mult, 0, 6)
	return [
		BAND_COLORS.get(d1, BAND_COLORS[0]),
		BAND_COLORS.get(d2, BAND_COLORS[0]),
		BAND_COLORS.get(m, BAND_COLORS[0]),
		GOLD_COLOR,
	]

static func format_ohms(ohms: float) -> String:
	if ohms < 0.0:
		return "OPEN"
	if ohms < 0.05:
		return "0 Ω"
	if ohms >= 1000.0:
		var k := ohms / 1000.0
		if absf(k - roundf(k)) < 0.05:
			return "%d kΩ" % int(roundf(k))
		return "%.2f kΩ" % k
	if absf(ohms - roundf(ohms)) < 0.05:
		return "%d Ω" % int(roundf(ohms))
	return "%.1f Ω" % ohms

static func format_current(amps: float) -> String:
	var ma := amps * 1000.0
	if ma >= 1000.0:
		return "%.2f A" % amps
	return "%.1f mA" % ma

static func format_power(watts: float) -> String:
	if watts >= 1.0:
		return "%.2f W" % watts
	return "%.0f mW" % (watts * 1000.0)

static func get_levels() -> Array[Dictionary]:
	return [
		{
			"id": 1,
			"title": "Level 1: First Light",
			"subtitle": "Limit LED current with a single series resistor",
			"concept": "Ohm's Law: I = V / R_eq",
			"hint": "With 5V and a 20Ω LED, try a 220Ω resistor so I = 5V / 240Ω ≈ 20.8 mA.",
			"supply_v": 5.0,
			"fuse_a": 0.035,
			"resistor_max_w": 0.25,
			"load_type": "led",
			"load_name": "Red Lab LED",
			"load_r": 20.0,
			"target_min_a": 0.018,
			"target_max_a": 0.025,
			"hold_time": 3.0,
			"stages": [
				{"label": "Series R1", "slots": 1}
			],
			"preplaced": [],
			"available": ["r100", "r220", "r470", "r1000"],
		},
		{
			"id": 2,
			"title": "Level 2: Series Precision",
			"subtitle": "Combine two series resistors for an exact target current",
			"concept": "Series Resistance: R_eq = R1 + R2",
			"hint": "Need R_total ≈ 310–375Ω at 9V. Combine 220Ω + 100Ω in series!",
			"supply_v": 9.0,
			"fuse_a": 0.032,
			"resistor_max_w": 0.25,
			"load_type": "led",
			"load_name": "High-Output LED",
			"load_r": 20.0,
			"target_min_a": 0.024,
			"target_max_a": 0.029,
			"hold_time": 3.0,
			"stages": [
				{"label": "Series R1", "slots": 1},
				{"label": "Series R2", "slots": 1},
			],
			"preplaced": [],
			"available": ["r47", "r100", "r220", "r470", "wire"],
		},
		{
			"id": 3,
			"title": "Level 3: Spin Up the Motor",
			"subtitle": "Split current across parallel resistors to avoid thermal overload",
			"concept": "Parallel: 1/R_eq = 1/R1 + 1/R2  |  P = I²R",
			"hint": "A single 22Ω overheats (>0.40W)! Put two 47Ω resistors in parallel to halve R and share heat.",
			"supply_v": 6.0,
			"fuse_a": 0.210,
			"resistor_max_w": 0.40,
			"load_type": "motor",
			"load_name": "DC Hobby Motor",
			"load_r": 12.0,
			"target_min_a": 0.155,
			"target_max_a": 0.185,
			"hold_time": 3.0,
			"stages": [
				{"label": "Parallel Bank", "slots": 2},
			],
			"preplaced": [],
			"available": ["r10", "r22", "r47", "r100"],
		},
		{
			"id": 4,
			"title": "Level 4: Thermal Load Balancer",
			"subtitle": "Power the ceramic heater safely across three parallel branches",
			"concept": "Power Sharing: P_branch = (I/3)² × R",
			"hint": "Use three 47Ω resistors in parallel (R_eq = 15.7Ω) so each stays under 0.50W.",
			"supply_v": 9.0,
			"fuse_a": 0.340,
			"resistor_max_w": 0.50,
			"load_type": "heater",
			"load_name": "Ceramic Lab Heater",
			"load_r": 15.0,
			"target_min_a": 0.275,
			"target_max_a": 0.315,
			"hold_time": 3.0,
			"stages": [
				{"label": "3-Way Parallel", "slots": 3},
			],
			"preplaced": [],
			"available": ["r10", "r22", "r47", "r100"],
		},
		{
			"id": 5,
			"title": "Level 5: Series-Parallel Tuning",
			"subtitle": "Mix a parallel bank with a series resistor for precision motor speed",
			"concept": "Mixed Network: R_eq = (R1 || R2) + R3",
			"hint": "Combine 100Ω || 100Ω (=50Ω) in Stage 1 with 10Ω in Stage 2 for 160 mA.",
			"supply_v": 12.0,
			"fuse_a": 0.200,
			"resistor_max_w": 0.75,
			"load_type": "motor",
			"load_name": "Precision Lab Motor",
			"load_r": 15.0,
			"target_min_a": 0.155,
			"target_max_a": 0.175,
			"hold_time": 3.0,
			"stages": [
				{"label": "Parallel Bank", "slots": 2},
				{"label": "Series Trim", "slots": 1},
			],
			"preplaced": [],
			"available": ["r10", "r22", "r47", "r100", "r220", "wire"],
		},
		{
			"id": 6,
			"title": "Level 6: Fatigue & Drift Lab",
			"subtitle": "Compensate for an aged, drifting resistor under heavy heater load",
			"concept": "Thermal Drift + Mixed Power Balancing",
			"hint": "Probe the locked 47Ω resistor as it drifts! Pair 47Ω in Stage 1 with 22Ω || 47Ω in Stage 2.",
			"supply_v": 12.0,
			"fuse_a": 0.265,
			"resistor_max_w": 0.80,
			"load_type": "heater",
			"load_name": "High-Power Heater",
			"load_r": 12.0,
			"target_min_a": 0.215,
			"target_max_a": 0.250,
			"hold_time": 3.5,
			"stages": [
				{"label": "Parallel Stage A", "slots": 2},
				{"label": "Parallel Stage B", "slots": 2},
			],
			"preplaced": [
				{"stage": 0, "slot": 0, "id": "r47", "locked": true, "initial_drift": 0.14}
			],
			"available": ["r10", "r22", "r47", "r100", "wire"],
		},
	]

## Solves a series-of-parallel-banks circuit feeding a load resistor.
## `slot_states`: Array of stage arrays; each slot is a Dictionary:
##   { "placed": bool, "ohms": float, "drift": float, "is_jumper": bool, "thermal_tripped": bool }
static func solve(supply_v: float, load_r: float, power_on: bool, fuse_blown: bool, slot_states: Array) -> Dictionary:
	var result: Dictionary = {
		"is_open": false,
		"is_short_net": false,
		"r_net": 0.0,
		"r_total": 0.0,
		"i_total": 0.0,
		"v_load": 0.0,
		"p_load": 0.0,
		"p_total": 0.0,
		"stage_r": [],
		"stage_v": [],
		"slots": [],
	}

	var stage_count := slot_states.size()
	var r_net := 0.0
	var is_open := false
	var stage_r_arr: Array[float] = []
	var slot_results: Array = []

	for s_idx in range(stage_count):
		var stage: Array = slot_states[s_idx]
		var stage_slot_res: Array = []
		var conductance := 0.0
		var has_short := false
		var active_count := 0

		for b_idx in range(stage.size()):
			var slot: Dictionary = stage[b_idx]
			stage_slot_res.append({
				"active": false,
				"r_eff": -1.0,
				"current": 0.0,
				"voltage": 0.0,
				"power": 0.0,
			})
			if bool(slot.get("placed", false)) and not bool(slot.get("thermal_tripped", false)):
				active_count += 1
				if bool(slot.get("is_jumper", false)) or float(slot.get("ohms", 0.0)) <= 0.001:
					has_short = true
				else:
					var r_eff := float(slot.get("ohms", 100.0)) * (1.0 + float(slot.get("drift", 0.0)))
					conductance += 1.0 / maxf(r_eff, 0.01)

		slot_results.append(stage_slot_res)

		if active_count == 0:
			is_open = true
			stage_r_arr.append(-1.0)
		elif has_short:
			stage_r_arr.append(0.0)
		else:
			var r_stage := 1.0 / conductance
			stage_r_arr.append(r_stage)
			r_net += r_stage

	result["stage_r"] = stage_r_arr
	result["is_open"] = is_open

	if is_open or not power_on or fuse_blown:
		result["r_net"] = -1.0 if is_open else r_net
		result["r_total"] = -1.0 if is_open else (r_net + load_r)
		var empty_v: Array[float] = []
		for _i in range(stage_count):
			empty_v.append(0.0)
		result["stage_v"] = empty_v
		result["slots"] = slot_results
		return result

	var r_total := r_net + load_r
	var i_total := supply_v / maxf(r_total, 0.01)
	var v_load := i_total * load_r
	var p_load := i_total * v_load

	result["r_net"] = r_net
	result["r_total"] = r_total
	result["i_total"] = i_total
	result["v_load"] = v_load
	result["p_load"] = p_load
	result["p_total"] = supply_v * i_total

	var stage_v_arr: Array[float] = []
	for s_idx in range(stage_count):
		var r_stage: float = stage_r_arr[s_idx]
		var v_stage := i_total * r_stage
		stage_v_arr.append(v_stage)

		var stage: Array = slot_states[s_idx]
		var stage_res: Array = slot_results[s_idx]

		# Count jumpers in this stage if shorted
		var jumper_count := 0
		for b_idx in range(stage.size()):
			var slot: Dictionary = stage[b_idx]
			if bool(slot.get("placed", false)) and not bool(slot.get("thermal_tripped", false)):
				if bool(slot.get("is_jumper", false)) or float(slot.get("ohms", 0.0)) <= 0.001:
					jumper_count += 1

		for b_idx in range(stage.size()):
			var slot: Dictionary = stage[b_idx]
			var s_out: Dictionary = stage_res[b_idx]
			if not bool(slot.get("placed", false)) or bool(slot.get("thermal_tripped", false)):
				continue
			s_out["active"] = true
			var is_j := bool(slot.get("is_jumper", false)) or float(slot.get("ohms", 0.0)) <= 0.001
			if jumper_count > 0:
				if is_j:
					s_out["r_eff"] = 0.0
					s_out["current"] = i_total / float(jumper_count)
					s_out["voltage"] = 0.0
					s_out["power"] = 0.0
				else:
					var r_eff := float(slot.get("ohms", 100.0)) * (1.0 + float(slot.get("drift", 0.0)))
					s_out["r_eff"] = r_eff
					s_out["current"] = 0.0
					s_out["voltage"] = 0.0
					s_out["power"] = 0.0
			else:
				var r_eff := float(slot.get("ohms", 100.0)) * (1.0 + float(slot.get("drift", 0.0)))
				var i_b := v_stage / maxf(r_eff, 0.01)
				s_out["r_eff"] = r_eff
				s_out["current"] = i_b
				s_out["voltage"] = v_stage
				s_out["power"] = i_b * i_b * r_eff

	result["stage_v"] = stage_v_arr
	result["slots"] = slot_results
	return result
