extends Control

## Top-down 2D Theater Stage Renderer:
## Draws dark mahogany stage, cyclorama backdrop scrims with matched halos,
## additive RGB light cones (with sharp motorized barn-door slicing),
## CMY glass filter frames (showing pre-filter vs post-filter light!),
## spotlight fixtures on a catwalk truss, and rogue malfunction spark/jitter effects.

var _tex_stage: Texture2D
var _tex_spotlight: Texture2D
var _tex_scrim: Texture2D
var _tex_filter: Texture2D
var _font_bold: Font
var _font_mono: Font

# Current cue & lamp state mirrored from GameScene
var zone_targets: Array[Vector3i] = [Vector3i(1, 1, 0)]
var zone_names: Array[String] = ["CENTER SCRIM"]
var lamp_states: Array[Dictionary] = []
var zone_live_colors: Array[Vector3] = [Vector3.ZERO]
var zone_display_colors: Array[Vector3] = [Vector3.ZERO]
var zone_matched: Array[bool] = [false]

# Visual animation timers
var _time: float = 0.0
var _malfunction_timer: float = 0.0
var _malfunction_msg: String = ""
var _celebrate_timer: float = 0.0
var _sparks: Array[Dictionary] = []

# Child additive beam drawer
var _beam_layer: Control
var _fg_layer: Control


func _ready() -> void:
	_tex_stage = load("res://assets/backgrounds/theater_stage.png")
	_tex_spotlight = load("res://assets/sprites/spotlight_fixture.png")
	_tex_scrim = load("res://assets/sprites/backdrop_scrim.png")
	_tex_filter = load("res://assets/sprites/filter_gel_frame.png")
	_font_bold = load("res://assets/fonts/font_heading.tres")
	_font_mono = load("res://assets/fonts/font_mono.tres")

	clip_contents = true
	mouse_filter = Control.MOUSE_FILTER_IGNORE

	# Additive blend layer for realistic RGB light cones
	_beam_layer = Control.new()
	_beam_layer.name = "AdditiveBeamLayer"
	_beam_layer.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	_beam_layer.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var add_mat := CanvasItemMaterial.new()
	add_mat.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
	_beam_layer.material = add_mat
	_beam_layer.draw.connect(_draw_additive_beams)
	add_child(_beam_layer)

	# Foreground overlay layer for crisp labels, fixtures, filter frames, and malfunction alerts
	_fg_layer = Control.new()
	_fg_layer.name = "StageForegroundLayer"
	_fg_layer.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	_fg_layer.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_fg_layer.draw.connect(_draw_foreground)
	add_child(_fg_layer)


func set_stage_state(targets: Array[Vector3i], names: Array[String], lamps: Array[Dictionary], live_cols: Array[Vector3], matched: Array[bool]) -> void:
	zone_targets = targets.duplicate()
	zone_names = names.duplicate()
	lamp_states = lamps.duplicate(true)
	zone_live_colors = live_cols.duplicate()
	zone_matched = matched.duplicate()
	while zone_display_colors.size() < zone_live_colors.size():
		zone_display_colors.append(Vector3.ZERO)
	if zone_display_colors.size() > zone_live_colors.size():
		zone_display_colors.resize(zone_live_colors.size())
	queue_redraw()
	if is_instance_valid(_beam_layer):
		_beam_layer.queue_redraw()
	if is_instance_valid(_fg_layer):
		_fg_layer.queue_redraw()


func trigger_malfunction(msg: String) -> void:
	_malfunction_timer = 1.45
	_malfunction_msg = msg
	_sparks.clear()
	var s := size
	for i in range(28):
		var lamp_idx: int = i % maxi(1, lamp_states.size())
		var lp := _get_lamp_pos(lamp_idx, s)
		var angle: float = randf_range(-PI, 0.0)
		var spd: float = randf_range(70.0, 210.0)
		_sparks.append({
			"pos": lp + Vector2(randf_range(-16, 16), -26.0),
			"vel": Vector2(cos(angle), sin(angle)) * spd,
			"life": randf_range(0.35, 0.95),
			"col": Color(1.0, randf_range(0.55, 0.95), 0.25, 1.0),
		})


func trigger_celebrate() -> void:
	_celebrate_timer = 1.2


func is_malfunctioning() -> bool:
	return _malfunction_timer > 0.0


func _process(delta: float) -> void:
	_time += delta
	var needs_redraw := false

	for i in range(zone_live_colors.size()):
		var prev := zone_display_colors[i]
		zone_display_colors[i] = prev.lerp(zone_live_colors[i], clampf(delta * 12.0, 0.0, 1.0))
		if prev.distance_to(zone_display_colors[i]) > 0.002:
			needs_redraw = true

	if _malfunction_timer > 0.0:
		_malfunction_timer = maxf(0.0, _malfunction_timer - delta)
		for sp in _sparks:
			sp["pos"] = (sp["pos"] as Vector2) + (sp["vel"] as Vector2) * delta
			sp["vel"] = (sp["vel"] as Vector2) * 0.94
			sp["life"] = float(sp["life"]) - delta
		needs_redraw = true

	if _celebrate_timer > 0.0:
		_celebrate_timer = maxf(0.0, _celebrate_timer - delta)
		needs_redraw = true

	# Gentle pulse on matched halos
	for m in zone_matched:
		if m:
			needs_redraw = true
			break

	if needs_redraw:
		queue_redraw()
		if is_instance_valid(_beam_layer):
			_beam_layer.queue_redraw()
		if is_instance_valid(_fg_layer):
			_fg_layer.queue_redraw()


func _get_zone_rect(idx: int, count: int, s: Vector2) -> Rect2:
	var margin_x: float = s.x * 0.10
	var avail_w: float = s.x - margin_x * 2.0
	var top_y: float = s.y * 0.14
	var scrim_h: float = clampf(s.y * 0.24, 110.0, 165.0)
	if count <= 1:
		var w1: float = minf(avail_w * 0.80, 500.0)
		return Rect2((s.x - w1) * 0.5, top_y, w1, scrim_h)
	var gap: float = 18.0
	var zw: float = (avail_w - gap * float(count - 1)) / float(count)
	var x0: float = margin_x + float(idx) * (zw + gap)
	return Rect2(x0, top_y, zw, scrim_h)


func _get_lamp_pos(idx: int, s: Vector2) -> Vector2:
	var truss_y: float = s.y * 0.84
	var xs := [s.x * 0.23, s.x * 0.50, s.x * 0.77]
	var x: float = xs[clampi(idx, 0, xs.size() - 1)]
	return Vector2(x, truss_y)


func _get_beam_target_span(barn_mode: String, zone_count: int, s: Vector2) -> Vector2:
	# Returns Vector2(left_x, right_x) across the scrim row for the given barn-door setting
	var first_r := _get_zone_rect(0, zone_count, s)
	var last_r := _get_zone_rect(zone_count - 1, zone_count, s)
	if zone_count <= 1:
		return Vector2(first_r.position.x + 8.0, first_r.end.x - 8.0)

	var min_x: float = 99999.0
	var max_x: float = -99999.0
	for z in range(zone_count):
		if GameData.barn_reaches_zone(barn_mode, z, zone_count):
			var zr := _get_zone_rect(z, zone_count, s)
			min_x = minf(min_x, zr.position.x + 6.0)
			max_x = maxf(max_x, zr.end.x - 6.0)
	if min_x > max_x:
		return Vector2(first_r.position.x, last_r.end.x)
	return Vector2(min_x, max_x)


func _draw() -> void:
	var s := size
	if s.x < 20.0 or s.y < 20.0:
		return

	# 1. Theater dark wood stage background
	if _tex_stage:
		var tex_s := _tex_stage.get_size()
		var scale_f := maxf(s.x / tex_s.x, s.y / tex_s.y)
		var draw_s := tex_s * scale_f
		var draw_pos := (s - draw_s) * 0.5
		draw_texture_rect(_tex_stage, Rect2(draw_pos, draw_s), false, Color(0.56, 0.54, 0.58, 1.0))
	else:
		draw_rect(Rect2(Vector2.ZERO, s), Color(0.06, 0.05, 0.07))

	# Subtle dark theatrical floor vignette so additive beams really glow
	draw_rect(Rect2(Vector2.ZERO, s), Color(0.03, 0.025, 0.045, 0.42))

	# 2. Backdrop Scrim Zones (base scrim panels tinted by live light)
	var z_count: int = zone_targets.size()
	for i in range(z_count):
		var zr := _get_zone_rect(i, z_count, s)
		var live_v: Vector3 = zone_display_colors[i] if i < zone_display_colors.size() else Vector3.ZERO
		var matched: bool = zone_matched[i] if i < zone_matched.size() else false

		# Soft glowing halo around matched zone
		if matched:
			var pulse: float = 0.65 + 0.35 * sin(_time * 4.5)
			var halo_col := Color(0.98, 0.86, 0.38, 0.24 * pulse)
			draw_rect(zr.grow(12.0), halo_col, true)
			draw_rect(zr.grow(6.0), Color(0.98, 0.92, 0.55, 0.42 * pulse), true)

		# Dark backing plate
		draw_rect(zr.grow(3.0), Color(0.05, 0.05, 0.07, 0.95), true)

		# Lit scrim surface
		var lit_col := Color(
			clampf(0.10 + live_v.x * 0.90, 0.0, 1.0),
			clampf(0.10 + live_v.y * 0.90, 0.0, 1.0),
			clampf(0.12 + live_v.z * 0.88, 0.0, 1.0),
			1.0
		)
		if _tex_scrim:
			draw_texture_rect(_tex_scrim, zr, false, lit_col)
		else:
			draw_rect(zr, lit_col, true)

		# Crisp frame border
		var border_col := Color(0.96, 0.84, 0.36, 1.0) if matched else Color(0.45, 0.38, 0.26, 0.85)
		draw_rect(zr, border_col, false, 3.0 if matched else 2.0)

	# 3. Catwalk Steel Truss Bar behind spotlights
	var truss_y: float = s.y * 0.84
	var truss_rect := Rect2(s.x * 0.08, truss_y - 8.0, s.x * 0.84, 16.0)
	draw_rect(truss_rect, Color(0.11, 0.11, 0.14, 0.95), true)
	draw_rect(truss_rect, Color(0.36, 0.32, 0.24, 0.85), false, 1.5)
	# Cross-bracing on steel truss
	var steps: int = 16
	var step_w: float = truss_rect.size.x / float(steps)
	for k in range(steps):
		var x1: float = truss_rect.position.x + float(k) * step_w
		var x2: float = x1 + step_w
		draw_line(Vector2(x1, truss_rect.position.y), Vector2(x2, truss_rect.end.y), Color(0.24, 0.24, 0.28, 0.7), 1.5)
		draw_line(Vector2(x2, truss_rect.position.y), Vector2(x1, truss_rect.end.y), Color(0.24, 0.24, 0.28, 0.7), 1.5)


func _draw_additive_beams() -> void:
	var s := size
	var z_count: int = zone_targets.size()
	if z_count <= 0:
		return
	var scrim_top: float = _get_zone_rect(0, z_count, s).position.y
	var scrim_bot: float = _get_zone_rect(0, z_count, s).end.y

	for i in range(lamp_states.size()):
		var lamp: Dictionary = lamp_states[i]
		var dimmer: float = float(lamp.get("dimmer", 0.0))
		if dimmer <= 0.02 and _malfunction_timer <= 0.0:
			continue

		var lp := _get_lamp_pos(i, s)
		var lens_pos := lp + Vector2(0.0, -34.0)
		var base_rgb: Vector3 = lamp.get("base_rgb", Vector3.ONE)
		var raw_rgb: Vector3 = base_rgb * dimmer
		var filters: Array = lamp.get("filters", [])
		var out_rgb: Vector3 = GameData.apply_filters(raw_rgb, filters)
		var barn_mode: String = str(lamp.get("barn", "WIDE"))

		# Malfunction rogue jitter & color scramble
		var jitter_x: float = 0.0
		if _malfunction_timer > 0.0:
			var intensity: float = clampf(_malfunction_timer / 1.45, 0.0, 1.0)
			jitter_x = sin(_time * 28.0 + float(i) * 2.1) * 140.0 * intensity
			if dimmer <= 0.02:
				out_rgb = Vector3(
					0.5 + 0.5 * sin(_time * 19.0 + float(i)),
					0.5 + 0.5 * cos(_time * 23.0 + float(i) * 1.7),
					0.5 + 0.5 * sin(_time * 31.0)
				) * 0.65 * intensity

		var span := _get_beam_target_span(barn_mode, z_count, s)
		var left_x: float = span.x + jitter_x
		var right_x: float = span.y + jitter_x

		# Pre-filter beam stub (lens -> filter plane) shows original emitted color!
		var filter_y: float = lens_pos.y - 44.0
		if filters.size() > 0 and raw_rgb.length() > 0.05:
			var pre_col := Color(raw_rgb.x, raw_rgb.y, raw_rgb.z, 0.42)
			var pre_poly := PackedVector2Array([
				lens_pos + Vector2(-14.0, 0.0),
				lens_pos + Vector2(14.0, 0.0),
				Vector2(lens_pos.x + 24.0, filter_y),
				Vector2(lens_pos.x - 24.0, filter_y),
			])
			_beam_layer.draw_colored_polygon(pre_poly, pre_col)

		# Post-filter main additive light cone
		if out_rgb.length() > 0.04:
			var origin_y: float = filter_y if filters.size() > 0 else lens_pos.y
			var origin_half: float = 24.0 if filters.size() > 0 else 15.0

			# Outer soft halo cone
			var outer_col := Color(out_rgb.x, out_rgb.y, out_rgb.z, 0.22)
			var outer_poly := PackedVector2Array([
				Vector2(lens_pos.x - origin_half - 4.0, origin_y),
				Vector2(lens_pos.x + origin_half + 4.0, origin_y),
				Vector2(right_x + 12.0, scrim_top + 6.0),
				Vector2(left_x - 12.0, scrim_top + 6.0),
			])
			_beam_layer.draw_colored_polygon(outer_poly, outer_col)

			# Core crisp light cone
			var core_col := Color(out_rgb.x, out_rgb.y, out_rgb.z, 0.34)
			var core_poly := PackedVector2Array([
				Vector2(lens_pos.x - origin_half * 0.72, origin_y),
				Vector2(lens_pos.x + origin_half * 0.72, origin_y),
				Vector2(right_x, scrim_bot - 6.0),
				Vector2(left_x, scrim_bot - 6.0),
			])
			_beam_layer.draw_colored_polygon(core_poly, core_col)

			# Bright scrim wash pool
			var pool_col := Color(out_rgb.x, out_rgb.y, out_rgb.z, 0.28)
			_beam_layer.draw_rect(Rect2(left_x, scrim_top + 4.0, maxf(10.0, right_x - left_x), scrim_bot - scrim_top - 8.0), pool_col, true)

			# Crisp edge rays to highlight barn-door geometric slicing
			var edge_col := Color(out_rgb.x, out_rgb.y, out_rgb.z, 0.55)
			_beam_layer.draw_line(Vector2(lens_pos.x - origin_half * 0.72, origin_y), Vector2(left_x, scrim_top + 6.0), edge_col, 2.0, true)
			_beam_layer.draw_line(Vector2(lens_pos.x + origin_half * 0.72, origin_y), Vector2(right_x, scrim_top + 6.0), edge_col, 2.0, true)

			# Lens glow flare
			_beam_layer.draw_circle(lens_pos, 18.0, Color(raw_rgb.x, raw_rgb.y, raw_rgb.z, 0.55))


func _draw_foreground() -> void:
	var s := size
	var z_count: int = zone_targets.size()

	# 1. Backdrop Zone Target & Live Labels
	for i in range(z_count):
		var zr := _get_zone_rect(i, z_count, s)
		var target_rgb: Vector3i = zone_targets[i]
		var target_col: Color = GameData.rgb_to_color(target_rgb)
		var target_name: String = GameData.color_name(target_rgb)
		var live_q: Vector3i = GameData.quantize_rgb(zone_live_colors[i] if i < zone_live_colors.size() else Vector3.ZERO)
		var live_name: String = GameData.color_name(live_q)
		var matched: bool = zone_matched[i] if i < zone_matched.size() else false
		var z_title: String = zone_names[i] if i < zone_names.size() else ("ZONE " + str(i + 1))

		# Header target pill above scrim
		var pill_w: float = minf(zr.size.x, 225.0)
		var pill_h: float = 34.0
		var pill_r := Rect2(zr.position.x + (zr.size.x - pill_w) * 0.5, zr.position.y - pill_h - 6.0, pill_w, pill_h)
		_fg_layer.draw_rect(pill_r, Color(0.07, 0.065, 0.10, 0.94), true)
		_fg_layer.draw_rect(pill_r, Color(0.95, 0.82, 0.34, 1.0) if matched else Color(0.55, 0.45, 0.25, 0.9), false, 2.0)

		# Target swatch square inside pill
		var sw := Rect2(pill_r.position.x + 8.0, pill_r.position.y + 6.0, 22.0, 22.0)
		_fg_layer.draw_rect(sw, target_col, true)
		_fg_layer.draw_rect(sw, Color(1, 1, 1, 0.85), false, 1.5)

		if _font_bold:
			var label_txt: String = "TARGET: " + target_name
			_fg_layer.draw_string(_font_bold, Vector2(sw.end.x + 8.0, pill_r.position.y + 22.0), label_txt, HORIZONTAL_ALIGNMENT_LEFT, pill_w - 42.0, 13, Color(0.98, 0.96, 0.90))

		# Bottom status badge on scrim showing Live color or MATCHED
		var foot_w: float = minf(zr.size.x - 16.0, 190.0)
		var foot_h: float = 24.0
		var foot_r := Rect2(zr.position.x + (zr.size.x - foot_w) * 0.5, zr.end.y - foot_h - 8.0, foot_w, foot_h)
		var foot_bg := Color(0.10, 0.48, 0.24, 0.94) if matched else Color(0.06, 0.06, 0.09, 0.84)
		_fg_layer.draw_rect(foot_r, foot_bg, true)
		_fg_layer.draw_rect(foot_r, Color(0.55, 0.98, 0.65, 0.9) if matched else Color(0.42, 0.40, 0.46, 0.7), false, 1.5)

		if _font_mono:
			var foot_txt: String = ("✓ " + target_name + " LOCKED") if matched else (z_title + ": " + live_name)
			_fg_layer.draw_string(_font_mono, Vector2(foot_r.position.x + 4.0, foot_r.position.y + 16.0), foot_txt, HORIZONTAL_ALIGNMENT_CENTER, foot_w - 8.0, 11, Color.WHITE)

	# 2. Spotlight Fixtures, Barn Door Flaps & CMY Filter Frames
	for i in range(lamp_states.size()):
		var lamp: Dictionary = lamp_states[i]
		var lp := _get_lamp_pos(i, s)
		var dimmer: float = float(lamp.get("dimmer", 0.0))
		var base_rgb: Vector3 = lamp.get("base_rgb", Vector3.ONE)
		var filters: Array = lamp.get("filters", [])
		var allow_barn: bool = bool(lamp.get("allow_barn", false))
		var barn_mode: String = str(lamp.get("barn", "WIDE"))

		var shake := Vector2.ZERO
		if _malfunction_timer > 0.0:
			shake = Vector2(randf_range(-4.0, 4.0), randf_range(-3.0, 3.0))

		# Spotlight sprite (150x256 aspect -> draw ~54x92)
		var sp_size := Vector2(54.0, 92.0)
		var sp_rect := Rect2(lp - sp_size * 0.5 + shake, sp_size)
		if _tex_spotlight:
			_fg_layer.draw_texture_rect(_tex_spotlight, sp_rect, false, Color(1, 1, 1, 1))

		# Glowing color ring on the fixture lens
		var lens_col := Color(base_rgb.x, base_rgb.y, base_rgb.z, 0.35 + dimmer * 0.65)
		_fg_layer.draw_circle(lp + Vector2(0.0, -8.0) + shake, 11.0, lens_col)
		_fg_layer.draw_arc(lp + Vector2(0.0, -8.0) + shake, 11.0, 0, TAU, 24, Color(0.9, 0.8, 0.5, 0.8), 1.5, true)

		# Motorized barn door flaps mounted on front of fixture
		if allow_barn:
			var flap_y: float = lp.y - 42.0
			var left_closed: bool = barn_mode in ["RIGHT", "CENTER", "C+R"]
			var right_closed: bool = barn_mode in ["LEFT", "CENTER", "L+C"]
			var l_end := Vector2(lp.x - (10.0 if left_closed else 28.0), flap_y - (8.0 if left_closed else 16.0))
			var r_end := Vector2(lp.x + (10.0 if right_closed else 28.0), flap_y - (8.0 if right_closed else 16.0))
			_fg_layer.draw_line(Vector2(lp.x - 22.0, flap_y), l_end, Color(0.85, 0.72, 0.38, 1.0), 4.0)
			_fg_layer.draw_line(Vector2(lp.x + 22.0, flap_y), r_end, Color(0.85, 0.72, 0.38, 1.0), 4.0)

		# Visible CMY Glass Filter Frames snapped in front of the beam
		var filter_base_y: float = lp.y - 78.0
		for fi in range(filters.size()):
			var f_code: String = str(filters[fi])
			var f_col: Color = GameData.FILTER_DISPLAY_COLORS.get(f_code, Color.WHITE)
			var f_pos := Vector2(lp.x, filter_base_y - float(fi) * 18.0)
			var fr := Rect2(f_pos - Vector2(26.0, 14.0), Vector2(52.0, 28.0))
			# Tinted glass center
			_fg_layer.draw_rect(fr.grow(-4.0), Color(f_col.r, f_col.g, f_col.b, 0.65), true)
			if _tex_filter:
				_fg_layer.draw_texture_rect(_tex_filter, fr, false, Color(0.75 + f_col.r * 0.25, 0.75 + f_col.g * 0.25, 0.75 + f_col.b * 0.25, 0.96))
			else:
				_fg_layer.draw_rect(fr, f_col, false, 2.5)
			if _font_mono:
				_fg_layer.draw_string(_font_mono, Vector2(fr.position.x, fr.position.y + 18.0), f_code, HORIZONTAL_ALIGNMENT_CENTER, fr.size.x, 12, Color(0.05, 0.05, 0.08))

		# If light was ON but filters absorbed 100% of it, show crisp "BLOCKED" tag!
		if dimmer >= 0.65 and filters.size() > 0:
			var out_rgb := GameData.apply_filters(base_rgb * dimmer, filters)
			if out_rgb.length() < 0.05:
				var blk_r := Rect2(lp.x - 42.0, filter_base_y - 44.0, 84.0, 20.0)
				_fg_layer.draw_rect(blk_r, Color(0.08, 0.05, 0.08, 0.92), true)
				_fg_layer.draw_rect(blk_r, Color(0.95, 0.35, 0.35, 0.9), false, 1.5)
				if _font_mono:
					_fg_layer.draw_string(_font_mono, Vector2(blk_r.position.x, blk_r.position.y + 14.0), "ABSORBED", HORIZONTAL_ALIGNMENT_CENTER, blk_r.size.x, 10, Color(1.0, 0.65, 0.65))

		# Lamp tag under truss
		var tag_r := Rect2(lp.x - 48.0, lp.y + 46.0, 96.0, 22.0)
		_fg_layer.draw_rect(tag_r, Color(0.08, 0.075, 0.11, 0.92), true)
		_fg_layer.draw_rect(tag_r, Color(0.50, 0.42, 0.24, 0.8), false, 1.2)
		if _font_bold:
			var l_label: String = str(lamp.get("label", "LAMP"))
			_fg_layer.draw_string(_font_bold, Vector2(tag_r.position.x + 2.0, tag_r.position.y + 15.0), l_label, HORIZONTAL_ALIGNMENT_CENTER, tag_r.size.x - 4.0, 11, Color(0.95, 0.92, 0.85))

	# 3. Malfunction Sparks & Rogue Alert Banner
	if _malfunction_timer > 0.0:
		for sp in _sparks:
			if float(sp["life"]) > 0.0:
				var sp_pos: Vector2 = sp["pos"]
				var sp_col: Color = sp["col"]
				sp_col.a = clampf(float(sp["life"]) * 1.4, 0.0, 1.0)
				_fg_layer.draw_circle(sp_pos, 3.2, sp_col)
		var alert_w: float = minf(s.x - 48.0, 440.0)
		var alert_r := Rect2((s.x - alert_w) * 0.5, s.y * 0.50 - 26.0, alert_w, 52.0)
		_fg_layer.draw_rect(alert_r, Color(0.45, 0.06, 0.08, 0.95), true)
		_fg_layer.draw_rect(alert_r, Color(1.0, 0.72, 0.24, 1.0), false, 2.5)
		if _font_bold:
			_fg_layer.draw_string(_font_bold, Vector2(alert_r.position.x + 8.0, alert_r.position.y + 22.0), "⚡ ROGUE SPOTLIGHT MALFUNCTION! ⚡", HORIZONTAL_ALIGNMENT_CENTER, alert_w - 16.0, 14, Color(1.0, 0.88, 0.42))
			_fg_layer.draw_string(_font_bold, Vector2(alert_r.position.x + 8.0, alert_r.position.y + 42.0), _malfunction_msg, HORIZONTAL_ALIGNMENT_CENTER, alert_w - 16.0, 12, Color.WHITE)
