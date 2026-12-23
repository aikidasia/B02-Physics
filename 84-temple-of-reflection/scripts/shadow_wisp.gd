extends Node2D
## Drifting dark shadow wisp that patrols along a corridor and absorbs golden sunbeams.

@export var start_pos: Vector2 = Vector2.ZERO
@export var end_pos: Vector2 = Vector2.ZERO
@export var patrol_speed: float = 1.0
@export var phase_offset: float = 0.0

var wisp_id: int = 0
var is_absorbing: bool = false
var _time: float = 0.0
var _anim_timer: float = 0.0
var _anim_frame: int = 0

@onready var sprite: Sprite2D = $Sprite2D

const LOOP_FRAMES := 24
const ANIM_FPS := 10.0


func _ready() -> void:
	_setup_sprite()
	_update_patrol_position()


func setup(p_id: int, p_start: Vector2, p_end: Vector2, p_speed: float, p_phase: float) -> void:
	wisp_id = p_id
	start_pos = p_start
	end_pos = p_end
	patrol_speed = p_speed
	phase_offset = p_phase
	_time = 0.0
	_update_patrol_position()


func _setup_sprite() -> void:
	if sprite == null:
		return
	var anim_path := "res://assets/sprites/shadow_wisp_anim_6x5.png"
	if ResourceLoader.exists(anim_path):
		var tex: Texture2D = load(anim_path)
		sprite.texture = tex
		sprite.hframes = 6
		sprite.vframes = 5
		sprite.frame = 0
		var cell_w := float(tex.get_width()) / 6.0
		if cell_w > 0.0:
			var s := 66.0 / cell_w
			sprite.scale = Vector2(s, s)
	elif ResourceLoader.exists("res://assets/sprites/shadow_wisp.png"):
		var tex2: Texture2D = load("res://assets/sprites/shadow_wisp.png")
		sprite.texture = tex2
		sprite.hframes = 1
		sprite.vframes = 1
		var s2 := 62.0 / maxf(float(tex2.get_width()), float(tex2.get_height()))
		sprite.scale = Vector2(s2, s2)


func _process(delta: float) -> void:
	_time += delta
	_update_patrol_position()

	# Advance animated spritesheet at 10 FPS over seamless frames 0..23
	if sprite != null and sprite.hframes > 1:
		_anim_timer += delta
		var frame_dur := 1.0 / ANIM_FPS
		while _anim_timer >= frame_dur:
			_anim_timer -= frame_dur
			_anim_frame = (_anim_frame + 1) % LOOP_FRAMES
		sprite.frame = _anim_frame

	if sprite != null:
		var glow := 1.25 if is_absorbing else 1.0
		sprite.modulate = Color(glow, 0.92, glow * 1.08, 0.96)
	queue_redraw()


func _update_patrol_position() -> void:
	var t := 0.5 - 0.5 * cos(_time * patrol_speed + phase_offset)
	position = start_pos.lerp(end_pos, t)


func _draw() -> void:
	# Subtle dark aura and absorption pulse when blocking a sunbeam
	var r := 27.0 + 3.0 * sin(_time * 6.0)
	draw_circle(Vector2.ZERO, r, Color(0.14, 0.05, 0.24, 0.38))
	if is_absorbing:
		draw_arc(Vector2.ZERO, 29.0, 0.0, TAU, 28, Color(0.76, 0.42, 1.0, 0.85), 2.5, true)
