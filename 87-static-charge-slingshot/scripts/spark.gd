extends Node2D

@onready var sprite: Sprite2D = $Sprite2D
@onready var trail: Line2D = $Trail
@onready var burst_particles: CPUParticles2D = $BurstParticles

var velocity: Vector2 = Vector2.ZERO
var is_flying: bool = false
var flight_time: float = 0.0
var low_speed_time: float = 0.0
var _trail_points: Array[Vector2] = []
var _time: float = 0.0
var _base_scale: float = 34.0 / 252.0

const MAX_TRAIL_POINTS := 42

func _ready() -> void:
	if trail != null:
		trail.top_level = true
		trail.width = 7.0
		var grad := Gradient.new()
		grad.set_color(0, Color(1.0, 0.25, 0.65, 0.0))
		grad.add_point(0.55, Color(1.0, 0.35, 0.72, 0.68))
		grad.set_color(1, Color(1.0, 0.96, 0.85, 0.98))
		trail.gradient = grad
	if sprite != null:
		sprite.scale = Vector2(_base_scale, _base_scale)
	visible = false

func launch(start_pos: Vector2, initial_vel: Vector2) -> void:
	global_position = start_pos
	velocity = initial_vel
	is_flying = true
	flight_time = 0.0
	low_speed_time = 0.0
	visible = true
	modulate = Color(1, 1, 1, 1)
	_trail_points.clear()
	_trail_points.append(start_pos)
	if trail != null:
		trail.clear_points()
		trail.add_point(start_pos)
	emit_burst(start_pos, GameState.COLOR_MAGENTA, 16)

func stop_and_hide() -> void:
	is_flying = false
	visible = false
	_trail_points.clear()
	if trail != null:
		trail.clear_points()

func emit_burst(world_pos: Vector2, color: Color, amount: int = 24) -> void:
	if burst_particles == null:
		return
	burst_particles.global_position = world_pos
	burst_particles.color = color
	burst_particles.amount = amount
	burst_particles.restart()
	burst_particles.emitting = true

func _process(delta: float) -> void:
	_time += delta
	if not is_flying:
		return
	if sprite != null:
		sprite.rotation += delta * 9.0
		var flicker := 1.0 + 0.14 * sin(_time * 42.0)
		var energy_fade := clampf(1.0 - maxf(0.0, flight_time - 4.2) / 2.2, 0.35, 1.0)
		sprite.scale = Vector2(_base_scale * flicker * energy_fade, _base_scale * flicker * energy_fade)
		modulate.a = energy_fade

func record_trail_point() -> void:
	if trail == null:
		return
	if _trail_points.is_empty() or _trail_points[_trail_points.size() - 1].distance_squared_to(global_position) > 16.0:
		_trail_points.append(global_position)
		if _trail_points.size() > MAX_TRAIL_POINTS:
			_trail_points.pop_front()
		trail.clear_points()
		for pt in _trail_points:
			trail.add_point(pt)
