extends Node2D

@export var polarity: int = 1 # +1 Positive (magenta), -1 Negative (cyan)
@export var is_locked: bool = false

@onready var sprite: Sprite2D = $Sprite2D

var _tex_pos: Texture2D = preload("res://assets/sprites/charge_pos.png")
var _tex_neg: Texture2D = preload("res://assets/sprites/charge_neg.png")
var _time: float = 0.0
var _pop_scale: float = 0.25

func _ready() -> void:
	_apply_visuals()

func setup(p_polarity: int, p_locked: bool) -> void:
	polarity = p_polarity
	is_locked = p_locked
	if is_node_ready():
		_apply_visuals()

func _apply_visuals() -> void:
	if sprite == null:
		return
	sprite.texture = _tex_pos if polarity >= 0 else _tex_neg
	# Fit 256x256 sprite cleanly inside 60px cell (~50px visual diameter)
	var base_s := 50.0 / 256.0
	sprite.scale = Vector2(base_s, base_s)
	_pop_scale = 1.25
	queue_redraw()

func _process(delta: float) -> void:
	_time += delta
	_pop_scale = lerpf(_pop_scale, 1.0, minf(1.0, delta * 14.0))
	var pulse := 1.0 + 0.035 * sin(_time * 4.5)
	if sprite != null:
		var base_s := (50.0 / 256.0) * _pop_scale * pulse
		sprite.scale = Vector2(base_s, base_s)
	queue_redraw()

func _draw() -> void:
	var col := GameState.COLOR_MAGENTA if polarity >= 0 else GameState.COLOR_CYAN
	var aura_r := 25.0 + 3.0 * sin(_time * 4.5)
	draw_arc(Vector2.ZERO, aura_r, 0.0, TAU, 28, Color(col.r, col.g, col.b, 0.38), 2.0, true)

	if is_locked:
		# Distinct amber-gold hexagonal locking clamp ring around pre-placed hint charges
		var hex_r := 28.0
		var pts := PackedVector2Array()
		for i in range(7):
			var ang := float(i) * TAU / 6.0 + PI / 6.0
			pts.append(Vector2(cos(ang), sin(ang)) * hex_r)
		draw_polyline(pts, Color(1.0, 0.78, 0.22, 0.92), 2.5, true)
		# Small padlock/clamp corner nodes
		for i in range(6):
			draw_circle(pts[i], 3.0, Color(1.0, 0.86, 0.4, 0.95))
		# Small bottom-right lock badge
		var bpos := Vector2(18.0, 18.0)
		draw_circle(bpos, 8.5, Color(0.08, 0.09, 0.14, 0.95))
		draw_arc(bpos, 8.5, 0.0, TAU, 16, GameState.COLOR_AMBER, 1.8, true)
		draw_rect(Rect2(bpos + Vector2(-4.0, -1.0), Vector2(8.0, 6.0)), GameState.COLOR_AMBER, true)
		draw_arc(bpos + Vector2(0.0, -1.5), 3.0, PI, TAU, 10, GameState.COLOR_AMBER, 1.6, true)
