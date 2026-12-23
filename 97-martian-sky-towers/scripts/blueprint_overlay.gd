class_name BlueprintOverlay
extends Node2D

## World-space architectural visualization layer:
## - Live glowing Center-of-Mass crosshair + vertical plumb line
## - Illuminated Base-of-Support bracket & margin gauge
## - Projected leaning shadow guide showing tipping direction
## - Seismic deflection preview indicator from the Advanced Plumb Sensor
## - Held pod drop alignment & live preview CoM crosshair
## - Swaying Martian wind flags on flanking pylons
## - Martian dust rumble particles & colorful architectural flare fireworks

var pad_y: float = 610.0
var pad_left: float = 340.0
var pad_right: float = 940.0

var stability: Dictionary = {}
var preview_stability: Dictionary = {}
var has_preview: bool = false
var preview_drop_x: float = 640.0
var preview_land_y: float = 610.0
var preview_valid: bool = true

var placed_pods: Array = []
var wind_strength: float = 0.0 # -1.0 to 1.0
var seismic_warning_active: bool = false
var seismic_active: bool = false
var seismic_predicted_accel: float = 0.0 # signed g-units
var seismic_current_accel: float = 0.0

var _time: float = 0.0
var _dust_particles: Array[Dictionary] = []
var _flare_rockets: Array[Dictionary] = []
var _flare_sparks: Array[Dictionary] = []
var _floating_texts: Array[Dictionary] = []
var _font_bold: Font


func _ready() -> void:
	_font_bold = GameState.make_font("res://assets/fonts/ChakraPetch-Bold.ttf")


func spawn_dust_burst(origin: Vector2, count: int = 16, spread_x: float = 75.0, intensity: float = 1.0) -> void:
	for i in range(count):
		var vx: float = randf_range(-spread_x, spread_x) * intensity
		var vy: float = randf_range(-95.0, -25.0) * intensity
		_dust_particles.append({
			"pos": origin + Vector2(randf_range(-spread_x * 0.45, spread_x * 0.45), randf_range(-6.0, 4.0)),
			"vel": Vector2(vx, vy),
			"radius": randf_range(4.0, 12.0) * intensity,
			"life": randf_range(0.45, 0.95),
			"max_life": 0.95,
			"color": Color(0.84, 0.42, 0.25, 0.72),
		})


func spawn_fireworks_salvo(tower_top_y: float, accent: Color) -> void:
	var colors: Array[Color] = [
		accent,
		Color(0.24, 0.95, 1.0),
		Color(1.0, 0.82, 0.22),
		Color(1.0, 0.36, 0.45),
		Color(0.38, 1.0, 0.58),
	]
	for i in range(6):
		var launch_x: float = pad_left - 28.0 if (i % 2 == 0) else pad_right + 28.0
		var target_x: float = clampf(launch_x + randf_range(-90.0, 90.0), 160.0, 1120.0)
		var target_y: float = tower_top_y - randf_range(90.0, 230.0)
		_flare_rockets.append({
			"pos": Vector2(launch_x, pad_y - 12.0),
			"target": Vector2(target_x, target_y),
			"delay": float(i) * 0.16,
			"color": colors[i % colors.size()],
			"speed": randf_range(520.0, 680.0),
		})


func spawn_floating_text(world_pos: Vector2, text: String, color: Color) -> void:
	_floating_texts.append({
		"pos": world_pos,
		"text": text,
		"color": color,
		"life": 1.65,
		"max_life": 1.65,
	})


func _process(delta: float) -> void:
	_time += delta

	# Update Martian dust particles
	for i in range(_dust_particles.size() - 1, -1, -1):
		var p: Dictionary = _dust_particles[i]
		p["life"] = float(p["life"]) - delta
		if float(p["life"]) <= 0.0:
			_dust_particles.remove_at(i)
			continue
		var v: Vector2 = p["vel"]
		v.x += wind_strength * 55.0 * delta
		v.y += 140.0 * delta
		p["vel"] = v
		p["pos"] = Vector2(p["pos"]) + v * delta
		p["radius"] = float(p["radius"]) + 7.5 * delta

	# Update celebratory architectural flare rockets
	for i in range(_flare_rockets.size() - 1, -1, -1):
		var r: Dictionary = _flare_rockets[i]
		if float(r["delay"]) > 0.0:
			r["delay"] = float(r["delay"]) - delta
			continue
		var pos: Vector2 = r["pos"]
		var target: Vector2 = r["target"]
		var to_t: Vector2 = target - pos
		var step: float = float(r["speed"]) * delta
		if to_t.length() <= step + 8.0:
			_explode_flare(target, r["color"])
			_flare_rockets.remove_at(i)
		else:
			r["pos"] = pos + to_t.normalized() * step

	# Update flare sparks
	for i in range(_flare_sparks.size() - 1, -1, -1):
		var s: Dictionary = _flare_sparks[i]
		s["life"] = float(s["life"]) - delta
		if float(s["life"]) <= 0.0:
			_flare_sparks.remove_at(i)
			continue
		var v: Vector2 = s["vel"]
		v.y += 220.0 * delta
		v *= 0.975
		s["vel"] = v
		s["pos"] = Vector2(s["pos"]) + v * delta

	# Update floating callout texts
	for i in range(_floating_texts.size() - 1, -1, -1):
		var ft: Dictionary = _floating_texts[i]
		ft["life"] = float(ft["life"]) - delta
		if float(ft["life"]) <= 0.0:
			_floating_texts.remove_at(i)
			continue
		ft["pos"] = Vector2(ft["pos"]) + Vector2(0.0, -34.0 * delta)

	queue_redraw()


func _explode_flare(origin: Vector2, base_color: Color) -> void:
	for i in range(28):
		var ang: float = (TAU * float(i) / 28.0) + randf_range(-0.1, 0.1)
		var spd: float = randf_range(75.0, 225.0)
		_flare_sparks.append({
			"pos": origin,
			"vel": Vector2(cos(ang), sin(ang)) * spd,
			"life": randf_range(0.65, 1.25),
			"max_life": 1.25,
			"color": base_color.lightened(randf_range(0.0, 0.35)),
			"size": randf_range(2.2, 4.4),
		})


func _draw() -> void:
	_draw_wind_flags()
	_draw_elevation_scale()
	_draw_leaning_shadow_guide()
	_draw_drop_guide_and_preview()
	_draw_base_support_and_plumb()
	_draw_particles_and_flares()
	_draw_floating_texts()


func _draw_wind_flags() -> void:
	# Architectural wind masts on left & right of launchpad
	var mast_positions: Array[float] = [pad_left - 44.0, pad_right + 44.0]
	for mx in mast_positions:
		var base := Vector2(mx, pad_y + 4.0)
		var top := Vector2(mx, pad_y - 104.0)
		draw_line(base, top, Color(0.24, 0.31, 0.40, 0.95), 4.0, true)
		draw_line(base + Vector2(-8, 0), base + Vector2(8, 0), Color(0.85, 0.65, 0.22), 3.0, true)
		draw_circle(top, 4.0, Color(0.95, 0.78, 0.25))

		# Animated swaying pennant cloth driven by wind_strength
		var dir: float = 1.0 if wind_strength >= 0.0 else -1.0
		var mag: float = clampf(absf(wind_strength), 0.18, 1.0)
		var flag_len: float = 28.0 + mag * 34.0
		var wave1: float = sin(_time * (5.5 + mag * 7.0)) * (4.0 + mag * 7.0)
		var wave2: float = sin(_time * (5.5 + mag * 7.0) - 1.3) * (6.0 + mag * 9.0)
		var droop: float = (1.0 - mag) * 14.0

		var pts := PackedVector2Array([
			top + Vector2(0.0, 2.0),
			top + Vector2(dir * flag_len * 0.5, 5.0 + droop * 0.4 + wave1),
			top + Vector2(dir * flag_len, 11.0 + droop + wave2),
			top + Vector2(dir * flag_len * 0.5, 19.0 + droop * 0.4 + wave1),
			top + Vector2(0.0, 24.0),
		])
		draw_colored_polygon(pts, Color(0.98, 0.42, 0.14, 0.92))
		# White reflective architectural stripe on flag
		var stripe := PackedVector2Array([
			top + Vector2(dir * flag_len * 0.22, 7.0 + droop * 0.2 + wave1 * 0.4),
			top + Vector2(dir * flag_len * 0.45, 9.0 + droop * 0.35 + wave1 * 0.8),
			top + Vector2(dir * flag_len * 0.45, 16.0 + droop * 0.35 + wave1 * 0.8),
			top + Vector2(dir * flag_len * 0.22, 18.0 + droop * 0.2 + wave1 * 0.4),
		])
		draw_colored_polygon(stripe, Color(0.98, 0.98, 1.0, 0.88))


func _draw_elevation_scale() -> void:
	# Subtle architectural elevation ruler along the far left margin
	var ruler_x: float = pad_left - 96.0
	for m in range(5, 160, 5):
		var y: float = pad_y - float(m) * GameState.PIXELS_PER_METER
		var is_major: bool = (m % 20 == 0)
		var tick_w: float = 20.0 if is_major else 10.0
		var col: Color = Color(0.65, 0.84, 0.96, 0.42 if is_major else 0.22)
		draw_line(Vector2(ruler_x, y), Vector2(ruler_x + tick_w, y), col, 1.5, true)
		if is_major and _font_bold != null:
			draw_string(_font_bold, Vector2(ruler_x - 36.0, y + 4.0), "%dm" % m, HORIZONTAL_ALIGNMENT_RIGHT, 32.0, 12, Color(0.75, 0.90, 1.0, 0.52))


func _draw_leaning_shadow_guide() -> void:
	if placed_pods.is_empty() or stability.is_empty():
		return
	var margin: float = float(stability.get("margin_ratio", 1.0))
	var base_l: float = float(stability.get("base_left", pad_left))
	var base_r: float = float(stability.get("base_right", pad_right))
	var com: Vector2 = stability.get("com", Vector2(640.0, pad_y - 40.0))

	# Determine lean direction and intensity from current CoM bias or predicted seismic shift
	var eff_x: float = float(stability.get("effective_com_x", com.x))
	if seismic_warning_active and not seismic_active:
		var com_h: float = maxf(0.0, pad_y - com.y)
		eff_x = com.x + seismic_predicted_accel * com_h

	var base_center: float = (base_l + base_r) * 0.5
	var base_half: float = maxf(1.0, (base_r - base_l) * 0.5)
	var bias: float = (eff_x - base_center) / base_half # -1 at left edge, +1 at right edge

	if absf(bias) < 0.35 and not seismic_warning_active:
		return

	var lean_dir: float = 1.0 if bias >= 0.0 else -1.0
	var pivot := Vector2(base_r if lean_dir > 0.0 else base_l, pad_y)
	var danger: float = clampf((absf(bias) - 0.30) / 0.70, 0.12, 1.25)
	var tilt_angle: float = lean_dir * (0.08 + danger * 0.26)
	var pulse: float = 0.75 + 0.25 * sin(_time * 6.5)
	var shadow_col: Color = Color(1.0, 0.26, 0.22, (0.10 + danger * 0.16) * pulse) if absf(bias) > 0.75 else Color(1.0, 0.74, 0.20, (0.08 + danger * 0.12) * pulse)
	var outline_col: Color = Color(shadow_col.r, shadow_col.g, shadow_col.b, minf(0.68, shadow_col.a * 2.4))

	# Draw projected leaning silhouette of every placed pod around the threatened pivot corner
	for p in placed_pods:
		if not is_instance_valid(p) or p.collapsing:
			continue
		var pw: float = float(p.pod_def["width"])
		var ph: float = float(p.pod_def["height"])
		var corners: Array[Vector2] = [
			p.position + Vector2(-pw * 0.5, 0.0),
			p.position + Vector2(pw * 0.5, 0.0),
			p.position + Vector2(pw * 0.5, -ph),
			p.position + Vector2(-pw * 0.5, -ph),
		]
		var tilted := PackedVector2Array()
		for c in corners:
			var rel: Vector2 = c - pivot
			tilted.append(pivot + rel.rotated(tilt_angle))
		draw_colored_polygon(tilted, shadow_col)
		tilted.append(tilted[0])
		draw_polyline(tilted, outline_col, 1.5, true)

	# Draw curved tipping arrow at the top of the leaning shadow
	var top_y: float = float(stability.get("tower_top_y", pad_y - 80.0))
	var arc_center := Vector2(pivot.x + lean_dir * 26.0, top_y - 18.0)
	if absf(bias) > 0.65 and _font_bold != null:
		var lbl: String = "TIP RISK ►" if lean_dir > 0.0 else "◄ TIP RISK"
		draw_string(_font_bold, arc_center + Vector2(-42.0, 0.0), lbl, HORIZONTAL_ALIGNMENT_CENTER, 88.0, 14, outline_col)


func _draw_drop_guide_and_preview() -> void:
	if not has_preview:
		return
	var guide_col: Color = Color(0.25, 0.92, 1.0, 0.38) if preview_valid else Color(1.0, 0.28, 0.24, 0.55)
	_draw_dashed_line(Vector2(preview_drop_x, preview_land_y - 260.0), Vector2(preview_drop_x, preview_land_y), guide_col, 2.0, 9.0, 7.0)
	# Landing target tick
	draw_line(Vector2(preview_drop_x - 16.0, preview_land_y), Vector2(preview_drop_x + 16.0, preview_land_y), guide_col.lightened(0.25), 2.5, true)

	# Preview where combined CoM will move if dropped right now
	if not preview_stability.is_empty():
		var pcom: Vector2 = preview_stability.get("com", Vector2.ZERO)
		var p_stable: bool = bool(preview_stability.get("stable", true))
		var p_col: Color = Color(0.32, 0.95, 1.0, 0.72) if p_stable else Color(1.0, 0.25, 0.22, 0.92)
		draw_arc(pcom, 11.0, 0.0, TAU, 24, p_col, 2.0, true)
		_draw_dashed_line(pcom, Vector2(pcom.x, pad_y), Color(p_col.r, p_col.g, p_col.b, 0.35), 1.5, 6.0, 6.0)
		if not p_stable and _font_bold != null:
			draw_string(_font_bold, pcom + Vector2(-58.0, -18.0), "UNSTABLE DROP!", HORIZONTAL_ALIGNMENT_CENTER, 120.0, 13, Color(1.0, 0.32, 0.26, 0.95))


func _draw_base_support_and_plumb() -> void:
	if stability.is_empty():
		return

	var base_l: float = float(stability.get("base_left", pad_left))
	var base_r: float = float(stability.get("base_right", pad_right))
	var com: Vector2 = stability.get("com", Vector2(640.0, pad_y - 40.0))
	var eff_x: float = float(stability.get("effective_com_x", com.x))
	var margin: float = float(stability.get("margin_ratio", 1.0))
	var total_mass: float = float(stability.get("total_mass", 0.0))
	var is_stable: bool = bool(stability.get("stable", true))

	# Choose architectural telemetry color based on stability margin
	var state_col: Color
	if not is_stable or margin <= 0.0:
		state_col = Color(1.0, 0.22, 0.22, 1.0)
	elif margin < 0.22:
		state_col = Color(1.0, 0.32, 0.24, 1.0)
	elif margin < 0.48:
		state_col = Color(1.0, 0.78, 0.18, 1.0)
	else:
		state_col = Color(0.20, 0.95, 0.68, 1.0)

	# 1. Illuminated Base-of-Support Bracket along the launchpad deck
	var bracket_y: float = pad_y + 12.0
	draw_line(Vector2(base_l, bracket_y), Vector2(base_r, bracket_y), Color(0.06, 0.10, 0.15, 0.85), 8.0, true)
	draw_line(Vector2(base_l, bracket_y), Vector2(base_r, bracket_y), state_col, 3.5, true)
	# Vertical edge stoppers (tipping thresholds!)
	draw_line(Vector2(base_l, pad_y - 6.0), Vector2(base_l, bracket_y + 10.0), state_col, 3.0, true)
	draw_line(Vector2(base_r, pad_y - 6.0), Vector2(base_r, bracket_y + 10.0), state_col, 3.0, true)

	if _font_bold != null and total_mass > 0.0:
		var mid_x: float = (base_l + base_r) * 0.5
		draw_string(_font_bold, Vector2(mid_x - 80.0, bracket_y + 22.0), "BASE OF SUPPORT", HORIZONTAL_ALIGNMENT_CENTER, 160.0, 12, Color(0.86, 0.94, 1.0, 0.85))

	if total_mass <= 0.0:
		return

	# 2. Predicted Seismic Plumb Shift (Advanced Plumb Sensor)
	if seismic_warning_active and not seismic_active:
		var com_h: float = maxf(0.0, pad_y - com.y)
		var pred_x: float = com.x + seismic_predicted_accel * com_h
		var warn_col: Color = Color(1.0, 0.52, 0.18, 0.92) if (pred_x >= base_l and pred_x <= base_r) else Color(1.0, 0.20, 0.20, 1.0)
		var pulse: float = 0.7 + 0.3 * sin(_time * 10.0)
		draw_line(Vector2(com.x, bracket_y - 3.0), Vector2(pred_x, bracket_y - 3.0), Color(warn_col.r, warn_col.g, warn_col.b, 0.85 * pulse), 4.0, true)
		var tri := PackedVector2Array([
			Vector2(pred_x, pad_y - 2.0),
			Vector2(pred_x - 7.0, pad_y - 14.0),
			Vector2(pred_x + 7.0, pad_y - 14.0),
		])
		draw_colored_polygon(tri, Color(warn_col.r, warn_col.g, warn_col.b, pulse))

	# 3. Live Vertical Plumb Line from CoM to Base Footprint
	var plumb_bottom := Vector2(eff_x, pad_y)
	# Glow halo behind plumb line
	draw_line(com, plumb_bottom, Color(state_col.r, state_col.g, state_col.b, 0.24), 7.0, true)
	_draw_dashed_line(com, plumb_bottom, state_col, 2.5, 10.0, 6.0)

	# Plumb bob diamond on the launchpad surface
	var bob := PackedVector2Array([
		Vector2(eff_x, pad_y + 9.0),
		Vector2(eff_x - 7.0, pad_y - 2.0),
		Vector2(eff_x, pad_y - 12.0),
		Vector2(eff_x + 7.0, pad_y - 2.0),
	])
	draw_colored_polygon(bob, state_col)
	draw_polyline(PackedVector2Array([bob[0], bob[1], bob[2], bob[3], bob[0]]), Color(0.06, 0.09, 0.14, 0.9), 1.5, true)

	# 4. Live Glowing Center-of-Mass Crosshair
	var pulse_r: float = 17.0 + sin(_time * 5.0) * 2.2
	draw_circle(com, pulse_r + 5.0, Color(state_col.r, state_col.g, state_col.b, 0.16))
	draw_circle(com, 13.0, Color(0.05, 0.09, 0.14, 0.78))
	draw_arc(com, pulse_r, 0.0, TAU, 32, Color(state_col.r, state_col.g, state_col.b, 0.55), 2.0, true)
	draw_arc(com, 11.5, 0.0, TAU, 28, state_col, 2.8, true)
	draw_line(com + Vector2(-22.0, 0.0), com + Vector2(22.0, 0.0), state_col, 2.2, true)
	draw_line(com + Vector2(0.0, -22.0), com + Vector2(0.0, 22.0), state_col, 2.2, true)
	draw_circle(com, 4.0, Color.WHITE)

	if _font_bold != null:
		var tag: String = "CoM  %.1ft" % total_mass
		draw_string(_font_bold, com + Vector2(22.0, -10.0), tag, HORIZONTAL_ALIGNMENT_LEFT, 120.0, 14, Color(0.04, 0.06, 0.10, 0.88))
		draw_string(_font_bold, com + Vector2(21.0, -11.0), tag, HORIZONTAL_ALIGNMENT_LEFT, 120.0, 14, state_col.lightened(0.25))


func _draw_particles_and_flares() -> void:
	for p in _dust_particles:
		var alpha: float = clampf(float(p["life"]) / float(p["max_life"]), 0.0, 1.0)
		var col: Color = p["color"]
		draw_circle(p["pos"], float(p["radius"]), Color(col.r, col.g, col.b, col.a * alpha))

	for r in _flare_rockets:
		if float(r["delay"]) > 0.0:
			continue
		var col: Color = r["color"]
		draw_circle(r["pos"], 4.5, Color.WHITE)
		draw_circle(r["pos"], 9.0, Color(col.r, col.g, col.b, 0.45))

	for s in _flare_sparks:
		var alpha: float = clampf(float(s["life"]) / float(s["max_life"]), 0.0, 1.0)
		var col: Color = s["color"]
		var sz: float = float(s["size"]) * (0.4 + 0.6 * alpha)
		draw_circle(s["pos"], sz, Color(col.r, col.g, col.b, alpha))


func _draw_floating_texts() -> void:
	if _font_bold == null:
		return
	for ft in _floating_texts:
		var alpha: float = clampf(float(ft["life"]) / float(ft["max_life"]), 0.0, 1.0)
		var col: Color = ft["color"]
		var pos: Vector2 = ft["pos"]
		var txt: String = ft["text"]
		draw_string(_font_bold, pos + Vector2(-118.0, 2.0), txt, HORIZONTAL_ALIGNMENT_CENTER, 240.0, 18, Color(0.04, 0.06, 0.10, alpha * 0.9))
		draw_string(_font_bold, pos + Vector2(-120.0, 0.0), txt, HORIZONTAL_ALIGNMENT_CENTER, 240.0, 18, Color(col.r, col.g, col.b, alpha))


func _draw_dashed_line(from: Vector2, to: Vector2, color: Color, width: float, dash_len: float, gap_len: float) -> void:
	var diff: Vector2 = to - from
	var total_len: float = diff.length()
	if total_len <= 0.5:
		return
	var dir: Vector2 = diff / total_len
	var dist: float = 0.0
	while dist < total_len:
		var seg_end: float = minf(dist + dash_len, total_len)
		draw_line(from + dir * dist, from + dir * seg_end, color, width, true)
		dist += dash_len + gap_len
