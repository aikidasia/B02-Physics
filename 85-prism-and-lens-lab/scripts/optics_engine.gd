class_name OpticsEngine
extends RefCounted

const MAX_BOUNCES := 16
const MAX_RAY_DIST := 1800.0
const EPS := 0.35

# Spectrum definitions for prism dispersion (Cauchy-like refractive index offsets)
const SPECTRUM: Array[Dictionary] = [
	{"id": "red",    "color": Color(1.00, 0.22, 0.18, 1.0), "dn": -0.055},
	{"id": "orange", "color": Color(1.00, 0.56, 0.14, 1.0), "dn": -0.028},
	{"id": "yellow", "color": Color(1.00, 0.92, 0.20, 1.0), "dn":  0.000},
	{"id": "green",  "color": Color(0.22, 0.96, 0.42, 1.0), "dn":  0.032},
	{"id": "blue",   "color": Color(0.20, 0.62, 1.00, 1.0), "dn":  0.072},
	{"id": "violet", "color": Color(0.68, 0.34, 1.00, 1.0), "dn":  0.115},
]

static func color_for_wavelength(wl: String) -> Color:
	match wl:
		"white":  return Color(1.0, 0.98, 0.92, 1.0)
		"red":    return Color(1.00, 0.22, 0.18, 1.0)
		"orange": return Color(1.00, 0.56, 0.14, 1.0)
		"yellow": return Color(1.00, 0.92, 0.20, 1.0)
		"green":  return Color(0.22, 0.96, 0.42, 1.0)
		"blue":   return Color(0.20, 0.62, 1.00, 1.0)
		"violet": return Color(0.68, 0.34, 1.00, 1.0)
		_:        return Color(1.0, 0.98, 0.92, 1.0)

static func wavelength_matches_filter(wl: String, filter_color: String) -> bool:
	if filter_color == "any" or filter_color == "":
		return true
	if wl == "white":
		return true
	match filter_color:
		"red":    return wl in ["red", "orange"]
		"green":  return wl in ["green", "yellow"]
		"blue":   return wl in ["blue", "violet"]
		"violet": return wl in ["violet", "blue"]
		_:        return wl == filter_color

static func wavelength_matches_sensor(wl: String, target_color: String) -> bool:
	if target_color == "any" or target_color == "":
		return true
	match target_color:
		"red":    return wl in ["red", "orange"]
		"green":  return wl in ["green", "yellow"]
		"blue":   return wl in ["blue", "violet"]
		"violet": return wl == "violet"
		_:        return wl == target_color

static func trace_scene(components: Array, bench_rect: Rect2) -> Dictionary:
	var segments: Array[Dictionary] = []
	var normal_markers: Array[Dictionary] = []
	var target_hits: Dictionary = {}
	var tir_sparks: Array[Vector2] = []

	# Precompute world geometry for all components once per trace
	var geom_list: Array[Dictionary] = []
	for comp in components:
		if not is_instance_valid(comp):
			continue
		var g: Dictionary = comp.get_optical_geometry()
		g["comp"] = comp
		geom_list.append(g)
		if comp.comp_type == "eye_retina" or comp.comp_type == "sensor":
			target_hits[comp.get_instance_id()] = []

	# Build initial ray queue from all emitters
	var queue: Array[Dictionary] = []
	for g in geom_list:
		if g.get("type") == "emitter":
			var rays: Array = g.get("rays", [])
			for r in rays:
				queue.append({
					"origin": r["origin"],
					"dir": (r["dir"] as Vector2).normalized(),
					"wl": r["wl"],
					"color": color_for_wavelength(r["wl"]),
					"n": 1.0,
					"inside_id": -1,
					"bounces": 0,
					"intensity": 1.0,
					"is_tir": false,
				})

	var safety_iter: int = 0
	while not queue.is_empty() and safety_iter < 600:
		safety_iter += 1
		var ray: Dictionary = queue.pop_front()
		if ray["bounces"] >= MAX_BOUNCES or ray["intensity"] < 0.08:
			continue

		var origin: Vector2 = ray["origin"]
		var dir: Vector2 = ray["dir"]
		var best_t: float = MAX_RAY_DIST
		var best_hit: Dictionary = {}

		# Check intersection against bench boundary so rays end cleanly
		var bench_t := _intersect_rect_exit(origin, dir, bench_rect)
		if bench_t > EPS and bench_t < best_t:
			best_t = bench_t

		# Check every optical component
		for g in geom_list:
			var gtype: String = g["type"]
			if gtype == "emitter":
				continue

			if gtype == "convex_lens" or gtype == "concave_lens" or gtype == "color_filter":
				var hit := _intersect_segment(origin, dir, g["p0"], g["p1"])
				if not hit.is_empty() and hit["t"] > EPS and hit["t"] < best_t:
					best_t = hit["t"]
					best_hit = {
						"t": hit["t"],
						"pos": hit["pos"],
						"normal": hit["normal"],
						"geom": g,
						"u": hit["u"],
					}
			elif gtype == "baffle" or gtype == "sensor":
				var hit := _intersect_polygon(origin, dir, g["poly"])
				if not hit.is_empty() and hit["t"] > EPS and hit["t"] < best_t:
					best_t = hit["t"]
					best_hit = {
						"t": hit["t"],
						"pos": hit["pos"],
						"normal": hit["normal"],
						"geom": g,
					}
			elif gtype == "eye_retina":
				# Check front cornea lens first, then back retina arc
				var c_hit := _intersect_segment(origin, dir, g["cornea_p0"], g["cornea_p1"])
				if not c_hit.is_empty() and c_hit["t"] > EPS and c_hit["t"] < best_t:
					best_t = c_hit["t"]
					best_hit = {
						"t": c_hit["t"],
						"pos": c_hit["pos"],
						"normal": c_hit["normal"],
						"geom": g,
						"subpart": "cornea",
						"u": c_hit["u"],
					}
				var r_hit := _intersect_segment(origin, dir, g["retina_p0"], g["retina_p1"])
				if not r_hit.is_empty() and r_hit["t"] > EPS and r_hit["t"] < best_t:
					best_t = r_hit["t"]
					best_hit = {
						"t": r_hit["t"],
						"pos": r_hit["pos"],
						"normal": r_hit["normal"],
						"geom": g,
						"subpart": "retina",
						"u": r_hit["u"],
					}
			elif gtype == "glass_block" or gtype == "prism" or gtype == "fiber_pipe":
				var hit := _intersect_polygon(origin, dir, g["poly"])
				if not hit.is_empty() and hit["t"] > EPS and hit["t"] < best_t:
					best_t = hit["t"]
					best_hit = {
						"t": hit["t"],
						"pos": hit["pos"],
						"normal": hit["normal"],
						"geom": g,
					}

		var end_pos: Vector2 = origin + dir * best_t
		segments.append({
			"from": origin,
			"to": end_pos,
			"color": ray["color"],
			"wl": ray["wl"],
			"intensity": ray["intensity"],
			"is_tir": ray["is_tir"],
		})

		if best_hit.is_empty():
			continue

		var g: Dictionary = best_hit["geom"]
		var gtype: String = g["type"]
		var hit_pos: Vector2 = best_hit["pos"]
		var comp_id: int = g["comp"].get_instance_id()

		match gtype:
			"baffle":
				# Absorbed
				pass

			"sensor":
				var target_col: String = g["target_color"]
				var local_y: float = (hit_pos - g["center"]).dot(g["up_dir"])
				if wavelength_matches_sensor(ray["wl"], target_col):
					target_hits[comp_id].append({
						"pos": hit_pos,
						"local_y": local_y,
						"wl": ray["wl"],
						"color": ray["color"],
					})

			"eye_retina":
				var subpart: String = best_hit.get("subpart", "retina")
				if subpart == "cornea":
					# The eye's natural cornea bends rays weakly (farsighted eye focuses behind retina)
					var axis: Vector2 = g["axis"]
					var up_dir: Vector2 = g["up_dir"]
					var h: float = (hit_pos - g["cornea_center"]).dot(up_dir)
					var f_eye: float = g["cornea_focal"]
					var new_dir := _apply_thin_lens(dir, axis, up_dir, h, f_eye)
					queue.append({
						"origin": hit_pos + new_dir * (EPS * 2.0),
						"dir": new_dir,
						"wl": ray["wl"],
						"color": ray["color"],
						"n": 1.0,
						"inside_id": -1,
						"bounces": ray["bounces"] + 1,
						"intensity": ray["intensity"],
						"is_tir": false,
					})
				else:
					var local_y: float = (hit_pos - g["retina_center"]).dot(g["up_dir"])
					target_hits[comp_id].append({
						"pos": hit_pos,
						"local_y": local_y,
						"wl": ray["wl"],
						"color": ray["color"],
					})

			"convex_lens", "concave_lens":
				var axis: Vector2 = g["axis"]
				var up_dir: Vector2 = g["up_dir"]
				var h: float = (hit_pos - g["center"]).dot(up_dir)
				var f_eff: float = g["focal_length"]
				var new_dir := _apply_thin_lens(dir, axis, up_dir, h, f_eff)
				queue.append({
					"origin": hit_pos + new_dir * (EPS * 2.0),
					"dir": new_dir,
					"wl": ray["wl"],
					"color": ray["color"],
					"n": 1.0,
					"inside_id": -1,
					"bounces": ray["bounces"] + 1,
					"intensity": ray["intensity"] * 0.97,
					"is_tir": false,
				})

			"color_filter":
				var fcol: String = g["filter_color"]
				if wavelength_matches_filter(ray["wl"], fcol):
					var out_wl: String = fcol if ray["wl"] == "white" else ray["wl"]
					queue.append({
						"origin": hit_pos + dir * (EPS * 2.0),
						"dir": dir,
						"wl": out_wl,
						"color": color_for_wavelength(out_wl),
						"n": 1.0,
						"inside_id": -1,
						"bounces": ray["bounces"] + 1,
						"intensity": ray["intensity"] * 0.95,
						"is_tir": false,
					})

			"glass_block", "prism", "fiber_pipe":
				var is_entering: bool = (ray["inside_id"] != comp_id)
				var surf_n: Vector2 = best_hit["normal"]
				# Orient normal against incoming ray direction
				if dir.dot(surf_n) > 0.0:
					surf_n = -surf_n

				var base_n: float = g["n"]
				var can_disperse: bool = (gtype == "prism" and is_entering and ray["wl"] == "white")

				if can_disperse:
					# Split white ray into 6 spectral rays with Cauchy-like dispersion
					for sp in SPECTRUM:
						var n_wl: float = maxf(1.05, base_n + float(sp["dn"]) * 1.05)
						var res := _snell_step(dir, surf_n, 1.0, n_wl)
						if res["tir"]:
							var refl_dir: Vector2 = res["dir"]
							queue.append({
								"origin": hit_pos + refl_dir * (EPS * 2.0),
								"dir": refl_dir,
								"wl": sp["id"],
								"color": sp["color"],
								"n": 1.0,
								"inside_id": -1,
								"bounces": ray["bounces"] + 1,
								"intensity": ray["intensity"] * 0.72,
								"is_tir": true,
							})
						else:
							var refr_dir: Vector2 = res["dir"]
							queue.append({
								"origin": hit_pos + refr_dir * (EPS * 2.0),
								"dir": refr_dir,
								"wl": sp["id"],
								"color": sp["color"],
								"n": n_wl,
								"inside_id": comp_id,
								"bounces": ray["bounces"] + 1,
								"intensity": ray["intensity"] * 0.85,
								"is_tir": false,
							})
					# Record one representative normal marker for yellow/center wavelength
					var rep := _snell_step(dir, surf_n, 1.0, base_n)
					normal_markers.append({
						"pos": hit_pos,
						"normal": surf_n,
						"theta1": rep["theta1"],
						"theta2": rep["theta2"],
						"n1": 1.0,
						"n2": base_n,
						"is_tir": rep["tir"],
						"crit_deg": rep["crit_deg"],
						"comp_id": comp_id,
					})
				else:
					# Standard Snell's Law (with wavelength-dependent n if already dispersed)
					var wl_dn: float = _dn_for_wavelength(ray["wl"])
					var glass_n: float = maxf(1.05, base_n + wl_dn * (1.05 if gtype == "prism" else 0.45))
					var n1: float = 1.0 if is_entering else glass_n
					var n2: float = glass_n if is_entering else 1.0
					var res := _snell_step(dir, surf_n, n1, n2)

					normal_markers.append({
						"pos": hit_pos,
						"normal": surf_n,
						"theta1": res["theta1"],
						"theta2": res["theta2"],
						"n1": n1,
						"n2": n2,
						"is_tir": res["tir"],
						"crit_deg": res["crit_deg"],
						"comp_id": comp_id,
					})

					if res["tir"]:
						tir_sparks.append(hit_pos)
						var refl_dir: Vector2 = res["dir"]
						queue.append({
							"origin": hit_pos + refl_dir * (EPS * 2.2),
							"dir": refl_dir,
							"wl": ray["wl"],
							"color": ray["color"],
							"n": n1,
							"inside_id": ray["inside_id"],
							"bounces": ray["bounces"] + 1,
							"intensity": ray["intensity"] * 0.96,
							"is_tir": true,
						})
					else:
						var refr_dir: Vector2 = res["dir"]
						queue.append({
							"origin": hit_pos + refr_dir * (EPS * 2.2),
							"dir": refr_dir,
							"wl": ray["wl"],
							"color": ray["color"],
							"n": n2,
							"inside_id": comp_id if is_entering else -1,
							"bounces": ray["bounces"] + 1,
							"intensity": ray["intensity"] * 0.96,
							"is_tir": false,
						})

	return {
		"segments": segments,
		"normal_markers": normal_markers,
		"target_hits": target_hits,
		"tir_sparks": tir_sparks,
	}

static func _dn_for_wavelength(wl: String) -> float:
	for sp in SPECTRUM:
		if sp["id"] == wl:
			return float(sp["dn"])
	return 0.0

static func _snell_step(dir: Vector2, normal_against: Vector2, n1: float, n2: float) -> Dictionary:
	# normal_against points into the medium the ray came from (so dir.dot(normal_against) <= 0)
	var cos_i: float = clampf(-dir.dot(normal_against), 0.0, 1.0)
	var sin_i: float = sqrt(maxf(0.0, 1.0 - cos_i * cos_i))
	var theta1_deg: float = rad_to_deg(asin(clampf(sin_i, 0.0, 1.0)))
	var eta: float = n1 / n2
	var sin_t: float = eta * sin_i
	var crit_deg: float = rad_to_deg(asin(clampf(n2 / n1, 0.0, 1.0))) if n1 > n2 else 90.0

	if sin_t >= 1.0:
		# Total Internal Reflection!
		var refl: Vector2 = (dir - 2.0 * dir.dot(normal_against) * normal_against).normalized()
		return {
			"tir": true,
			"dir": refl,
			"theta1": theta1_deg,
			"theta2": theta1_deg,
			"crit_deg": crit_deg,
		}
	var cos_t: float = sqrt(maxf(0.0, 1.0 - sin_t * sin_t))
	var refr: Vector2 = (eta * dir + (eta * cos_i - cos_t) * normal_against).normalized()
	var theta2_deg: float = rad_to_deg(asin(clampf(sin_t, 0.0, 1.0)))
	return {
		"tir": false,
		"dir": refr,
		"theta1": theta1_deg,
		"theta2": theta2_deg,
		"crit_deg": crit_deg,
	}

static func _apply_thin_lens(dir: Vector2, axis: Vector2, up_dir: Vector2, h: float, focal_length: float) -> Vector2:
	# Determine forward propagation direction along optical axis
	var forward_sign: float = 1.0 if dir.dot(axis) >= 0.0 else -1.0
	var fwd: Vector2 = axis * forward_sign
	var comp_fwd: float = maxf(0.15, dir.dot(fwd))
	var comp_up: float = dir.dot(up_dir)
	var slope_in: float = comp_up / comp_fwd
	# Thin lens formula: slope_out = slope_in - h / f
	var slope_out: float = slope_in - (h / focal_length)
	return (fwd + up_dir * slope_out).normalized()

static func _intersect_segment(ro: Vector2, rd: Vector2, p0: Vector2, p1: Vector2) -> Dictionary:
	var v1: Vector2 = ro - p0
	var v2: Vector2 = p1 - p0
	var v3: Vector2 = Vector2(-rd.y, rd.x)
	var denom: float = v2.dot(v3)
	if absf(denom) < 0.00001:
		return {}
	var t1: float = (v2.x * v1.y - v2.y * v1.x) / denom
	var t2: float = v1.dot(v3) / denom
	if t1 > EPS and t2 >= 0.0 and t2 <= 1.0:
		var edge := v2.normalized()
		var nrm := Vector2(-edge.y, edge.x)
		return {
			"t": t1,
			"u": t2,
			"pos": ro + rd * t1,
			"normal": nrm,
		}
	return {}

static func _intersect_polygon(ro: Vector2, rd: Vector2, poly: PackedVector2Array) -> Dictionary:
	var count := poly.size()
	if count < 3:
		return {}
	var best_t: float = INF
	var best: Dictionary = {}
	for i in range(count):
		var a: Vector2 = poly[i]
		var b: Vector2 = poly[(i + 1) % count]
		var hit := _intersect_segment(ro, rd, a, b)
		if not hit.is_empty() and hit["t"] < best_t:
			best_t = hit["t"]
			best = hit
	return best

static func _intersect_rect_exit(ro: Vector2, rd: Vector2, r: Rect2) -> float:
	var best_t: float = MAX_RAY_DIST
	if absf(rd.x) > 0.0001:
		var tx1 := (r.position.x - ro.x) / rd.x
		var tx2 := (r.end.x - ro.x) / rd.x
		if tx1 > EPS and tx1 < best_t: best_t = tx1
		if tx2 > EPS and tx2 < best_t: best_t = tx2
	if absf(rd.y) > 0.0001:
		var ty1 := (r.position.y - ro.y) / rd.y
		var ty2 := (r.end.y - ro.y) / rd.y
		if ty1 > EPS and ty1 < best_t: best_t = ty1
		if ty2 > EPS and ty2 < best_t: best_t = ty2
	return best_t
