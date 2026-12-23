class_name OpticsEngine
extends RefCounted
## Pure mathematical 2D optical raytracer implementing the Law of Reflection (θi = θr),
## concave mirror convergence, convex wide-angle divergence, Echo Glass traces, and Shadow Wisp absorption.

const MAX_BOUNCES := 12
const MAX_RAY_LENGTH := 1500.0
const EPSILON := 1.25
const MIRROR_HALF_WIDTH := 30.0
const CONCAVE_FOCAL_LENGTH := 228.0  # 3.0 * 76px tile size
const CONVEX_SPREAD_RAD := 0.4636476  # atan(2/4) = 26.565 deg exact 2:1 twin-sensor fan
const ECHO_GLASS_HALF_WIDTH := 30.0
const BEACON_RADIUS := 24.0
const WISP_RADIUS := 25.0


static func trace_chamber(
	emitters: Array,
	mirrors: Array,
	beacons: Array,
	walls: Array,
	echo_glasses: Array,
	wisps: Array,
	board_rect: Rect2
) -> Dictionary:
	var segments: Array = []
	var reflections: Array = []
	var beacon_hits: Dictionary = {}  # beacon_id -> {"count": int, "focused_count": int}
	var wisp_hits: Array = []
	var echo_segments: Array = []

	for b in beacons:
		beacon_hits[b["id"]] = {"count": 0, "focused_count": 0}

	var ray_queue: Array = []
	for em in emitters:
		var origin: Vector2 = em["pos"]
		var dir: Vector2 = Vector2.RIGHT.rotated(em["angle_rad"]).normalized()
		var perp: Vector2 = Vector2(-dir.y, dir.x)
		var count: int = int(em.get("beam_count", 1))
		if count <= 1:
			ray_queue.append({
				"origin": origin + dir * 24.0,
				"dir": dir,
				"bounces": 0,
				"intensity": 1.0,
				"is_focused": false,
				"is_echo": false,
				"source_mirror": -1,
			})
		else:
			var spacing := 14.0
			var half_span := spacing * float(count - 1) * 0.5
			for i in range(count):
				var offset := -half_span + spacing * float(i)
				ray_queue.append({
					"origin": origin + dir * 24.0 + perp * offset,
					"dir": dir,
					"bounces": 0,
					"intensity": 0.85,
					"is_focused": false,
					"is_echo": false,
					"source_mirror": -1,
				})

	var safety := 0
	while not ray_queue.is_empty() and safety < 140:
		safety += 1
		var ray: Dictionary = ray_queue.pop_front()
		var r_origin: Vector2 = ray["origin"]
		var r_dir: Vector2 = ray["dir"]
		var bounces: int = ray["bounces"]
		var intensity: float = ray["intensity"]
		var is_focused: bool = ray["is_focused"]
		var is_echo: bool = ray["is_echo"]
		var ignore_mirror: int = ray["source_mirror"]

		if bounces > MAX_BOUNCES or intensity < 0.15:
			continue

		var best_t := MAX_RAY_LENGTH
		var hit_kind := "none"
		var hit_data: Dictionary = {}

		# 1. Board outer boundary
		var t_bound := _intersect_ray_rect_inside(r_origin, r_dir, board_rect)
		if t_bound > EPSILON and t_bound < best_t:
			best_t = t_bound
			hit_kind = "wall"

		# 2. Stone wall blocks
		for wall_rect in walls:
			var tw := _intersect_ray_aabb(r_origin, r_dir, wall_rect)
			if tw > EPSILON and tw < best_t:
				best_t = tw
				hit_kind = "wall"

		# 3. Drifting Shadow Wisps (absorb light)
		for w in wisps:
			var twisp := _intersect_ray_circle(r_origin, r_dir, w["pos"], WISP_RADIUS)
			if twisp > EPSILON and twisp < best_t:
				best_t = twisp
				hit_kind = "wisp"
				hit_data = w

		# 4. Mirrors (Plane, Concave, Convex)
		for m in mirrors:
			if int(m["id"]) == ignore_mirror:
				continue
			var m_pos: Vector2 = m["pos"]
			var m_normal: Vector2 = Vector2.RIGHT.rotated(m["angle_rad"]).normalized()
			var m_tangent: Vector2 = Vector2(-m_normal.y, m_normal.x)
			var p1: Vector2 = m_pos - m_tangent * MIRROR_HALF_WIDTH
			var p2: Vector2 = m_pos + m_tangent * MIRROR_HALF_WIDTH
			var hit_seg := _intersect_ray_segment(r_origin, r_dir, p1, p2)
			if hit_seg["hit"]:
				var tm: float = hit_seg["t"]
				if tm > EPSILON and tm < best_t:
					best_t = tm
					hit_kind = "mirror"
					hit_data = {
						"mirror": m,
						"s": (hit_seg["u"] - 0.5) * 2.0 * MIRROR_HALF_WIDTH,
						"normal": m_normal,
						"tangent": m_tangent,
					}

		var end_pos: Vector2 = r_origin + r_dir * best_t

		# Check Echo Glass intersections along this segment (pass-through & marks ghost path)
		var touched_echo := is_echo
		for eg in echo_glasses:
			var eg_pos: Vector2 = eg["pos"]
			var eg_n: Vector2 = Vector2.RIGHT.rotated(eg["angle_rad"]).normalized()
			var eg_t: Vector2 = Vector2(-eg_n.y, eg_n.x)
			var ep1: Vector2 = eg_pos - eg_t * ECHO_GLASS_HALF_WIDTH
			var ep2: Vector2 = eg_pos + eg_t * ECHO_GLASS_HALF_WIDTH
			var eg_hit := _intersect_ray_segment(r_origin, r_dir, ep1, ep2)
			if eg_hit["hit"] and float(eg_hit["t"]) > EPSILON and float(eg_hit["t"]) < best_t:
				touched_echo = true

		# Check Crystal Beacons along this segment (translucent prisms: ignite and allow beam through)
		for b in beacons:
			var tb := _intersect_ray_circle(r_origin, r_dir, b["pos"], BEACON_RADIUS)
			if tb > 0.0 and tb < best_t:
				var bid: int = b["id"]
				var rec: Dictionary = beacon_hits[bid]
				rec["count"] = int(rec["count"]) + 1
				if is_focused:
					rec["focused_count"] = int(rec["focused_count"]) + 1
				beacon_hits[bid] = rec

		var seg := {
			"from": r_origin,
			"to": end_pos,
			"intensity": intensity,
			"is_focused": is_focused,
			"is_echo": touched_echo,
		}
		segments.append(seg)
		if touched_echo:
			echo_segments.append(seg)

		if hit_kind == "wisp":
			wisp_hits.append({"pos": end_pos, "wisp_id": hit_data["id"]})
		elif hit_kind == "mirror":
			var m: Dictionary = hit_data["mirror"]
			var m_normal: Vector2 = hit_data["normal"]
			var s: float = hit_data["s"]
			var m_type: String = m["type"]

			# Only the reflective front side reflects (dot < -0.05); ornate brass back absorbs
			var cos_inc := -r_dir.dot(m_normal)
			if cos_inc > 0.08:
				var angle_deg := rad_to_deg(acos(clampf(cos_inc, -1.0, 1.0)))
				var base_reflected: Vector2 = (r_dir - 2.0 * r_dir.dot(m_normal) * m_normal).normalized()

				if m_type == "plane":
					reflections.append({
						"point": end_pos,
						"normal": m_normal,
						"incident_dir": r_dir,
						"reflected_dir": base_reflected,
						"angle_deg": angle_deg,
						"mirror_id": m["id"],
						"mirror_type": m_type,
					})
					ray_queue.append({
						"origin": end_pos + base_reflected * EPSILON,
						"dir": base_reflected,
						"bounces": bounces + 1,
						"intensity": intensity * 0.96,
						"is_focused": is_focused,
						"is_echo": touched_echo,
						"source_mirror": m["id"],
					})
				elif m_type == "concave":
					# Concave parabolic/spherical mirror: local normal curves inward,
					# converging parallel beams onto the focal point F at distance CONCAVE_FOCAL_LENGTH
					var focal_point: Vector2 = m["pos"] + base_reflected * CONCAVE_FOCAL_LENGTH
					var to_focus: Vector2 = (focal_point - end_pos).normalized()
					# Compute effective local surface normal consistent with Law of Reflection
					var local_normal: Vector2 = (to_focus - r_dir).normalized()
					if local_normal.length_squared() < 0.01:
						local_normal = m_normal
					var local_angle := rad_to_deg(acos(clampf(-r_dir.dot(local_normal), -1.0, 1.0)))
					reflections.append({
						"point": end_pos,
						"normal": local_normal,
						"incident_dir": r_dir,
						"reflected_dir": to_focus,
						"angle_deg": local_angle,
						"mirror_id": m["id"],
						"mirror_type": m_type,
						"focal_point": focal_point,
					})
					ray_queue.append({
						"origin": end_pos + to_focus * EPSILON,
						"dir": to_focus,
						"bounces": bounces + 1,
						"intensity": minf(1.0, intensity * 1.05),
						"is_focused": true,
						"is_echo": touched_echo,
						"source_mirror": m["id"],
					})
				elif m_type == "convex":
					# Convex wide-angle reflector: outward curvature diverges light into a wide fan
					# centered on the Law of Reflection direction so it can hit twin sensors simultaneously
					reflections.append({
						"point": end_pos,
						"normal": m_normal,
						"incident_dir": r_dir,
						"reflected_dir": base_reflected,
						"angle_deg": angle_deg,
						"mirror_id": m["id"],
						"mirror_type": m_type,
					})
					var fan_angles := [-CONVEX_SPREAD_RAD, 0.0, CONVEX_SPREAD_RAD]
					for fa in fan_angles:
						var div_dir: Vector2 = base_reflected.rotated(fa).normalized()
						var fan_intensity := intensity * (0.78 if absf(fa) > 0.01 else 0.55)
						ray_queue.append({
							"origin": end_pos + div_dir * EPSILON,
							"dir": div_dir,
							"bounces": bounces + 1,
							"intensity": fan_intensity,
							"is_focused": false,
							"is_echo": touched_echo,
							"source_mirror": m["id"],
						})

	return {
		"segments": segments,
		"reflections": reflections,
		"beacon_hits": beacon_hits,
		"wisp_hits": wisp_hits,
		"echo_segments": echo_segments,
	}


static func _intersect_ray_segment(ro: Vector2, rd: Vector2, p1: Vector2, p2: Vector2) -> Dictionary:
	var v1 := ro - p1
	var v2 := p2 - p1
	var v3 := Vector2(-rd.y, rd.x)
	var dot := v2.dot(v3)
	if absf(dot) < 0.00001:
		return {"hit": false, "t": 0.0, "u": 0.0}
	var t1 := (v2.x * v1.y - v2.y * v1.x) / dot
	var t2 := v1.dot(v3) / dot
	if t1 >= 0.0 and t2 >= 0.0 and t2 <= 1.0:
		return {"hit": true, "t": t1, "u": t2}
	return {"hit": false, "t": 0.0, "u": 0.0}


static func _intersect_ray_circle(ro: Vector2, rd: Vector2, center: Vector2, radius: float) -> float:
	var oc := ro - center
	var b := oc.dot(rd)
	var c := oc.dot(oc) - radius * radius
	var disc := b * b - c
	if disc < 0.0:
		return -1.0
	var sqrt_d := sqrt(disc)
	var t1 := -b - sqrt_d
	if t1 > 0.0:
		return t1
	var t2 := -b + sqrt_d
	if t2 > 0.0:
		return t2
	return -1.0


static func _intersect_ray_aabb(ro: Vector2, rd: Vector2, rect: Rect2) -> float:
	var tmin := -INF
	var tmax := INF
	if absf(rd.x) > 0.00001:
		var tx1 := (rect.position.x - ro.x) / rd.x
		var tx2 := (rect.end.x - ro.x) / rd.x
		tmin = maxf(tmin, minf(tx1, tx2))
		tmax = minf(tmax, maxf(tx1, tx2))
	else:
		if ro.x < rect.position.x or ro.x > rect.end.x:
			return -1.0

	if absf(rd.y) > 0.00001:
		var ty1 := (rect.position.y - ro.y) / rd.y
		var ty2 := (rect.end.y - ro.y) / rd.y
		tmin = maxf(tmin, minf(ty1, ty2))
		tmax = minf(tmax, maxf(ty1, ty2))
	else:
		if ro.y < rect.position.y or ro.y > rect.end.y:
			return -1.0

	if tmax < 0.0 or tmin > tmax:
		return -1.0
	return tmin if tmin > 0.0 else tmax


static func _intersect_ray_rect_inside(ro: Vector2, rd: Vector2, rect: Rect2) -> float:
	var best := MAX_RAY_LENGTH
	if rd.x > 0.00001:
		best = minf(best, (rect.end.x - ro.x) / rd.x)
	elif rd.x < -0.00001:
		best = minf(best, (rect.position.x - ro.x) / rd.x)
	if rd.y > 0.00001:
		best = minf(best, (rect.end.y - ro.y) / rd.y)
	elif rd.y < -0.00001:
		best = minf(best, (rect.position.y - ro.y) / rd.y)
	return best
