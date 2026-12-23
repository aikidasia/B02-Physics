class_name PodModule
extends Node2D

## Modular Martian shipping container / habitat pod entity.
## Origin (0, 0) is anchored at bottom-center so stacking math aligns cleanly with ground & roofs.

@onready var sprite: Sprite2D = $Sprite2D

var pod_id: String = "cargo_wide"
var pod_def: Dictionary = {}
var flipped: bool = false

# Placement metadata
var on_pad: bool = false
var support_left: float = 0.0
var support_right: float = 0.0
var show_local_com: bool = true

# Visual settle bounce
var _settle_t: float = 0.0

# Collapse tumbling state
var collapsing: bool = false
var fall_velocity: Vector2 = Vector2.ZERO
var angular_velocity: float = 0.0


func setup(p_id: String, p_flipped: bool = false) -> void:
	pod_id = p_id
	pod_def = GameState.get_pod_def(p_id)
	flipped = p_flipped
	if is_node_ready():
		_apply_visuals()


func _ready() -> void:
	if pod_def.is_empty():
		pod_def = GameState.get_pod_def(pod_id)
	_apply_visuals()


func set_flipped(p_flipped: bool) -> void:
	flipped = p_flipped
	if is_node_ready():
		_apply_visuals()
		queue_redraw()


func _apply_visuals() -> void:
	var tex: Texture2D = load(str(pod_def["texture"]))
	if tex == null:
		return
	sprite.texture = tex
	sprite.flip_h = flipped
	sprite.centered = true
	var target_w: float = float(pod_def["width"])
	var target_h: float = float(pod_def["height"])
	var tex_size: Vector2 = tex.get_size()
	if tex_size.x > 0.0 and tex_size.y > 0.0:
		sprite.scale = Vector2(target_w / tex_size.x, target_h / tex_size.y)
	# Anchor bottom edge of sprite at y = 0
	sprite.position = Vector2(0.0, -target_h * 0.5)
	queue_redraw()


func play_land_squash() -> void:
	_settle_t = 1.0


func _process(delta: float) -> void:
	if _settle_t > 0.0:
		_settle_t = maxf(0.0, _settle_t - delta * 5.2)
		var bounce: float = sin(_settle_t * PI) * 0.075
		scale = Vector2(1.0 + bounce * 0.7, 1.0 - bounce)
		if _settle_t <= 0.0:
			scale = Vector2.ONE

	if collapsing:
		fall_velocity.y += 980.0 * delta
		position += fall_velocity * delta
		rotation += angular_velocity * delta


func get_world_com() -> Vector2:
	return position + GameState.get_com_offset(pod_def, flipped).rotated(rotation)


func _draw() -> void:
	if not show_local_com or pod_def.is_empty() or collapsing:
		return
	# Subtle architectural local-CoM marker so players can see each asymmetric pod's weight center!
	var c: Vector2 = GameState.get_com_offset(pod_def, flipped)
	var is_asym: bool = bool(pod_def.get("asymmetric", false))
	var is_bal: bool = bool(pod_def.get("is_ballast", false))
	var col: Color = Color(0.18, 0.96, 1.0, 0.92) if is_bal else (Color(1.0, 0.86, 0.25, 0.9) if is_asym else Color(0.95, 0.98, 1.0, 0.55))
	var r: float = 7.0 if (is_asym or is_bal) else 4.5
	draw_circle(c, r + 2.0, Color(0.05, 0.09, 0.14, 0.72))
	draw_arc(c, r, 0.0, TAU, 20, col, 2.0, true)
	draw_line(c + Vector2(-r - 3.0, 0.0), c + Vector2(r + 3.0, 0.0), col, 1.5, true)
	draw_line(c + Vector2(0.0, -r - 3.0), c + Vector2(0.0, r + 3.0), col, 1.5, true)
	draw_circle(c, 2.2, col)
