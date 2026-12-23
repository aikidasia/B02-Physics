extends Node2D
## Renders piercing golden laser sunbeams, additive glow, Echo Glass ghost paths,
## Law of Reflection (θi = θr) normal/angle visualizers, wisp patrol tracks, and prism dust motes.

var current_segments: Array = []
var current_reflections: Array = []
var current_wisp_hits: Array = []
var wisp_tracks: Array = []  # Array of {"start": Vector2, "end": Vector2}
var selected_mirror_id: int = -1
var hovered_mirror_id: int = -1
var selected_concave_pos: Vector2 = Vector2.ZERO
var selected_concave_angle: float = 0.0
var show_concave_focus: bool = false

## Fading ghost trails from Echo Glass and mirror adjustments
var ghost_trails: Array = []  # {"segments": Array, "age": float, "max_age": float, "is_echo": bool}

## Ambient golden prism dust motes drifting across the sanctuary
var _dust_motes: Array = []
var _time: float = 0.0
var _font: Font


func _ready() -> void:
	_font = GameState.get_bold_font()
	var rng := RandomNumberGenerator.new()
	rng.seed = 202604
	var rect := Rect2(GameState.BOARD_ORIGIN, Vector2(GameState.GRID_COLS, GameState.GRID_ROWS) * GameState.TILE_SIZE)
	for i in range(42):
		_dust_motes.append({
			"pos": Vector2(rng.randf_range(rect.position.x, rect.end.x), rng.randf_range(rect.position.y, rect.end.y)),
			"vel": Vector2(rng.randf_range(-10.0, 10.0), rng.randf_range(-12.0, -3.0)),
			"size": rng.randf_range(1.6, 3.4),
			"phase": rng.randf_range(0.0, TAU),
		})


func add_ghost_snapshot(segments: Array, is_echo_glass: bool = false) -> void:
	if segments.is_empty():
		return
	var copy_segs: Array = []
	for s in segments:
		copy_segs.append({"from": s["from"], "to": s["to"]})
	ghost_trails.append({
		"segments": copy_segs,
		"age": 0.0,
		"max_age": 9.0 if is_echo_glass else 3.2,
		"is_echo": is_echo_glass,
	})
	if ghost_trails.size() > 8:
		ghost_trails.pop_front()


func clear_ghosts() -> void:
	ghost_trails.clear()


func _process(delta: float) -> void:
	_time += delta
	var rect := Rect2(GameState.BOARD_ORIGIN, Vector2(GameState.GRID_COLS, GameState.GRID_ROWS) * GameState.TILE_SIZE)

	for m in _dust_motes:
		var p: Vector2 = m["pos"] + m["vel"] * delta
		if p.x < rect.position.x:
			p.x = rect.end.x
		elif p.x > rect.end.x:
			p.x = rect.position.x
		if p.y < rect.position.y:
			p.y = rect.end.y
		elif p.y > rect.end.y:
			p.y = rect.position.y
		m["pos"] = p

	var i := ghost_trails.size() - 1
	while i >= 0:
		ghost_trails[i]["age"] = float(ghost_trails[i]["age"]) + delta
		if float(ghost_trails[i]["age"]) >= float(ghost_trails[i]["max_age"]):
			ghost_trails.remove_at(i)
		i -= 1

	queue_redraw()


func _draw() -> void:
	# 1. Subtle wisp patrol tracks on the chamber floor
	for tr in wisp_tracks:
		_draw_dashed_line(tr["start"], tr["end"], Color(0.56, 0.35, 0.78, 0.32), 2.0, 8.0, 8.0)
		draw_circle(tr["start"], 4.0, Color(0.56, 0.35, 0.78, 0.35))
		draw_circle(tr["end"], 4.0, Color(0.56, 0.35, 0.78, 0.35))

	# 2. Echo Glass ghost paths (translucent cyan-gold spectral trails)
	for gt in ghost_trails:
		var life := 1.0 - float(gt["age"]) / float(gt["max_age"])
		var alpha := life * (0.48 if gt["is_echo"] else 0.28)
		var col := Color(0.55, 0.94, 1.0, alpha) if gt["is_echo"] else Color(1.0, 0.85, 0.45, alpha)
		for seg in gt["segments"]:
			_draw_dashed_line(seg["from"], seg["to"], col, 3.0 if gt["is_echo"] else 2.2, 10.0, 8.0)

	# 3. Piercing golden laser sunbeams (multi-layer warm bloom + bright core)
	var shimmer := 0.94 + 0.06 * sin(_time * 14.0)
	for seg in current_segments:
		var p1: Vector2 = seg["from"]
		var p2: Vector2 = seg["to"]
		var inten: float = float(seg.get("intensity", 1.0)) * shimmer
		var is_focused: bool = bool(seg.get("is_focused", false))
		var is_echo: bool = bool(seg.get("is_echo", false))

		var outer_col := Color(0.45, 0.92, 1.0, 0.22 * inten) if is_echo else Color(1.0, 0.68, 0.14, 0.24 * inten)
		var mid_col := Color(1.0, 0.84, 0.32, 0.68 * inten)
		var core_col := Color(1.0, 0.98, 0.86, 0.96 * inten)
		var width_mult := 1.25 if is_focused else 1.0

		draw_line(p1, p2, outer_col, 15.0 * width_mult, true)
		draw_line(p1, p2, mid_col, 6.2 * width_mult, true)
		draw_line(p1, p2, core_col, 2.5 * width_mult, true)

		# Animated flowing golden energy pulses along the ray
		var seg_len := p1.distance_to(p2)
		if seg_len > 24.0:
			var dir := (p2 - p1) / seg_len
			var spacing := 56.0
			var offset := fmod(_time * 135.0, spacing)
			var d := offset
			while d < seg_len:
				var mp := p1 + dir * d
				draw_circle(mp, 3.0 * width_mult, Color(1.0, 0.96, 0.78, 0.72 * inten))
				d += spacing

	# 4. Impact flares at reflection points and Law of Reflection (θi = θr) normal/angle indicator
	var active_id := selected_mirror_id if selected_mirror_id >= 0 else hovered_mirror_id
	var drawn_label_for_mirror := false
	for ref in current_reflections:
		var pt: Vector2 = ref["point"]
		draw_circle(pt, 9.0, Color(1.0, 0.84, 0.32, 0.42))
		draw_circle(pt, 4.2, Color(1.0, 0.98, 0.88, 0.95))

		if int(ref["mirror_id"]) == active_id and not drawn_label_for_mirror:
			drawn_label_for_mirror = true
			var n: Vector2 = ref["normal"]
			var inc_back: Vector2 = (-ref["incident_dir"]).normalized()
			var refl: Vector2 = ref["reflected_dir"]
			var ang_deg: float = float(ref["angle_deg"])

			# Dashed surface normal
			_draw_dashed_line(pt, pt + n * 64.0, Color(0.55, 0.95, 1.0, 0.90), 2.0, 6.0, 5.0)
			# Small angle arcs showing θi and θr around the normal
			var n_ang := n.angle()
			var inc_ang := inc_back.angle()
			var ref_ang := refl.angle()
			_draw_short_arc(pt, 30.0, n_ang, inc_ang, Color(1.0, 0.88, 0.42, 0.85), 2.0)
			_draw_short_arc(pt, 30.0, n_ang, ref_ang, Color(0.55, 0.95, 1.0, 0.85), 2.0)

			# Compact readable θi = θr badge
			if _font != null:
				var txt := "θi = θr = %d°" % int(round(ang_deg))
				var badge_pos := pt + n * 68.0 - Vector2(46.0, -5.0)
				draw_rect(Rect2(badge_pos - Vector2(6, 15), Vector2(106, 22)), Color(0.08, 0.07, 0.06, 0.85), true)
				draw_rect(Rect2(badge_pos - Vector2(6, 15), Vector2(106, 22)), Color(0.85, 0.68, 0.30, 0.85), false, 1.5)
				draw_string(_font, badge_pos, txt, HORIZONTAL_ALIGNMENT_LEFT, -1, 13, Color(1.0, 0.95, 0.78))

			if ref.has("focal_point"):
				var fp: Vector2 = ref["focal_point"]
				draw_arc(fp, 14.0, 0.0, TAU, 24, Color(0.55, 0.95, 1.0, 0.72), 1.8, true)

	# 5. Shadow wisp absorption sparks
	for wh in current_wisp_hits:
		var wp: Vector2 = wh["pos"]
		draw_circle(wp, 10.0, Color(0.62, 0.25, 0.95, 0.55))
		draw_circle(wp, 5.0, Color(1.0, 0.75, 0.95, 0.85))

	# 6. Ambient floating golden prism dust motes
	for m in _dust_motes:
		var a := 0.22 + 0.25 * (0.5 + 0.5 * sin(_time * 2.2 + float(m["phase"])))
		draw_circle(m["pos"], float(m["size"]), Color(1.0, 0.88, 0.48, a))


func _draw_dashed_line(from: Vector2, to: Vector2, color: Color, width: float, dash_len: float, gap_len: float) -> void:
	var dist := from.distance_to(to)
	if dist < 1.0:
		return
	var dir := (to - from) / dist
	var cur := 0.0
	while cur < dist:
		var nxt := minf(cur + dash_len, dist)
		draw_line(from + dir * cur, from + dir * nxt, color, width, true)
		cur += dash_len + gap_len


func _draw_short_arc(center: Vector2, radius: float, a0: float, a1: float, color: Color, width: float) -> void:
	var diff := wrapf(a1 - a0, -PI, PI)
	if absf(diff) < 0.03:
		return
	var steps := 12
	var prev := center + Vector2.RIGHT.rotated(a0) * radius
	for i in range(1, steps + 1):
		var ang := a0 + diff * (float(i) / float(steps))
		var cur := center + Vector2.RIGHT.rotated(ang) * radius
		draw_line(prev, cur, color, width, true)
		prev = cur
