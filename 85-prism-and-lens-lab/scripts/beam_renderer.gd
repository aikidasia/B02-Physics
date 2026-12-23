extends Node2D

var trace_data: Dictionary = {}
var show_normals: bool = true
var selected_comp_id: int = -1
var _time: float = 0.0
var _font: Font
var _sparkles: Array[Dictionary] = []

func _ready() -> void:
	_font = LabUITheme.make_body_font()

func set_trace_data(data: Dictionary, normals_on: bool, sel_id: int) -> void:
	trace_data = data
	show_normals = normals_on
	selected_comp_id = sel_id
	queue_redraw()

func spawn_celebration_burst(world_pos: Vector2, count: int = 28) -> void:
	var colors := [
		Color(1.0, 0.35, 0.30, 1.0),
		Color(1.0, 0.78, 0.25, 1.0),
		Color(0.35, 1.0, 0.60, 1.0),
		Color(0.35, 0.82, 1.0, 1.0),
		Color(0.82, 0.45, 1.0, 1.0),
		Color(1.0, 0.98, 0.90, 1.0),
	]
	for i in range(count):
		var ang := randf_range(0.0, TAU)
		var spd := randf_range(65.0, 240.0)
		_sparkles.append({
			"pos": world_pos + Vector2(randf_range(-10, 10), randf_range(-10, 10)),
			"vel": Vector2(cos(ang), sin(ang)) * spd,
			"life": 1.0,
			"max_life": randf_range(0.55, 1.15),
			"size": randf_range(2.5, 6.0),
			"color": colors[i % colors.size()],
		})

func _process(delta: float) -> void:
	_time += delta
	if not _sparkles.is_empty():
		var alive: Array[Dictionary] = []
		for sp in _sparkles:
			sp["life"] = float(sp["life"]) - delta / float(sp["max_life"])
			if float(sp["life"]) > 0.0:
				sp["pos"] = (sp["pos"] as Vector2) + (sp["vel"] as Vector2) * delta
				sp["vel"] = (sp["vel"] as Vector2) * (1.0 - 2.2 * delta)
				alive.append(sp)
		_sparkles = alive
	queue_redraw()

func _draw() -> void:
	var segments: Array = trace_data.get("segments", [])

	# 1. Outer soft glow pass
	for seg in segments:
		var p0: Vector2 = seg["from"]
		var p1: Vector2 = seg["to"]
		var col: Color = seg["color"]
		var inten: float = float(seg.get("intensity", 1.0))
		draw_line(p0, p1, Color(col.r, col.g, col.b, 0.14 * inten), 13.0, true)
		draw_line(p0, p1, Color(col.r, col.g, col.b, 0.34 * inten), 6.0, true)

	# 2. Crisp luminous core + subtle traveling photon shimmer
	for seg in segments:
		var p0: Vector2 = seg["from"]
		var p1: Vector2 = seg["to"]
		var col: Color = seg["color"]
		var inten: float = float(seg.get("intensity", 1.0))
		var core_col := col.lerp(Color.WHITE, 0.55)
		core_col.a = 0.92 * inten
		draw_line(p0, p1, core_col, 2.2, true)

		var dist := p0.distance_to(p1)
		if dist > 48.0:
			var t_pulse := fposmod(_time * 1.15 + p0.x * 0.002, 1.0)
			var pt := p0.lerp(p1, t_pulse)
			draw_circle(pt, 3.0, Color(1.0, 1.0, 1.0, 0.45 * inten))

	# 3. Total Internal Reflection (TIR) golden sparks
	var tir_sparks: Array = trace_data.get("tir_sparks", [])
	for sp_pos in tir_sparks:
		var pulse := 0.7 + 0.3 * sin(_time * 10.0 + sp_pos.x * 0.1)
		draw_circle(sp_pos, 9.0 * pulse, Color(1.0, 0.85, 0.35, 0.32))
		draw_circle(sp_pos, 4.0 * pulse, Color(1.0, 0.96, 0.72, 0.92))

	# 4. Dashed surface normal lines & Snell's Law angle readouts
	if show_normals:
		var markers: Array = trace_data.get("normal_markers", [])
		var drawn_positions: Array[Vector2] = []
		for m in markers:
			var pos: Vector2 = m["pos"]
			# Deduplicate closely clustered ray-bundle markers so labels stay clean & readable
			var too_close := false
			for dp in drawn_positions:
				if pos.distance_to(dp) < 52.0:
					too_close = true
					break
			if too_close:
				continue
			drawn_positions.append(pos)

			var nrm: Vector2 = m["normal"]
			var is_tir: bool = bool(m["is_tir"])
			var is_sel: bool = (int(m["comp_id"]) == selected_comp_id)
			var n_col := Color(1.0, 0.86, 0.42, 0.72) if is_tir else Color(0.55, 0.88, 1.0, 0.55 if is_sel else 0.36)
			_draw_dashed_line(pos - nrm * 34.0, pos + nrm * 34.0, n_col, 1.4, 5.0, 4.0)

			if is_sel or is_tir:
				var txt := ""
				if is_tir:
					txt = "TIR! θ=%.0f° > θc=%.0f°" % [float(m["theta1"]), float(m["crit_deg"])]
				else:
					txt = "θ₁=%.0f° → θ₂=%.0f°" % [float(m["theta1"]), float(m["theta2"])]
				_draw_pill_label(txt, pos + Vector2(10, -14), Color(1.0, 0.90, 0.52, 1.0) if is_tir else Color(0.80, 0.95, 1.0, 0.95))

	# 5. Celebration sparkle bursts
	for sp in _sparkles:
		var life: float = float(sp["life"])
		var col: Color = sp["color"]
		var sz: float = float(sp["size"]) * life
		var p: Vector2 = sp["pos"]
		draw_circle(p, sz * 1.9, Color(col.r, col.g, col.b, life * 0.3))
		draw_circle(p, sz, Color(col.r, col.g, col.b, life))
		draw_line(p - Vector2(sz * 2.2, 0), p + Vector2(sz * 2.2, 0), Color(1, 1, 1, life * 0.8), 1.4)
		draw_line(p - Vector2(0, sz * 2.2), p + Vector2(0, sz * 2.2), Color(1, 1, 1, life * 0.8), 1.4)

func _draw_dashed_line(a: Vector2, b: Vector2, col: Color, width: float, dash: float, gap: float) -> void:
	var diff := b - a
	var total := diff.length()
	if total < 1.0:
		return
	var dir := diff / total
	var d := 0.0
	while d < total:
		var seg_end := minf(d + dash, total)
		draw_line(a + dir * d, a + dir * seg_end, col, width, true)
		d += dash + gap

func _draw_pill_label(txt: String, pos: Vector2, col: Color) -> void:
	if _font == null:
		return
	var fsize := 12
	var sz := _font.get_string_size(txt, HORIZONTAL_ALIGNMENT_LEFT, -1, fsize)
	var r := Rect2(pos.x - 5, pos.y - sz.y + 1, sz.x + 10, sz.y + 5)
	draw_rect(r, Color(0.05, 0.08, 0.14, 0.84), true)
	draw_rect(r, Color(col.r, col.g, col.b, 0.55), false, 1.0)
	draw_string(_font, pos, txt, HORIZONTAL_ALIGNMENT_LEFT, -1, fsize, col)
