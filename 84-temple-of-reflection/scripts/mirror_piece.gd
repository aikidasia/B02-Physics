extends Node2D
## Rotatable gilded temple mirror (plane, concave focusing, or convex wide-angle reflector).

@export_enum("plane", "concave", "convex") var mirror_type: String = "plane"
@export var angle_deg: float = 0.0
@export var is_fixed: bool = true

var mirror_id: int = 0
var grid_cell: Vector2i = Vector2i.ZERO
var is_selected: bool = false
var is_hovered: bool = false
var target_angle_deg: float = 0.0
var _display_angle_deg: float = 0.0
var _pulse_time: float = 0.0

@onready var sprite: Sprite2D = $Sprite2D


func _ready() -> void:
	target_angle_deg = wrapf(angle_deg, 0.0, 360.0)
	_display_angle_deg = target_angle_deg
	_apply_texture()
	_sync_rotation()
	queue_redraw()


func setup(p_id: int, p_type: String, p_cell: Vector2i, p_angle_deg: float, p_fixed: bool) -> void:
	mirror_id = p_id
	mirror_type = p_type
	grid_cell = p_cell
	angle_deg = wrapf(p_angle_deg, 0.0, 360.0)
	target_angle_deg = angle_deg
	_display_angle_deg = angle_deg
	is_fixed = p_fixed
	if is_node_ready():
		_apply_texture()
		_sync_rotation()
		queue_redraw()


func set_target_angle(deg: float) -> void:
	target_angle_deg = wrapf(deg, 0.0, 360.0)
	angle_deg = target_angle_deg
	queue_redraw()


func rotate_by(delta_deg: float) -> void:
	set_target_angle(target_angle_deg + delta_deg)


func get_optics_angle_rad() -> float:
	return deg_to_rad(target_angle_deg)


func _apply_texture() -> void:
	if sprite == null:
		return
	var tex_path := "res://assets/sprites/mirror_plane.png"
	sprite.flip_h = false
	if mirror_type == "concave":
		tex_path = "res://assets/sprites/mirror_concave.png"
	elif mirror_type == "convex":
		tex_path = "res://assets/sprites/mirror_convex.png"
		# Convex sprite's bulging reflective dome faces left in source PNG; flip_h aligns it with +X normal
		sprite.flip_h = true
	if ResourceLoader.exists(tex_path):
		var tex: Texture2D = load(tex_path)
		sprite.texture = tex
		var max_dim := maxf(float(tex.get_width()), float(tex.get_height()))
		if max_dim > 0.0:
			var s := 66.0 / max_dim
			sprite.scale = Vector2(s, s)


func _sync_rotation() -> void:
	if sprite != null:
		sprite.rotation = deg_to_rad(_display_angle_deg)


func _process(delta: float) -> void:
	_pulse_time += delta
	var diff := wrapf(target_angle_deg - _display_angle_deg, -180.0, 180.0)
	if absf(diff) > 0.05:
		_display_angle_deg = wrapf(_display_angle_deg + diff * minf(1.0, delta * 22.0), 0.0, 360.0)
		_sync_rotation()
		queue_redraw()
	elif is_selected or is_hovered:
		queue_redraw()


func _draw() -> void:
	var rad := deg_to_rad(_display_angle_deg)
	var normal := Vector2.RIGHT.rotated(rad)
	var pulse := 0.5 + 0.5 * sin(_pulse_time * 4.0)

	# Subtle floor aura for explorer-placed handheld mirrors
	if not is_fixed:
		draw_arc(Vector2.ZERO, 35.0, 0.0, TAU, 36, Color(0.95, 0.78, 0.34, 0.38 + 0.14 * pulse), 2.0, true)

	# Selection / hover ring
	if is_selected or is_hovered:
		var ring_col := Color(1.0, 0.86, 0.42, 0.90) if is_selected else Color(1.0, 0.92, 0.65, 0.52)
		draw_arc(Vector2.ZERO, 37.0, 0.0, TAU, 40, ring_col, 2.5 if is_selected else 1.8, true)
		# Small golden normal direction tick pointing outward from reflective face
		draw_line(normal * 26.0, normal * 46.0, Color(0.98, 0.88, 0.55, 0.85), 2.0, true)
		var tip := normal * 48.0
		var perp := Vector2(-normal.y, normal.x)
		draw_colored_polygon(
			PackedVector2Array([tip, tip - normal * 7.0 + perp * 4.5, tip - normal * 7.0 - perp * 4.5]),
			Color(1.0, 0.90, 0.55, 0.92)
		)
	else:
		# Subtle reflective-side indicator dot so players always see which side reflects
		draw_circle(normal * 33.0, 3.0, Color(1.0, 0.88, 0.50, 0.45))

	# Distinct colored rim cue for Concave (amber-cyan focus) and Convex (rose-gold fan)
	if mirror_type == "concave":
		draw_arc(Vector2.ZERO, 32.0, rad - 0.85, rad + 0.85, 20, Color(0.45, 0.92, 1.0, 0.55), 2.2, true)
	elif mirror_type == "convex":
		draw_arc(Vector2.ZERO, 32.0, rad - 0.85, rad + 0.85, 20, Color(1.0, 0.62, 0.35, 0.55), 2.2, true)
