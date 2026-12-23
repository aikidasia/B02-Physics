class_name BuildingNode
extends Node2D
## Represents a Battery Bank, Cozy Shop, Town Hospital, or Streetlight on the isometric town grid.

@export_enum("battery", "shop", "hospital", "streetlight") var kind: String = "shop"
@export var grid_cell: Vector2i = Vector2i(0, 0)
@export var display_name: String = "Cozy Shop"
@export var resistance: float = 3.0
@export var min_voltage: float = 10.0
@export var is_critical: bool = false
@export var can_burn_out: bool = true

var burned_out: bool = false
var breaker_tripped: bool = false
var current_voltage: float = 0.0
var current_amps: float = 0.0
var is_powered: bool = false
var is_bright: bool = false
var topology: String = "off"

var _sprite: Sprite2D
var _glow_sprite: Sprite2D
var _badge_label: Label
var _sub_label: Label
var _pulse_time: float = 0.0

const SHEET_PATHS := {
	"battery": "res://assets/sprites/battery_bank_states_2x1.png",
	"shop": "res://assets/sprites/shop_states_2x1.png",
	"hospital": "res://assets/sprites/hospital_states_2x1.png",
	"streetlight": "res://assets/sprites/streetlight_states_2x1.png",
}

const TARGET_HEIGHTS := {
	"battery": 116.0,
	"shop": 116.0,
	"hospital": 118.0,
	"streetlight": 96.0,
}

static var _glow_tex: Texture2D


func _ready() -> void:
	_ensure_glow_texture()
	_setup_visuals()
	refresh_visuals()


static func _ensure_glow_texture() -> void:
	if _glow_tex != null:
		return
	var img := Image.create(128, 128, false, Image.FORMAT_RGBA8)
	var center := Vector2(63.5, 63.5)
	for y in range(128):
		for x in range(128):
			var dist := center.distance_to(Vector2(x, y)) / 63.5
			var a := clampf(1.0 - dist, 0.0, 1.0)
			a = a * a * 0.78
			img.set_pixel(x, y, Color(1.0, 0.80, 0.34, a))
	_glow_tex = ImageTexture.create_from_image(img)


func _setup_visuals() -> void:
	_glow_sprite = Sprite2D.new()
	_glow_sprite.texture = _glow_tex
	_glow_sprite.position = Vector2(0.0, -28.0)
	_glow_sprite.scale = Vector2(1.45, 1.05) if kind != "streetlight" else Vector2(1.05, 0.9)
	_glow_sprite.modulate = Color(1.0, 0.85, 0.4, 0.0)
	_glow_sprite.z_index = -1
	add_child(_glow_sprite)

	_sprite = Sprite2D.new()
	var tex_path: String = SHEET_PATHS.get(kind, SHEET_PATHS["shop"])
	if ResourceLoader.exists(tex_path):
		var tex: Texture2D = load(tex_path)
		_sprite.texture = tex
		_sprite.hframes = 2
		_sprite.vframes = 1
		_sprite.frame = 0
		var target_h: float = float(TARGET_HEIGHTS.get(kind, 112.0))
		var sc: float = target_h / 256.0
		_sprite.scale = Vector2(sc, sc)
		_sprite.offset = Vector2(0.0, -104.0)
	add_child(_sprite)

	var display_font := UITheme.make_font(UITheme.DISPLAY_TTF)
	var body_font := UITheme.make_font(UITheme.BODY_TTF)

	_badge_label = Label.new()
	_badge_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_badge_label.position = Vector2(-64.0, -112.0 if kind != "streetlight" else -104.0)
	_badge_label.custom_minimum_size = Vector2(128.0, 22.0)
	_badge_label.add_theme_font_override("font", display_font)
	_badge_label.add_theme_font_size_override("font_size", 14)
	_badge_label.add_theme_constant_override("outline_size", 4)
	_badge_label.add_theme_color_override("font_outline_color", Color(0.04, 0.05, 0.10, 0.92))
	_badge_label.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_badge_label.z_index = 25
	add_child(_badge_label)

	_sub_label = Label.new()
	_sub_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_sub_label.position = Vector2(-64.0, -94.0 if kind != "streetlight" else -86.0)
	_sub_label.custom_minimum_size = Vector2(128.0, 18.0)
	_sub_label.add_theme_font_override("font", body_font)
	_sub_label.add_theme_font_size_override("font_size", 12)
	_sub_label.add_theme_constant_override("outline_size", 3)
	_sub_label.add_theme_color_override("font_outline_color", Color(0.04, 0.05, 0.10, 0.92))
	_sub_label.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_sub_label.z_index = 25
	add_child(_sub_label)


func _process(delta: float) -> void:
	_pulse_time += delta
	if _glow_sprite == null:
		return
	if kind == "battery":
		var glow_a := 0.0 if breaker_tripped else (0.55 + 0.1 * sin(_pulse_time * 3.0))
		_glow_sprite.modulate = Color(1.0, 0.78, 0.32, glow_a)
	elif is_powered and not burned_out:
		var ratio := clampf(current_voltage / 12.0, 0.0, 1.0)
		var flicker := 1.0
		if not is_bright:
			flicker = 0.72 + 0.25 * sin(_pulse_time * 14.0)
		var base_a := (0.95 if is_bright else 0.42 * ratio) * flicker
		var col := Color(1.0, 0.86, 0.40, base_a) if is_bright else Color(0.95, 0.58, 0.22, base_a)
		_glow_sprite.modulate = col
	else:
		_glow_sprite.modulate = Color(1.0, 0.85, 0.4, 0.0)


func apply_circuit_result(res: Dictionary) -> bool:
	var was_bright := is_bright
	current_voltage = float(res.get("voltage", 0.0))
	current_amps = float(res.get("current", 0.0))
	is_powered = bool(res.get("powered", false))
	is_bright = bool(res.get("bright", false))
	topology = str(res.get("topology", "off"))
	refresh_visuals()
	return (not was_bright) and is_bright


func set_breaker_tripped(tripped: bool) -> void:
	breaker_tripped = tripped
	refresh_visuals()


func set_burned_out(val: bool) -> void:
	burned_out = val
	refresh_visuals()


func refresh_visuals() -> void:
	if _sprite == null:
		return
	if kind == "battery":
		_sprite.frame = 1 if breaker_tripped else 0
		_sprite.modulate = Color(1.0, 0.85, 0.85) if breaker_tripped else Color.WHITE
		if breaker_tripped:
			_badge_label.text = "BREAKER TRIPPED!"
			_badge_label.add_theme_color_override("font_color", Color(1.0, 0.38, 0.34))
			_sub_label.text = "Click / E to Reset"
			_sub_label.add_theme_color_override("font_color", Color(1.0, 0.88, 0.55))
		else:
			_badge_label.text = "12V BATTERY"
			_badge_label.add_theme_color_override("font_color", Color(1.0, 0.86, 0.45))
			_sub_label.text = "Drag wire from here"
			_sub_label.add_theme_color_override("font_color", Color(0.78, 0.86, 0.96))
		return

	if burned_out:
		_sprite.frame = 0
		_sprite.modulate = Color(0.75, 0.68, 0.72)
		_badge_label.text = "BULB OUT!"
		_badge_label.add_theme_color_override("font_color", Color(1.0, 0.45, 0.32))
		_sub_label.text = "Walk & E to Fix"
		_sub_label.add_theme_color_override("font_color", Color(1.0, 0.84, 0.50))
		return

	if topology == "series_open":
		_sprite.frame = 0
		_sprite.modulate = Color(0.82, 0.82, 0.90)
		_badge_label.text = "SERIES CUT!"
		_badge_label.add_theme_color_override("font_color", Color(1.0, 0.58, 0.35))
		_sub_label.text = "Wire in Parallel"
		_sub_label.add_theme_color_override("font_color", Color(0.95, 0.80, 0.60))
		return

	if is_powered:
		_sprite.frame = 1
		if is_bright:
			_sprite.modulate = Color(1.05, 1.03, 0.98)
			_badge_label.text = "%.0fV BRIGHT" % current_voltage
			_badge_label.add_theme_color_override("font_color", Color(1.0, 0.90, 0.45))
			_sub_label.text = "%.1fA (%s)" % [current_amps, "Parallel" if topology == "parallel" else "Series"]
			_sub_label.add_theme_color_override("font_color", Color(0.75, 0.96, 0.78))
		else:
			_sprite.modulate = Color(0.72, 0.68, 0.65)
			_badge_label.text = "%.0fV DIM!" % current_voltage
			_badge_label.add_theme_color_override("font_color", Color(1.0, 0.68, 0.30))
			_sub_label.text = "Needs %.0fV (Series)" % min_voltage
			_sub_label.add_theme_color_override("font_color", Color(1.0, 0.78, 0.50))
	else:
		_sprite.frame = 0
		_sprite.modulate = Color.WHITE
		var req_str := "Needs %.0fV" % min_voltage
		_badge_label.text = display_name
		_badge_label.add_theme_color_override("font_color", Color(0.84, 0.88, 0.96))
		_sub_label.text = req_str
		_sub_label.add_theme_color_override("font_color", Color(0.68, 0.76, 0.88))


func get_spec_dict() -> Dictionary:
	return {
		"resistance": resistance,
		"min_voltage": min_voltage,
		"burned_out": burned_out,
		"kind": kind,
	}
