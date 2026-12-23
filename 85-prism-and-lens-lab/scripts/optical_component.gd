extends Node2D

signal component_clicked(comp: Node2D)

@export var comp_type: String = "convex_lens"
@export var refractive_index: float = 1.52
@export var focal_length: float = 220.0
@export var filter_color: String = "red"
@export var beam_mode: String = "parallel"
@export var beam_color: String = "white"
@export var beam_width: float = 84.0
@export var beam_spread_deg: float = 10.0
@export var ray_count: int = 5
@export var target_color: String = "any"
@export var require_sharp_focus: bool = false
@export var focus_tolerance: float = 22.0
@export var min_hits: int = 3
@export var is_locked: bool = false
@export var display_label: String = ""
@export var custom_scale_y: float = 1.0

var is_selected: bool = false
var is_hovered: bool = false
var is_satisfied: bool = false
var current_hits: int = 0
var current_spread: float = 999.0
var focus_ratio: float = 0.0
var hit_points_local: Array[Vector2] = []

var _sprite: Sprite2D
var _badge_font: Font

const SPRITE_PATHS := {
	"emitter": "res://assets/sprites/light_emitter.png",
	"eye_retina": "res://assets/sprites/eye_retina.png",
	"sensor": "res://assets/sprites/sensor_target.png",
	"convex_lens": "res://assets/sprites/convex_lens.png",
	"concave_lens": "res://assets/sprites/concave_lens.png",
	"glass_block": "res://assets/sprites/glass_block.png",
	"prism": "res://assets/sprites/prism.png",
	"color_filter": "res://assets/sprites/color_filter.png",
	"fiber_pipe": "res://assets/sprites/fiber_pipe.png",
	"baffle": "res://assets/sprites/obstacle_wall.png",
}

func _ready() -> void:
	_badge_font = LabUITheme.make_body_font()
	_sprite = get_node_or_null("Sprite2D")
	if _sprite == null:
		_sprite = Sprite2D.new()
		_sprite.name = "Sprite2D"
		add_child(_sprite)
	_apply_visuals()

func setup_from_dict(cfg: Dictionary, locked: bool = false) -> void:
	comp_type = str(cfg.get("type", "convex_lens"))
	refractive_index = float(cfg.get("n", 1.52))
	focal_length = float(cfg.get("focal_length", 220.0 if comp_type == "convex_lens" else -220.0))
	filter_color = str(cfg.get("filter_color", "red"))
	beam_mode = str(cfg.get("beam_mode", "parallel"))
	beam_color = str(cfg.get("beam_color", "white"))
	beam_width = float(cfg.get("beam_width", 84.0))
	beam_spread_deg = float(cfg.get("beam_spread_deg", 10.0))
	ray_count = int(cfg.get("ray_count", 5))
	target_color = str(cfg.get("target_color", "any"))
	require_sharp_focus = bool(cfg.get("require_sharp_focus", false))
	focus_tolerance = float(cfg.get("focus_tolerance", 22.0))
	min_hits = int(cfg.get("min_hits", 3))
	display_label = str(cfg.get("label", ""))
	custom_scale_y = float(cfg.get("scale_y", 1.0))
	is_locked = locked
	if cfg.has("pos"):
		position = cfg["pos"]
	if cfg.has("rot_deg"):
		rotation = deg_to_rad(float(cfg["rot_deg"]))
	if is_inside_tree():
		_apply_visuals()

func _apply_visuals() -> void:
	if _sprite == null:
		return
	var path: String = SPRITE_PATHS.get(comp_type, "")
	if path != "" and ResourceLoader.exists(path):
		var tex: Texture2D = load(path)
		_sprite.texture = tex
		var ts := tex.get_size()
		var target_size := _get_target_visual_size()
		var sx := target_size.x / maxf(1.0, ts.x)
		var sy := target_size.y / maxf(1.0, ts.y)
		_sprite.scale = Vector2(sx, sy)
	_sprite.modulate = _get_tint_color()
	queue_redraw()

func _get_target_visual_size() -> Vector2:
	match comp_type:
		"emitter":      return Vector2(154, 102)
		"eye_retina":   return Vector2(158, 190)
		"sensor":       return Vector2(118, 178)
		"convex_lens":  return Vector2(54, 210)
		"concave_lens": return Vector2(68, 210)
		"glass_block":  return Vector2(112, 216)
		"prism":        return Vector2(184, 160)
		"color_filter": return Vector2(22, 196)
		"fiber_pipe":   return Vector2(310, 192)
		"baffle":       return Vector2(78, 200.0 * custom_scale_y)
		_:              return Vector2(100, 100)

func _get_tint_color() -> Color:
	if comp_type == "color_filter":
		match filter_color:
			"red":   return Color(1.0, 0.35, 0.32, 0.95)
			"green": return Color(0.35, 1.0, 0.50, 0.95)
			"blue":  return Color(0.32, 0.65, 1.0, 0.95)
	elif comp_type == "sensor":
		match target_color:
			"red":    return Color(1.0, 0.58, 0.55, 1.0)
			"green":  return Color(0.62, 1.0, 0.72, 1.0)
			"blue":   return Color(0.58, 0.80, 1.0, 1.0)
			"violet": return Color(0.84, 0.64, 1.0, 1.0)
	elif comp_type == "glass_block" or comp_type == "prism":
		if refractive_index >= 2.2:
			return Color(1.0, 1.0, 1.0, 0.94)
		elif refractive_index >= 1.60:
			return Color(0.86, 0.95, 1.0, 0.92)
		else:
			return Color(0.92, 0.98, 1.0, 0.90)
	return Color(1.0, 1.0, 1.0, 1.0)

func cycle_material() -> void:
	if comp_type != "glass_block" and comp_type != "prism" and comp_type != "fiber_pipe":
		return
	var presets := GameState.MATERIAL_PRESETS
	var next_idx := 0
	for i in range(presets.size()):
		if absf(float(presets[i]["n"]) - refractive_index) < 0.05:
			next_idx = (i + 1) % presets.size()
			break
	refractive_index = float(presets[next_idx]["n"])
	_apply_visuals()

func cycle_beam_mode() -> void:
	if comp_type != "emitter":
		return
	match beam_mode:
		"parallel":
			beam_mode = "diverging"
			beam_spread_deg = 12.0
		"diverging":
			beam_mode = "laser"
			beam_width = 18.0
		_:
			beam_mode = "parallel"
			beam_width = 84.0
	queue_redraw()

func get_hit_radius() -> float:
	match comp_type:
		"fiber_pipe":  return 130.0
		"prism":       return 86.0
		"glass_block": return 90.0
		"convex_lens", "concave_lens": return 85.0
		"color_filter": return 75.0
		"emitter":     return 75.0
		"baffle":      return 75.0
		_:             return 78.0

func contains_world_point(world_pt: Vector2) -> bool:
	var lp := to_local(world_pt)
	var sz := _get_target_visual_size()
	var half := sz * 0.5 + Vector2(16, 16)
	return absf(lp.x) <= half.x and absf(lp.y) <= half.y

func get_rotation_handle_world_pos() -> Vector2:
	var sz := _get_target_visual_size()
	var local_handle := Vector2(0.0, -(sz.y * 0.5 + 30.0))
	return to_global(local_handle)

func is_point_on_rotation_handle(world_pt: Vector2) -> bool:
	if not is_selected or is_locked:
		return false
	var r := 28.0 if LabUITheme.is_touch() else 18.0
	return world_pt.distance_to(get_rotation_handle_world_pos()) <= r

func get_optical_geometry() -> Dictionary:
	var xform := global_transform
	var right_dir := Vector2.RIGHT.rotated(global_rotation)
	var up_dir := Vector2.UP.rotated(global_rotation)

	match comp_type:
		"emitter":
			var rays: Array[Dictionary] = []
			var tip_local := Vector2(72.0, -14.0)
			if beam_mode == "parallel" or beam_mode == "laser":
				var cnt := maxi(1, ray_count)
				var w := beam_width if beam_mode == "parallel" else minf(beam_width, 22.0)
				for i in range(cnt):
					var frac := 0.0 if cnt == 1 else (float(i) / float(cnt - 1) - 0.5)
					var p_local := tip_local + Vector2(0.0, frac * w)
					rays.append({
						"origin": xform * p_local,
						"dir": right_dir,
						"wl": beam_color,
					})
			else: # diverging
				var cnt := maxi(3, ray_count)
				var half_rad := deg_to_rad(beam_spread_deg * 0.5)
				for i in range(cnt):
					var frac := (float(i) / float(cnt - 1) - 0.5) * 2.0
					var ang := frac * half_rad
					rays.append({
						"origin": xform * (tip_local + Vector2(0.0, frac * 6.0)),
						"dir": right_dir.rotated(ang),
						"wl": beam_color,
					})
			return {"type": "emitter", "rays": rays}

		"convex_lens", "concave_lens":
			var half_h := 98.0
			var f_val := absf(focal_length) if comp_type == "convex_lens" else -absf(focal_length)
			# Scale focal power slightly by refractive index relative to crown glass (1.52)
			var n_factor := maxf(0.35, (refractive_index - 1.0) / 0.52)
			return {
				"type": comp_type,
				"center": global_position,
				"axis": right_dir,
				"up_dir": up_dir,
				"p0": xform * Vector2(0.0, -half_h),
				"p1": xform * Vector2(0.0, half_h),
				"focal_length": f_val / n_factor,
			}

		"color_filter":
			var half_h := 90.0
			return {
				"type": "color_filter",
				"center": global_position,
				"p0": xform * Vector2(0.0, -half_h),
				"p1": xform * Vector2(0.0, half_h),
				"filter_color": filter_color,
			}

		"glass_block":
			var hw := 52.0
			var hh := 102.0
			var poly := PackedVector2Array([
				xform * Vector2(-hw, -hh),
				xform * Vector2(hw, -hh),
				xform * Vector2(hw, hh),
				xform * Vector2(-hw, hh),
			])
			return {
				"type": "glass_block",
				"poly": poly,
				"n": refractive_index,
			}

		"prism":
			# Dispersive triangular optical prism (~50 deg apex for clean full-spectrum exit)
			var poly := PackedVector2Array([
				xform * Vector2(0.0, -76.0),
				xform * Vector2(72.0, 74.0),
				xform * Vector2(-72.0, 74.0),
			])
			return {
				"type": "prism",
				"poly": poly,
				"n": refractive_index,
			}

		"fiber_pipe":
			# Smooth S-bend glass waveguide matching fiber_pipe.png (310x192)
			var pts_top: Array[Vector2] = []
			var pts_bot: Array[Vector2] = []
			var steps := 10
			var half_len := 142.0
			var amp_y := 38.0
			var half_thick := 32.0
			for i in range(steps + 1):
				var t := float(i) / float(steps)
				var cx := lerpf(-half_len, half_len, t)
				var cy := amp_y * cos(PI * t)
				# Tangent slope dy/dx = -amp_y * PI * sin(PI * t) / (2 * half_len)
				var dydx := (-amp_y * PI * sin(PI * t)) / (2.0 * half_len)
				var nrm := Vector2(-dydx, -1.0).normalized()
				pts_top.append(xform * (Vector2(cx, cy) + nrm * half_thick))
				pts_bot.append(xform * (Vector2(cx, cy) - nrm * half_thick))
			var poly := PackedVector2Array()
			for p in pts_top:
				poly.append(p)
			for i in range(pts_bot.size() - 1, -1, -1):
				poly.append(pts_bot[i])
			return {
				"type": "fiber_pipe",
				"poly": poly,
				"n": refractive_index,
			}

		"baffle":
			var hw := 22.0
			var hh := 96.0 * custom_scale_y
			var poly := PackedVector2Array([
				xform * Vector2(-hw, -hh),
				xform * Vector2(hw, -hh),
				xform * Vector2(hw, hh),
				xform * Vector2(-hw, hh),
			])
			return {
				"type": "baffle",
				"poly": poly,
			}

		"eye_retina":
			var cornea_c := xform * Vector2(-56.0, -14.0)
			var retina_c := xform * Vector2(40.0, -14.0)
			return {
				"type": "eye_retina",
				"center": global_position,
				"axis": right_dir,
				"up_dir": up_dir,
				"cornea_center": cornea_c,
				"cornea_p0": xform * Vector2(-56.0, -70.0),
				"cornea_p1": xform * Vector2(-56.0, 42.0),
				"cornea_focal": 150.0,
				"retina_center": retina_c,
				"retina_p0": xform * Vector2(40.0, -68.0),
				"retina_p1": xform * Vector2(40.0, 40.0),
			}

		"sensor":
			var hw := 42.0
			var hh := 64.0
			var poly := PackedVector2Array([
				xform * Vector2(-46.0, -hh),
				xform * Vector2(hw, -hh),
				xform * Vector2(hw, hh),
				xform * Vector2(-46.0, hh),
			])
			return {
				"type": "sensor",
				"center": global_position,
				"up_dir": up_dir,
				"poly": poly,
				"target_color": target_color,
			}

	return {"type": comp_type}

func evaluate_target_hits(hits: Array) -> void:
	current_hits = hits.size()
	hit_points_local.clear()
	if current_hits == 0:
		is_satisfied = false
		current_spread = 999.0
		focus_ratio = 0.0
		queue_redraw()
		return

	var min_y: float = INF
	var max_y: float = -INF
	for h in hits:
		var ly: float = float(h["local_y"])
		min_y = minf(min_y, ly)
		max_y = maxf(max_y, ly)
		hit_points_local.append(to_local(h["pos"]))

	current_spread = max_y - min_y if current_hits >= 2 else 0.0

	if require_sharp_focus:
		var hit_ok := current_hits >= min_hits
		var focus_ok := current_spread <= focus_tolerance
		is_satisfied = hit_ok and focus_ok
		var hit_score := clampf(float(current_hits) / float(maxi(1, min_hits)), 0.0, 1.0)
		var sharp_score := clampf(1.0 - maxf(0.0, current_spread - focus_tolerance) / 70.0, 0.0, 1.0)
		focus_ratio = hit_score * (0.35 + 0.65 * sharp_score)
	else:
		is_satisfied = current_hits >= min_hits
		focus_ratio = clampf(float(current_hits) / float(maxi(1, min_hits)), 0.0, 1.0)

	queue_redraw()

func _draw() -> void:
	var sz := _get_target_visual_size()

	# Target sensor/eye visual feedback (retinal focus spot & status ring)
	if comp_type == "eye_retina":
		# Subtle focal highlight on retina
		if current_hits > 0:
			var glow_col := Color(0.38, 1.0, 0.65, 0.85) if is_satisfied else Color(1.0, 0.65, 0.25, 0.65)
			var blur_r := clampf(current_spread * 0.5 + 8.0, 10.0, 42.0)
			var avg_p := Vector2.ZERO
			for p in hit_points_local:
				avg_p += p
			avg_p /= float(hit_points_local.size())
			draw_circle(avg_p, blur_r, Color(glow_col.r, glow_col.g, glow_col.b, 0.28))
			draw_circle(avg_p, minf(blur_r * 0.45, 10.0), glow_col)
		var status_txt := "SHARP FOCUS!" if is_satisfied else ("BLURRY (%.0fpx)" % current_spread if current_hits > 0 else "NO SIGNAL")
		var status_col := LabUITheme.COL_SUCCESS if is_satisfied else Color(1.0, 0.72, 0.35, 1.0)
		_draw_label_centered(status_txt, Vector2(0, sz.y * 0.5 + 20), status_col, 13)

	elif comp_type == "sensor":
		var ring_col := LabUITheme.COL_SUCCESS if is_satisfied else OpticsEngine.color_for_wavelength(target_color)
		if is_satisfied:
			draw_arc(Vector2(-32, -8), 32.0, 0.0, TAU, 24, Color(ring_col.r, ring_col.g, ring_col.b, 0.85), 3.0)
			draw_circle(Vector2(-32, -8), 16.0, Color(ring_col.r, ring_col.g, ring_col.b, 0.35))
		var lbl := ""
		if target_color != "any":
			lbl = "%s SENSOR" % target_color.to_upper()
		else:
			lbl = "FOCUSED!" if is_satisfied else ("SENSOR" if not require_sharp_focus else ("SHARP!" if is_satisfied else "FOCUS HERE"))
		var txt_col := LabUITheme.COL_SUCCESS if is_satisfied else OpticsEngine.color_for_wavelength(target_color)
		_draw_label_centered(lbl, Vector2(0, sz.y * 0.5 + 18), txt_col, 13)

	# Refractive index / focal length micro-badge on optical components
	if comp_type == "glass_block" or comp_type == "prism" or comp_type == "fiber_pipe":
		var n_txt := "n = %.2f" % refractive_index
		_draw_label_centered(n_txt, Vector2(0, sz.y * 0.5 + 16), Color(0.75, 0.92, 1.0, 0.92), 12)
	elif comp_type == "convex_lens" or comp_type == "concave_lens":
		var sign_s := "+" if comp_type == "convex_lens" else "-"
		var f_txt := "f = %s%.0f" % [sign_s, absf(focal_length)]
		_draw_label_centered(f_txt, Vector2(0, sz.y * 0.5 + 16), Color(0.75, 0.92, 1.0, 0.92), 12)
	elif comp_type == "color_filter":
		_draw_label_centered(filter_color.capitalize(), Vector2(0, sz.y * 0.5 + 16), OpticsEngine.color_for_wavelength(filter_color), 12)

	# Selection ring & draggable rotation handle
	if is_selected and not is_locked:
		var r_box := Rect2(-sz * 0.5 - Vector2(8, 8), sz + Vector2(16, 16))
		draw_rect(r_box, Color(0.96, 0.81, 0.48, 0.85), false, 2.0)
		var top_mid := Vector2(0, -sz.y * 0.5 - 8)
		var handle_pos := Vector2(0, -sz.y * 0.5 - 30)
		draw_line(top_mid, handle_pos, LabUITheme.COL_BRASS_BRIGHT, 2.2)
		draw_circle(handle_pos, 11.0, Color(0.12, 0.18, 0.26, 0.95))
		draw_arc(handle_pos, 11.0, 0.0, TAU, 20, LabUITheme.COL_BRASS_BRIGHT, 2.5)
		draw_circle(handle_pos, 4.0, LabUITheme.COL_CYAN_GLOW)
	elif is_hovered and not is_locked:
		var r_box := Rect2(-sz * 0.5 - Vector2(5, 5), sz + Vector2(10, 10))
		draw_rect(r_box, Color(0.45, 0.88, 1.0, 0.45), false, 1.5)

func _draw_label_centered(txt: String, pos: Vector2, col: Color, fsize: int) -> void:
	if _badge_font == null or txt == "":
		return
	# Draw upright even if component is rotated by counter-rotating the canvas transform
	draw_set_transform(pos, -rotation, Vector2.ONE)
	var str_sz := _badge_font.get_string_size(txt, HORIZONTAL_ALIGNMENT_CENTER, -1, fsize)
	var bg_rect := Rect2(-str_sz.x * 0.5 - 6, -str_sz.y * 0.78 - 2, str_sz.x + 12, str_sz.y + 5)
	draw_rect(bg_rect, Color(0.05, 0.08, 0.13, 0.78), true)
	draw_string(_badge_font, Vector2(-str_sz.x * 0.5, 0), txt, HORIZONTAL_ALIGNMENT_LEFT, -1, fsize, col)
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
