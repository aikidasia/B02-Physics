extends Node2D

signal length_dragged(new_length: float)
signal string_plucked_direct

@export var nut_x: float = -345.0
@export var max_bridge_x: float = 215.0
@export var min_bridge_x: float = -121.0
@export var peg_x: float = 345.0
@export var string_y: float = 0.0

var string_length: float = 0.70
var tension: float = 100.0
var driving_freq: float = 157.0
var resonance: float = 0.0
var dominant_n: int = 1
var is_driving: bool = false
var pluck_energy: float = 0.0
var stethoscope_on: bool = false
var target_n: int = 1
var lock_aligned: bool = false

var _phase: float = 0.0
var _sparkle_time: float = 0.0
var _dragging_bridge: bool = false
var _peg_angle: float = 0.0
var _hovering_bridge: bool = false
var _acoustic_ripples: Array[Dictionary] = []

@onready var body_sprite: Sprite2D = $BodySprite
@onready var bridge_sprite: Sprite2D = $BridgeSprite
@onready var peg_sprite: Sprite2D = $PegSprite
@onready var wave_overlay: Node2D = $WaveOverlay


func _ready() -> void:
	wave_overlay.draw.connect(func() -> void: draw_wave_overlay(wave_overlay))
	_update_bridge_and_peg(0.0)


func set_state(
	p_length: float,
	p_tension: float,
	p_freq: float,
	p_resonance: float,
	p_dom_n: int,
	p_driving: bool,
	p_stethoscope: bool,
	p_target_n: int,
	p_lock_aligned: bool
) -> void:
	string_length = p_length
	tension = p_tension
	driving_freq = p_freq
	resonance = p_resonance
	dominant_n = p_dom_n
	is_driving = p_driving
	stethoscope_on = p_stethoscope
	target_n = p_target_n
	lock_aligned = p_lock_aligned


func trigger_pluck_impulse() -> void:
	pluck_energy = 1.0
	if stethoscope_on or resonance > 0.5:
		_spawn_ripple()


func _spawn_ripple() -> void:
	var bx: float = _get_bridge_x()
	_acoustic_ripples.append({
		"pos": Vector2((nut_x + bx) * 0.5, string_y),
		"radius": 24.0,
		"alpha": 0.75,
	})


func _get_bridge_x() -> float:
	var t: float = clampf(
		(string_length - GameData.MIN_LENGTH) / (GameData.MAX_LENGTH - GameData.MIN_LENGTH),
		0.0,
		1.0
	)
	return lerpf(min_bridge_x, max_bridge_x, t)


func _bridge_x_to_length(local_x: float) -> float:
	var t: float = clampf((local_x - min_bridge_x) / (max_bridge_x - min_bridge_x), 0.0, 1.0)
	return snappedf(lerpf(GameData.MIN_LENGTH, GameData.MAX_LENGTH, t), 0.01)


func _process(delta: float) -> void:
	_sparkle_time += delta
	var visual_omega: float = lerpf(24.0, 62.0, clampf((driving_freq - 80.0) / 520.0, 0.0, 1.0))
	_phase += delta * visual_omega

	if is_driving:
		pluck_energy = lerpf(pluck_energy, 1.0, minf(1.0, delta * 9.0))
	else:
		pluck_energy = maxf(0.0, pluck_energy - delta * 1.15)

	if (is_driving or pluck_energy > 0.25) and (stethoscope_on or resonance > 0.72):
		if _acoustic_ripples.size() < 4 and fmod(_sparkle_time, 0.42) < delta:
			_spawn_ripple()

	for i in range(_acoustic_ripples.size() - 1, -1, -1):
		var r: Dictionary = _acoustic_ripples[i]
		r["radius"] = float(r["radius"]) + delta * (180.0 if stethoscope_on else 120.0)
		r["alpha"] = float(r["alpha"]) - delta * 0.85
		if float(r["alpha"]) <= 0.0:
			_acoustic_ripples.remove_at(i)

	_update_bridge_and_peg(delta)
	wave_overlay.queue_redraw()


func _update_bridge_and_peg(delta: float) -> void:
	if bridge_sprite != null:
		bridge_sprite.position = Vector2(_get_bridge_x(), string_y)
		var target_scale: float = 0.62 if (_dragging_bridge or _hovering_bridge) else 0.58
		bridge_sprite.scale = bridge_sprite.scale.lerp(Vector2(target_scale, target_scale), minf(1.0, delta * 14.0) if delta > 0.0 else 1.0)
	if peg_sprite != null:
		var target_angle: float = ((tension - GameData.MIN_TENSION) / (GameData.MAX_TENSION - GameData.MIN_TENSION)) * TAU * 1.5
		_peg_angle = lerpf(_peg_angle, target_angle, minf(1.0, delta * 10.0) if delta > 0.0 else 1.0)
		peg_sprite.rotation = _peg_angle


func _unhandled_input(event: InputEvent) -> void:
	if event is InputEventMouseButton:
		var mb: InputEventMouseButton = event
		if mb.button_index == MOUSE_BUTTON_LEFT:
			var local_pos: Vector2 = to_local(get_global_mouse_position())
			var bx: float = _get_bridge_x()
			if mb.pressed:
				if absf(local_pos.x - bx) <= 38.0 and absf(local_pos.y - string_y) <= 86.0:
					_dragging_bridge = true
					get_viewport().set_input_as_handled()
				elif local_pos.x >= nut_x - 10.0 and local_pos.x <= bx + 10.0 and absf(local_pos.y - string_y) <= 46.0:
					string_plucked_direct.emit()
					get_viewport().set_input_as_handled()
			else:
				if _dragging_bridge:
					_dragging_bridge = false
					get_viewport().set_input_as_handled()
	elif event is InputEventMouseMotion:
		var local_pos: Vector2 = to_local(get_global_mouse_position())
		var bx: float = _get_bridge_x()
		_hovering_bridge = absf(local_pos.x - bx) <= 38.0 and absf(local_pos.y - string_y) <= 86.0
		if _dragging_bridge:
			var new_len: float = _bridge_x_to_length(local_pos.x)
			if not is_equal_approx(new_len, string_length):
				string_length = new_len
				length_dragged.emit(new_len)
			get_viewport().set_input_as_handled()
	elif event is InputEventScreenTouch:
		var st: InputEventScreenTouch = event
		var local_pos: Vector2 = to_local(get_canvas_transform().affine_inverse() * st.position)
		var bx: float = _get_bridge_x()
		if st.pressed:
			if absf(local_pos.x - bx) <= 52.0 and absf(local_pos.y - string_y) <= 98.0:
				_dragging_bridge = true
				get_viewport().set_input_as_handled()
			elif local_pos.x >= nut_x - 10.0 and local_pos.x <= bx + 10.0 and absf(local_pos.y - string_y) <= 58.0:
				string_plucked_direct.emit()
				get_viewport().set_input_as_handled()
		else:
			_dragging_bridge = false
	elif event is InputEventScreenDrag and _dragging_bridge:
		var sd: InputEventScreenDrag = event
		var local_pos: Vector2 = to_local(get_canvas_transform().affine_inverse() * sd.position)
		var new_len: float = _bridge_x_to_length(local_pos.x)
		if not is_equal_approx(new_len, string_length):
			string_length = new_len
			length_dragged.emit(new_len)
		get_viewport().set_input_as_handled()


func draw_wave_overlay(canvas: Node2D) -> void:
	var bx: float = _get_bridge_x()
	var span: float = maxf(40.0, bx - nut_x)

	# 1. Subtle brass fret/scale ruler ticks along soundboard under the string
	for i in range(0, 7):
		var frac: float = float(i) / 6.0
		var tx: float = lerpf(min_bridge_x, max_bridge_x, frac)
		canvas.draw_line(
			Vector2(tx, string_y + 52.0),
			Vector2(tx, string_y + 62.0),
			Color(0.86, 0.70, 0.36, 0.45),
			1.5,
			true
		)

	# 2. Acoustic wave ripples (amplified in stethoscope mode)
	for r_dict in _acoustic_ripples:
		var r_pos: Vector2 = r_dict["pos"]
		var rad: float = float(r_dict["radius"])
		var alpha: float = float(r_dict["alpha"]) * (0.65 if stethoscope_on else 0.30)
		var col: Color = Color(0.55, 0.95, 1.0, alpha) if lock_aligned else Color(1.0, 0.85, 0.42, alpha)
		canvas.draw_arc(r_pos, rad, 0.0, TAU, 48, col, 2.5 if stethoscope_on else 1.5, true)

	# 3. Inactive string segment (bridge -> tuning peg)
	canvas.draw_line(
		Vector2(bx, string_y),
		Vector2(peg_x, string_y),
		Color(0.75, 0.60, 0.34, 0.85),
		2.6,
		true
	)

	# 4. Active vibrating string segment (nut -> bridge)
	var samples: int = 84
	var energy: float = clampf(pluck_energy, 0.0, 1.0)
	var res_factor: float = pow(clampf(resonance, 0.0, 1.0), 1.6)
	var amp_max: float = lerpf(3.2, 46.0, res_factor) * energy
	if stethoscope_on:
		amp_max *= 1.12

	var aura_color: Color
	if lock_aligned and energy > 0.15:
		aura_color = Color(0.45, 0.96, 1.0, 1.0)
	elif res_factor > 0.55:
		aura_color = Color(1.0, 0.84, 0.34, 1.0)
	elif energy > 0.15:
		aura_color = Color(0.92, 0.45, 0.28, 1.0)
	else:
		aura_color = Color(0.92, 0.78, 0.48, 1.0)

	# Standing wave translucent envelope (upper + lower loops) when resonant
	if energy > 0.08 and res_factor > 0.25:
		var env_upper := PackedVector2Array()
		var env_lower := PackedVector2Array()
		for i in range(samples + 1):
			var u: float = float(i) / float(samples)
			var x: float = nut_x + u * span
			var env: float = absf(sin(float(dominant_n) * PI * u)) * amp_max
			env_upper.append(Vector2(x, string_y - env))
			env_lower.append(Vector2(x, string_y + env))

		# Glowing envelope fill lines
		var glow_alpha: float = (0.14 + 0.34 * res_factor) * energy
		canvas.draw_polyline(env_upper, Color(aura_color.r, aura_color.g, aura_color.b, glow_alpha * 1.4), 3.0, true)
		canvas.draw_polyline(env_lower, Color(aura_color.r, aura_color.g, aura_color.b, glow_alpha * 1.4), 3.0, true)

		# Soft vertical shimmer ribs inside the standing wave loops
		var rib_count: int = 24
		for r_i in range(1, rib_count):
			var u: float = float(r_i) / float(rib_count)
			var x: float = nut_x + u * span
			var env: float = absf(sin(float(dominant_n) * PI * u)) * amp_max
			if env > 3.0:
				canvas.draw_line(
					Vector2(x, string_y - env),
					Vector2(x, string_y + env),
					Color(aura_color.r, aura_color.g, aura_color.b, glow_alpha * 0.45),
					2.0,
					true
				)

	# Instantaneous oscillating string curve
	var pts := PackedVector2Array()
	var cos_phase: float = cos(_phase)
	for i in range(samples + 1):
		var u: float = float(i) / float(samples)
		var x: float = nut_x + u * span
		var y_off: float = 0.0
		if energy > 0.01:
			var standing: float = sin(float(dominant_n) * PI * u) * cos_phase * amp_max
			# Off-resonance destructive interference jitter buzz
			var buzz_weight: float = (1.0 - res_factor) * energy
			var buzz: float = (
				sin(u * 31.0 + _phase * 1.7) * 2.2 +
				sin(u * 53.0 - _phase * 2.3) * 1.6
			) * sin(PI * u) * buzz_weight
			y_off = standing + buzz
		pts.append(Vector2(x, string_y + y_off))

	# Outer glow bloom (brightens as you near resonance)
	var bloom_alpha: float = (0.12 + 0.52 * res_factor) * energy
	if bloom_alpha > 0.03:
		canvas.draw_polyline(pts, Color(aura_color.r, aura_color.g, aura_color.b, bloom_alpha * 0.45), 14.0, true)
		canvas.draw_polyline(pts, Color(aura_color.r, aura_color.g, aura_color.b, bloom_alpha * 0.85), 7.0, true)

	# Crisp glowing string core
	var core_col: Color = Color(1.0, 0.97, 0.88, 1.0) if (energy > 0.15 and res_factor > 0.5) else Color(0.95, 0.82, 0.52, 0.96)
	canvas.draw_polyline(pts, core_col, 3.0, true)

	# 5. Node & Antinode Markers (instant & bright when Stethoscope is equipped, subtle sparkle at high resonance)
	var show_nodes: bool = stethoscope_on or (energy > 0.25 and res_factor > 0.78)
	if show_nodes:
		var n_display: int = dominant_n if (energy > 0.15 and res_factor > 0.45) else target_n
		var marker_alpha: float = 0.95 if stethoscope_on else clampf((res_factor - 0.72) * 3.5, 0.0, 0.85) * energy

		# Nodes at k / n_display
		for k in range(0, n_display + 1):
			var u: float = float(k) / float(n_display)
			var nx: float = nut_x + u * span
			var node_pos := Vector2(nx, string_y)
			var pulse: float = 1.0 + 0.22 * sin(_sparkle_time * 6.0 + float(k) * 1.3)
			var is_interior: bool = k > 0 and k < n_display
			var node_col: Color = Color(0.45, 0.98, 1.0, marker_alpha) if lock_aligned else Color(1.0, 0.88, 0.42, marker_alpha)

			# Outer halo & brass ring
			canvas.draw_circle(node_pos, (11.0 if is_interior else 8.0) * pulse, Color(node_col.r, node_col.g, node_col.b, marker_alpha * 0.28))
			canvas.draw_arc(node_pos, (8.0 if is_interior else 6.0) * pulse, 0.0, TAU, 24, node_col, 2.2, true)
			canvas.draw_circle(node_pos, 3.2, Color(1.0, 0.98, 0.90, marker_alpha))

			# 4-point sparkle star on nodes
			var star_r: float = (13.0 if is_interior else 9.0) * pulse
			canvas.draw_line(node_pos + Vector2(-star_r, 0), node_pos + Vector2(star_r, 0), Color(1.0, 0.96, 0.78, marker_alpha * 0.85), 1.6, true)
			canvas.draw_line(node_pos + Vector2(0, -star_r), node_pos + Vector2(0, star_r), Color(1.0, 0.96, 0.78, marker_alpha * 0.85), 1.6, true)

			if stethoscope_on and GameData.font_mono != null:
				var lbl: String = "N" if is_interior else "END"
				canvas.draw_string(
					GameData.font_mono,
					node_pos + Vector2(-10.0 if is_interior else -14.0, -18.0),
					lbl,
					HORIZONTAL_ALIGNMENT_CENTER,
					-1,
					12,
					Color(1.0, 0.95, 0.76, marker_alpha)
				)

		# Antinode markers in Stethoscope mode
		if stethoscope_on:
			for k in range(0, n_display):
				var u: float = (float(k) + 0.5) / float(n_display)
				var ax: float = nut_x + u * span
				var antinode_y: float = maxf(24.0, amp_max + 8.0)
				var anti_col := Color(1.0, 0.72, 0.30, 0.85)
				canvas.draw_line(Vector2(ax, string_y - antinode_y), Vector2(ax, string_y - antinode_y + 7.0), anti_col, 2.0, true)
				canvas.draw_line(Vector2(ax, string_y + antinode_y), Vector2(ax, string_y + antinode_y - 7.0), anti_col, 2.0, true)
				if GameData.font_mono != null:
					canvas.draw_string(
						GameData.font_mono,
						Vector2(ax - 6.0, string_y + antinode_y + 16.0),
						"A",
						HORIZONTAL_ALIGNMENT_CENTER,
						-1,
						12,
						anti_col
					)

	# 6. Fixed brass nut highlight
	canvas.draw_circle(Vector2(nut_x, string_y), 5.0, Color(0.95, 0.78, 0.40, 0.95))
	canvas.draw_circle(Vector2(peg_x, string_y), 5.0, Color(0.95, 0.78, 0.40, 0.95))
