extends Node2D
## Ancient crystal beacon that charges and ignites with warm golden radiance when struck by a sunbeam.

signal ignited(beacon_id: int)
signal extinguished(beacon_id: int)

@export var requires_focus: bool = false
@export var charge_speed: float = 1.85
@export var decay_speed: float = 1.4

var beacon_id: int = 0
var grid_cell: Vector2i = Vector2i.ZERO
var charge: float = 0.0
var is_lit: bool = false
var is_receiving_valid_light: bool = false
var _pulse_time: float = 0.0

@onready var sprite: Sprite2D = $Sprite2D
@onready var particles: CPUParticles2D = $SparkParticles


func _ready() -> void:
	_setup_sprite()
	_update_visuals()


func setup(p_id: int, p_cell: Vector2i, p_requires_focus: bool) -> void:
	beacon_id = p_id
	grid_cell = p_cell
	requires_focus = p_requires_focus
	charge = 0.0
	is_lit = false
	is_receiving_valid_light = false
	if is_node_ready():
		_setup_sprite()
		_update_visuals()


func _setup_sprite() -> void:
	if sprite == null:
		return
	var tex_path := "res://assets/sprites/crystal_beacon_2x1.png"
	if ResourceLoader.exists(tex_path):
		var tex: Texture2D = load(tex_path)
		sprite.texture = tex
		sprite.hframes = 2
		sprite.vframes = 1
		sprite.frame = 0
		var cell_h := float(tex.get_height())
		if cell_h > 0.0:
			var s := 66.0 / cell_h
			sprite.scale = Vector2(s, s)


func update_light_state(hit_count: int, focused_count: int, delta: float) -> void:
	var valid := (focused_count >= 2) if requires_focus else (hit_count >= 1)
	is_receiving_valid_light = valid

	var was_lit := is_lit
	if valid:
		charge = minf(1.0, charge + delta * charge_speed)
	else:
		charge = maxf(0.0, charge - delta * decay_speed)

	is_lit = charge >= 0.99
	if is_lit and not was_lit:
		if particles != null:
			particles.emitting = true
		ignited.emit(beacon_id)
	elif not is_lit and was_lit:
		if particles != null:
			particles.emitting = false
		extinguished.emit(beacon_id)


func _process(delta: float) -> void:
	_pulse_time += delta
	_update_visuals()
	queue_redraw()


func _update_visuals() -> void:
	if sprite == null:
		return
	sprite.frame = 1 if charge > 0.45 else 0
	var base_s := 66.0 / 256.0
	if is_lit:
		var pulse := 1.0 + 0.045 * sin(_pulse_time * 5.2)
		sprite.scale = Vector2(base_s * pulse, base_s * pulse)
		sprite.modulate = Color(1.08, 1.04, 0.96, 1.0)
	elif charge > 0.05:
		sprite.scale = Vector2(base_s, base_s)
		sprite.modulate = Color(1.0 + charge * 0.15, 0.96 + charge * 0.08, 0.92, 1.0)
	else:
		sprite.scale = Vector2(base_s, base_s)
		sprite.modulate = Color(0.92, 0.90, 0.96, 1.0)


func _draw() -> void:
	var pulse := 0.5 + 0.5 * sin(_pulse_time * 4.5)

	# Focal crystal reticle cue so players know this crystal needs a Concave Mirror's converged focus
	if requires_focus:
		var col := Color(0.55, 0.95, 1.0, 0.65) if not is_lit else Color(1.0, 0.88, 0.42, 0.85)
		draw_arc(Vector2.ZERO, 34.0, 0.0, TAU, 32, col, 2.0, true)
		for i in range(4):
			var a := float(i) * PI * 0.5 + PI * 0.25
			var dir := Vector2.RIGHT.rotated(a)
			draw_line(dir * 27.0, dir * 37.0, col, 2.0, true)

	# Warm golden aura when charging or ignited
	if charge > 0.02:
		var glow_r := 36.0 + 10.0 * charge + 4.0 * pulse
		draw_circle(Vector2.ZERO, glow_r, Color(1.0, 0.78, 0.25, 0.18 * charge))
		draw_circle(Vector2.ZERO, glow_r * 0.62, Color(1.0, 0.90, 0.45, 0.24 * charge))

	# Circular charge progress arc while charging
	if charge > 0.02 and charge < 0.99:
		draw_arc(Vector2.ZERO, 32.0, -PI * 0.5, -PI * 0.5 + TAU * charge, 32, Color(1.0, 0.86, 0.35, 0.92), 3.2, true)
