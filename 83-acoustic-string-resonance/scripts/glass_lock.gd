extends Node2D

signal crack_stage_reached(stage: int)
signal shattered

var fracture_progress: float = 0.0
var cool_ratio: float = 1.0  # 1.0 = warm & resonant, 0.0 = frozen & hardened
var is_shattered: bool = false
var is_hardened: bool = false
var stethoscope_on: bool = false

var _crack_stage: int = 0
var _base_pos: Vector2 = Vector2.ZERO
var _shake_time: float = 0.0
var _flash_alpha: float = 0.0
var _shockwave_radius: float = 0.0
var _shockwave_alpha: float = 0.0
var _shards: Array[Dictionary] = []
var _shard_tex: Texture2D

@onready var lock_sprite: Sprite2D = $LockSprite
@onready var fx_overlay: Node2D = $FxOverlay


func _ready() -> void:
	_base_pos = position
	_shard_tex = load("res://assets/sprites/glass_shard.png")
	fx_overlay.draw.connect(func() -> void: draw_fx_overlay(fx_overlay))
	reset_lock()


func reset_lock() -> void:
	fracture_progress = 0.0
	cool_ratio = 1.0
	is_shattered = false
	is_hardened = false
	_crack_stage = 0
	_flash_alpha = 0.0
	_shockwave_alpha = 0.0
	_shockwave_radius = 0.0
	_shards.clear()
	position = _base_pos
	if lock_sprite != null:
		lock_sprite.frame = 0
		lock_sprite.modulate = Color(1.0, 1.0, 1.0, 1.0)
	if fx_overlay != null:
		fx_overlay.queue_redraw()


func update_lock(p_fracture: float, p_cool_ratio: float, p_stethoscope: bool, delta: float) -> void:
	fracture_progress = clampf(p_fracture, 0.0, 1.0)
	cool_ratio = clampf(p_cool_ratio, 0.0, 1.0)
	stethoscope_on = p_stethoscope
	_shake_time += delta

	if not is_shattered:
		# Visual tint shifts from warm sunlit amber to frosted icy blue as it cools
		var warm_tint := Color(1.0, 0.98, 0.92, 1.0)
		var cold_tint := Color(0.60, 0.80, 0.98, 1.0)
		var res_glow := Color(1.18, 1.15, 0.96, 1.0)
		var base_tint: Color = cold_tint.lerp(warm_tint, cool_ratio)
		if lock_sprite != null:
			lock_sprite.modulate = base_tint.lerp(res_glow, fracture_progress * 0.8)

		# Switch to cracked frame at 35% fracture
		if fracture_progress >= 0.35 and _crack_stage < 1:
			_crack_stage = 1
			if lock_sprite != null:
				lock_sprite.frame = 1
			_flash_alpha = 0.7
			crack_stage_reached.emit(1)
		elif fracture_progress >= 0.72 and _crack_stage < 2:
			_crack_stage = 2
			_flash_alpha = 0.85
			crack_stage_reached.emit(2)

		# High-frequency resonant vibration micro-shake
		if fracture_progress > 0.05 and not is_hardened:
			var mag: float = lerpf(1.0, 7.5, fracture_progress)
			position = _base_pos + Vector2(
				sin(_shake_time * 95.0) * mag,
				cos(_shake_time * 117.0) * mag * 0.7
			)
		else:
			position = _base_pos

	_flash_alpha = maxf(0.0, _flash_alpha - delta * 2.4)
	if _shockwave_alpha > 0.0:
		_shockwave_radius += delta * 420.0
		_shockwave_alpha = maxf(0.0, _shockwave_alpha - delta * 1.4)

	# Update shattered glass shards
	for i in range(_shards.size() - 1, -1, -1):
		var s: Dictionary = _shards[i]
		var vel: Vector2 = s["vel"]
		s["pos"] = Vector2(s["pos"]) + vel * delta
		s["vel"] = vel * pow(0.32, delta)  # Gentle air drag
		s["rot"] = float(s["rot"]) + float(s["rot_speed"]) * delta
		s["life"] = float(s["life"]) - delta
		if float(s["life"]) <= 0.0:
			_shards.remove_at(i)

	if fx_overlay != null:
		fx_overlay.queue_redraw()


func trigger_shatter() -> void:
	if is_shattered:
		return
	is_shattered = true
	position = _base_pos
	if lock_sprite != null:
		lock_sprite.frame = 2
		lock_sprite.modulate = Color(1.0, 0.96, 0.86, 1.0)
	_flash_alpha = 1.0
	_shockwave_radius = 24.0
	_shockwave_alpha = 0.95

	# Spawn 36 crystalline glass shards bursting radially outward
	var rng := RandomNumberGenerator.new()
	rng.randomize()
	for i in range(36):
		var angle: float = (float(i) / 36.0) * TAU + rng.randf_range(-0.14, 0.14)
		var speed: float = rng.randf_range(160.0, 520.0)
		var sc: float = rng.randf_range(0.07, 0.18)
		_shards.append({
			"pos": Vector2(cos(angle), sin(angle)) * rng.randf_range(4.0, 26.0),
			"vel": Vector2(cos(angle), sin(angle)) * speed,
			"rot": rng.randf_range(0.0, TAU),
			"rot_speed": rng.randf_range(-9.0, 9.0),
			"scale": sc,
			"life": rng.randf_range(0.95, 1.65),
			"max_life": 1.65,
			"tint": Color(1.0, rng.randf_range(0.88, 1.0), rng.randf_range(0.75, 1.0), 1.0),
		})
	shattered.emit()


func mark_hardened() -> void:
	is_hardened = true
	position = _base_pos
	if lock_sprite != null:
		lock_sprite.modulate = Color(0.50, 0.72, 0.95, 1.0)


func draw_fx_overlay(canvas: Node2D) -> void:
	# Circular resonance ring around the glass lock showing fracture progress
	if not is_shattered:
		var ring_r: float = 68.0
		canvas.draw_arc(Vector2.ZERO, ring_r, 0.0, TAU, 48, Color(0.18, 0.12, 0.07, 0.55), 5.0, true)
		if fracture_progress > 0.01:
			var arc_col: Color = Color(0.42, 0.96, 1.0, 0.95) if fracture_progress > 0.6 else Color(1.0, 0.84, 0.32, 0.95)
			canvas.draw_arc(
				Vector2.ZERO,
				ring_r,
				-PI * 0.5,
				-PI * 0.5 + TAU * fracture_progress,
				48,
				arc_col,
				5.5,
				true
			)
		# Stethoscope acoustic aura ring
		if stethoscope_on:
			var pulse_r: float = ring_r + 10.0 + 4.0 * sin(_shake_time * 5.0)
			canvas.draw_arc(Vector2.ZERO, pulse_r, 0.0, TAU, 48, Color(0.65, 0.95, 1.0, 0.45), 2.0, true)

	# Radiant fracture flash
	if _flash_alpha > 0.01:
		canvas.draw_circle(Vector2.ZERO, 60.0, Color(1.0, 0.96, 0.80, _flash_alpha * 0.55))

	# Expanding shatter shockwave ring
	if _shockwave_alpha > 0.01:
		canvas.draw_arc(Vector2.ZERO, _shockwave_radius, 0.0, TAU, 56, Color(1.0, 0.92, 0.65, _shockwave_alpha), 4.0, true)
		canvas.draw_arc(Vector2.ZERO, _shockwave_radius * 0.72, 0.0, TAU, 48, Color(0.65, 0.96, 1.0, _shockwave_alpha * 0.7), 2.5, true)

	# Shattered glass shard sprites
	if _shard_tex != null and _shards.size() > 0:
		var tex_size: Vector2 = _shard_tex.get_size()
		for s in _shards:
			var pos: Vector2 = s["pos"]
			var rot: float = float(s["rot"])
			var sc: float = float(s["scale"])
			var life_ratio: float = clampf(float(s["life"]) / float(s["max_life"]), 0.0, 1.0)
			var col: Color = s["tint"]
			col.a = minf(1.0, life_ratio * 1.8)
			canvas.draw_set_transform(pos, rot, Vector2(sc, sc))
			canvas.draw_texture(_shard_tex, -tex_size * 0.5, col)
		canvas.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
