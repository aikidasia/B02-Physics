class_name Electrician
extends Node2D
## Friendly town electrician carrying a spool of copper wire and a warm lantern.

@export var move_speed: float = 210.0

var grid_origin: Vector2 = Vector2(640.0, 155.0)
var grid_size: Vector2i = Vector2i(9, 9)
var walk_target: Vector2 = Vector2.ZERO
var has_walk_target: bool = false
var is_moving: bool = false

var _anim_sprite: AnimatedSprite2D
var _anim_meta: Dictionary = {}
var _current_anim: String = "idle"
var _lantern_glow: Sprite2D
var _sparks: CPUParticles2D
var _on_screen_height: float = 78.0


func _ready() -> void:
	_setup_visuals()


func _setup_visuals() -> void:
	_lantern_glow = Sprite2D.new()
	var img := Image.create(128, 128, false, Image.FORMAT_RGBA8)
	var c := Vector2(63.5, 63.5)
	for y in range(128):
		for x in range(128):
			var d := c.distance_to(Vector2(x, y)) / 63.5
			var a := clampf(1.0 - d, 0.0, 1.0)
			img.set_pixel(x, y, Color(1.0, 0.84, 0.42, a * a * 0.55))
	_lantern_glow.texture = ImageTexture.create_from_image(img)
	_lantern_glow.position = Vector2(0.0, -26.0)
	_lantern_glow.scale = Vector2(1.4, 1.1)
	_lantern_glow.z_index = -1
	add_child(_lantern_glow)

	_anim_sprite = AnimatedSprite2D.new()
	_anim_sprite.centered = false
	var sf := SpriteFrames.new()
	if sf.has_animation("default"):
		sf.remove_animation("default")
	_anim_meta["idle"] = SpriteAnimLoader.load_animation_into_frames(
		sf, "idle", "electrician_idle", "res://assets/electrician_idle.png", 8.0, true
	)
	_anim_meta["walk"] = SpriteAnimLoader.load_animation_into_frames(
		sf, "walk", "electrician_walk", "res://assets/electrician_idle.png", 10.0, true
	)
	_anim_sprite.sprite_frames = sf
	add_child(_anim_sprite)
	_play_anim("idle", 1.0)

	_sparks = CPUParticles2D.new()
	_sparks.emitting = false
	_sparks.one_shot = false
	_sparks.amount = 28
	_sparks.lifetime = 0.85
	_sparks.position = Vector2(4.0, -34.0)
	_sparks.direction = Vector2(0.0, -1.0)
	_sparks.spread = 160.0
	_sparks.gravity = Vector2(0.0, 120.0)
	_sparks.initial_velocity_min = 45.0
	_sparks.initial_velocity_max = 115.0
	_sparks.scale_amount_min = 2.5
	_sparks.scale_amount_max = 5.5
	_sparks.color = Color(1.0, 0.88, 0.35, 1.0)
	add_child(_sparks)


func _play_anim(anim_name: String, speed_scale: float = 1.0) -> void:
	if _anim_sprite == null:
		return
	var meta: Dictionary = _anim_meta.get(anim_name, {})
	var orig: Vector2 = meta.get("origin", Vector2(0.5, 0.96))
	var fsz: Vector2 = meta.get("frame_size", Vector2(64.0, 64.0))
	_anim_sprite.offset = Vector2(-orig.x * fsz.x, -orig.y * fsz.y)
	_anim_sprite.scale = Vector2.ONE
	_anim_sprite.speed_scale = speed_scale
	if _current_anim != anim_name or not _anim_sprite.is_playing():
		_current_anim = anim_name
		_anim_sprite.play(anim_name)


func set_walk_target(world_pos: Vector2) -> void:
	walk_target = world_pos
	has_walk_target = true


func snap_to_cell(cell: Vector2i) -> void:
	position = IsoMath.grid_to_world(Vector2(cell), grid_origin)
	has_walk_target = false


func get_grid_cell() -> Vector2i:
	return IsoMath.world_to_grid(position, grid_origin)


func celebrate_sparks(active: bool) -> void:
	if _sparks != null:
		_sparks.emitting = active


func _process(delta: float) -> void:
	var input_vec := Vector2.ZERO
	if Input.is_action_pressed("move_right"):
		input_vec.x += 1.0
	if Input.is_action_pressed("move_left"):
		input_vec.x -= 1.0
	if Input.is_action_pressed("move_down"):
		input_vec.y += 1.0
	if Input.is_action_pressed("move_up"):
		input_vec.y -= 1.0

	var vel := Vector2.ZERO
	if input_vec.length_squared() > 0.01:
		has_walk_target = false
		vel = input_vec.normalized() * move_speed
	elif has_walk_target:
		var diff := walk_target - position
		var dist := diff.length()
		if dist <= 6.0:
			position = walk_target
			has_walk_target = false
		else:
			vel = diff.normalized() * minf(move_speed, dist / maxf(delta, 0.001))

	if vel.length_squared() > 1.0:
		var next_pos := position + vel * delta
		var gf := IsoMath.world_to_grid_float(next_pos, grid_origin)
		gf.x = clampf(gf.x, -0.35, float(grid_size.x) - 0.65)
		gf.y = clampf(gf.y, -0.35, float(grid_size.y) - 0.65)
		position = IsoMath.grid_to_world(gf, grid_origin)
		is_moving = true
		if absf(vel.x) > 4.0:
			_anim_sprite.flip_h = vel.x < 0.0
		var wmeta: Dictionary = _anim_meta.get("walk", {})
		var cyc: float = float(wmeta.get("cycle_seconds", 0.7))
		var stride: float = float(wmeta.get("stride_heights", 0.9))
		var rate: float = clampf(vel.length() * cyc / maxf(stride * _on_screen_height, 1.0), 0.7, 1.8)
		_play_anim("walk", rate)
	else:
		is_moving = false
		_play_anim("idle", 1.0)
