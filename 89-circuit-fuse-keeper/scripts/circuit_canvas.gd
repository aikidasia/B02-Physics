class_name CircuitCanvas
extends Node2D

## Renders breadboard hookup wires, animated electron drift proportional to
## branch current, fuse blow sparks, and thermal overload smoke puffs.

var wire_segments: Array[Dictionary] = []
var _electron_phase: float = 0.0
var _sparks: Array[Dictionary] = []
var _smokes: Array[Dictionary] = []

func set_wires(segments: Array[Dictionary]) -> void:
	wire_segments = segments
	queue_redraw()

func spawn_fuse_sparks(pos: Vector2) -> void:
	var local_p := to_local(pos)
	for i in range(22):
		var angle := randf_range(0.0, TAU)
		var spd := randf_range(70.0, 240.0)
		_sparks.append({
			"pos": local_p + Vector2(randf_range(-10.0, 10.0), randf_range(-4.0, 4.0)),
			"vel": Vector2(cos(angle), sin(angle)) * spd,
			"life": randf_range(0.22, 0.55),
			"max_life": 0.55,
			"color": Color(1.0, randf_range(0.55, 0.95), randf_range(0.15, 0.45)),
			"size": randf_range(2.2, 4.8),
		})
	queue_redraw()

func spawn_smoke_puff(pos: Vector2) -> void:
	var local_p := to_local(pos)
	for i in range(3):
		_smokes.append({
			"pos": local_p + Vector2(randf_range(-16.0, 16.0), randf_range(-6.0, 4.0)),
			"vel": Vector2(randf_range(-14.0, 14.0), randf_range(-42.0, -24.0)),
			"life": randf_range(0.7, 1.3),
			"max_life": 1.3,
			"radius": randf_range(7.0, 12.0),
		})
	queue_redraw()

func _process(delta: float) -> void:
	_electron_phase += delta
	var dirty := not wire_segments.is_empty()

	for i in range(_sparks.size() - 1, -1, -1):
		var s: Dictionary = _sparks[i]
		s["life"] = float(s["life"]) - delta
		if float(s["life"]) <= 0.0:
			_sparks.remove_at(i)
		else:
			s["pos"] = Vector2(s["pos"]) + Vector2(s["vel"]) * delta
			s["vel"] = Vector2(s["vel"]) * pow(0.08, delta)
			dirty = true

	for i in range(_smokes.size() - 1, -1, -1):
		var sm: Dictionary = _smokes[i]
		sm["life"] = float(sm["life"]) - delta
		if float(sm["life"]) <= 0.0:
			_smokes.remove_at(i)
		else:
			sm["pos"] = Vector2(sm["pos"]) + Vector2(sm["vel"]) * delta
			sm["radius"] = float(sm["radius"]) + delta * 14.0
			dirty = true

	if dirty:
		queue_redraw()

func _draw() -> void:
	for seg in wire_segments:
		var pts: PackedVector2Array = seg.get("points", PackedVector2Array())
		if pts.size() < 2:
			continue
		var wire_col: Color = seg.get("color", Color(0.84, 0.30, 0.24))
		var current_a: float = float(seg.get("current", 0.0))
		var active: bool = bool(seg.get("active", false))

		# Dark wire casing outline
		draw_polyline(pts, Color(0.08, 0.10, 0.12, 0.85), 7.5, true)
		# Main insulated wire color (dimmed slightly if inactive)
		var main_c := wire_col if active else wire_col.darkened(0.35)
		draw_polyline(pts, main_c, 4.5, true)
		# Specular highlight
		draw_polyline(pts, main_c.lightened(0.32), 1.4, true)

		# Animated electron drift dots when current flows
		if active and current_a > 0.0005:
			var total_len := 0.0
			var seg_lens: Array[float] = []
			for j in range(pts.size() - 1):
				var l := pts[j].distance_to(pts[j + 1])
				seg_lens.append(l)
				total_len += l
			if total_len > 6.0:
				# Speed scales smoothly with current (clamped for pleasant visual legibility)
				var speed := clampf(28.0 + current_a * 420.0, 32.0, 220.0)
				var spacing := 28.0
				var offset := fmod(_electron_phase * speed, spacing)
				var dist := offset
				var dot_col := Color(0.45, 0.95, 1.0, 0.95)
				var glow_col := Color(0.20, 0.82, 1.0, 0.38)
				while dist < total_len:
					var pos := _sample_polyline(pts, seg_lens, dist)
					draw_circle(pos, 5.2, glow_col)
					draw_circle(pos, 2.5, dot_col)
					dist += spacing

	# Smoke puffs
	for sm in _smokes:
		var alpha := clampf(float(sm["life"]) / float(sm["max_life"]), 0.0, 1.0) * 0.55
		draw_circle(Vector2(sm["pos"]), float(sm["radius"]), Color(0.76, 0.78, 0.80, alpha))

	# Sparks
	for s in _sparks:
		var alpha := clampf(float(s["life"]) / float(s["max_life"]), 0.0, 1.0)
		var c: Color = s["color"]
		c.a = alpha
		var p := Vector2(s["pos"])
		var v := Vector2(s["vel"]).normalized() * float(s["size"]) * 2.2
		draw_line(p - v, p + v, c, float(s["size"]) * 0.8, true)
		draw_circle(p, float(s["size"]) * 0.5, Color(1.0, 1.0, 0.9, alpha))

func _sample_polyline(pts: PackedVector2Array, seg_lens: Array[float], target_dist: float) -> Vector2:
	var acc := 0.0
	for j in range(seg_lens.size()):
		var l := seg_lens[j]
		if acc + l >= target_dist:
			var t := (target_dist - acc) / maxf(l, 0.001)
			return pts[j].lerp(pts[j + 1], t)
		acc += l
	return pts[pts.size() - 1]
