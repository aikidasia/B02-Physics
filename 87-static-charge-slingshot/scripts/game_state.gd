extends Node

const SAVE_KEY := "static_charge_slingshot_v1"

const CELL_SIZE := 60.0
const GRID_COLS := 16
const GRID_ROWS := 9
const GRID_ORIGIN := Vector2(160.0, 92.0)

# Coulomb's Law physics constants (verified across all 5 levels)
const K_COULOMB := 9500000.0
const SOFTENING_EPS2 := 900.0
const LAUNCH_SPEED := 270.0
const MAX_SPEED := 620.0
const ORBIT_DECAY := 0.085
const SPARK_RADIUS := 11.0
const GOAL_RADIUS := 28.0
const CHARGE_CORE_RADIUS := 14.0

const COLOR_BG_DARK := Color(0.039, 0.055, 0.094, 1.0)
const COLOR_PANEL := Color(0.055, 0.078, 0.133, 0.90)
const COLOR_PANEL_ALT := Color(0.078, 0.110, 0.184, 0.94)
const COLOR_CYAN := Color(0.0, 0.92, 1.0, 1.0)
const COLOR_MAGENTA := Color(1.0, 0.18, 0.56, 1.0)
const COLOR_AMBER := Color(1.0, 0.74, 0.22, 1.0)
const COLOR_GREEN := Color(0.18, 0.98, 0.65, 1.0)
const COLOR_TEXT := Color(0.94, 0.97, 1.0, 1.0)
const COLOR_TEXT_DIM := Color(0.66, 0.76, 0.88, 1.0)

const LEVELS: Array = [
	{
		"id": 1,
		"name": "First Deflection",
		"subtitle": "Like charges (+) repel; opposite charges (-) attract. Curve around the wall.",
		"budget": 3,
		"emitter": Vector2i(1, 4),
		"aim": Vector2(1.0, 0.0),
		"goal": Vector2i(14, 4),
		"walls": [
			Vector2i(7, 3), Vector2i(7, 4), Vector2i(7, 5),
		],
		"grounds": [],
		"locked": [],
	},
	{
		"id": 2,
		"name": "Slingshot Corner",
		"subtitle": "Place a negative (-) charge near the bend to whip the positive spark 90 degrees.",
		"budget": 3,
		"emitter": Vector2i(1, 6),
		"aim": Vector2(1.0, 0.0),
		"goal": Vector2i(11, 1),
		"walls": [
			Vector2i(6, 4), Vector2i(7, 4), Vector2i(8, 4),
			Vector2i(12, 4), Vector2i(12, 5), Vector2i(12, 6),
		],
		"grounds": [],
		"locked": [],
	},
	{
		"id": 3,
		"name": "Grounding Hazard",
		"subtitle": "Grounding panels drain all charge on contact. Thread the safe corridor!",
		"budget": 3,
		"emitter": Vector2i(1, 4),
		"aim": Vector2(1.0, 0.0),
		"goal": Vector2i(14, 4),
		"walls": [
			Vector2i(7, 4), Vector2i(7, 5), Vector2i(7, 6),
		],
		"grounds": [
			Vector2i(6, 0), Vector2i(7, 0), Vector2i(8, 0), Vector2i(9, 0),
			Vector2i(10, 5), Vector2i(10, 6),
		],
		"locked": [],
	},
	{
		"id": 4,
		"name": "Double Slingshot",
		"subtitle": "Use the locked hint charge to start an S-curve around both barriers.",
		"budget": 3,
		"emitter": Vector2i(1, 2),
		"aim": Vector2(1.0, 0.0),
		"goal": Vector2i(14, 6),
		"walls": [
			Vector2i(6, 1), Vector2i(6, 2), Vector2i(6, 3),
			Vector2i(10, 5), Vector2i(10, 6), Vector2i(10, 7),
		],
		"grounds": [
			Vector2i(5, 7), Vector2i(6, 7),
			Vector2i(10, 0), Vector2i(11, 0),
		],
		"locked": [
			{"cell": Vector2i(4, 1), "polarity": 1},
		],
	},
	{
		"id": 5,
		"name": "The Gauntlet",
		"subtitle": "Tight budget, multiple barriers, and grounding drains. Master inverse-square force!",
		"budget": 3,
		"emitter": Vector2i(1, 7),
		"aim": Vector2(1.0, 0.0),
		"goal": Vector2i(14, 1),
		"walls": [
			Vector2i(6, 5), Vector2i(6, 6), Vector2i(6, 7),
			Vector2i(10, 1), Vector2i(10, 2), Vector2i(10, 3),
		],
		"grounds": [
			Vector2i(3, 3), Vector2i(4, 3),
			Vector2i(8, 7), Vector2i(9, 7),
			Vector2i(12, 5), Vector2i(12, 6),
		],
		"locked": [
			{"cell": Vector2i(5, 8), "polarity": 1},
		],
	},
]

var current_level_index: int = 0
var completed_levels: Dictionary = {} # String(level_id) -> int best_charges_used
var _unsub_auto_save: Callable
var _font_bold: FontVariation
var _font_regular: FontVariation
var _cached_theme: Theme
var _cached_touch_mode: bool = false

func _ready() -> void:
	_load_fonts()
	_load_progress()
	_unsub_auto_save = PillowfortStorage.on_auto_save(func(_reason: String) -> Dictionary:
		return {
			SAVE_KEY: {
				"schemaVersion": 1,
				"currentLevelIndex": current_level_index,
				"completed": completed_levels.duplicate(true),
			}
		}
	, {"intervalMs": 15000})

func _exit_tree() -> void:
	if _unsub_auto_save.is_valid():
		_unsub_auto_save.call()

func _load_fonts() -> void:
	var fallbacks: Array[Font] = []
	if ResourceLoader.exists("res://assets/fonts/NotoSansSymbols2-Regular.ttf"):
		var sym: Font = load("res://assets/fonts/NotoSansSymbols2-Regular.ttf")
		if sym != null:
			fallbacks.append(sym)
	if ResourceLoader.exists("res://assets/fonts/NotoEmoji-Regular.ttf"):
		var emo: Font = load("res://assets/fonts/NotoEmoji-Regular.ttf")
		if emo != null:
			fallbacks.append(emo)

	_font_bold = FontVariation.new()
	if ResourceLoader.exists("res://assets/fonts/ChakraPetch-Bold.ttf"):
		_font_bold.base_font = load("res://assets/fonts/ChakraPetch-Bold.ttf")
	_font_bold.fallbacks = fallbacks

	_font_regular = FontVariation.new()
	if ResourceLoader.exists("res://assets/fonts/ChakraPetch-Regular.ttf"):
		_font_regular.base_font = load("res://assets/fonts/ChakraPetch-Regular.ttf")
	_font_regular.fallbacks = fallbacks

func get_bold_font() -> FontVariation:
	if _font_bold == null:
		_load_fonts()
	return _font_bold

func get_regular_font() -> FontVariation:
	if _font_regular == null:
		_load_fonts()
	return _font_regular

func is_touch_device() -> bool:
	return DisplayServer.is_touchscreen_available() or OS.has_feature("web_android") or OS.has_feature("web_ios")

func get_ui_theme() -> Theme:
	var touch := is_touch_device()
	if _cached_theme != null and _cached_touch_mode == touch:
		return _cached_theme
	_cached_touch_mode = touch
	var t := Theme.new()
	t.default_font = get_regular_font()
	t.default_font_size = 22 if touch else 16

	# Panel style
	var panel_sb := StyleBoxFlat.new()
	panel_sb.bg_color = COLOR_PANEL
	panel_sb.border_color = Color(0.0, 0.85, 1.0, 0.52)
	panel_sb.set_border_width_all(2)
	panel_sb.set_corner_radius_all(10)
	panel_sb.content_margin_left = 14
	panel_sb.content_margin_right = 14
	panel_sb.content_margin_top = 8
	panel_sb.content_margin_bottom = 8
	t.set_stylebox("panel", "PanelContainer", panel_sb)

	# Button styles
	var btn_normal := StyleBoxFlat.new()
	btn_normal.bg_color = Color(0.08, 0.13, 0.22, 0.95)
	btn_normal.border_color = Color(0.0, 0.88, 1.0, 0.72)
	btn_normal.set_border_width_all(2)
	btn_normal.set_corner_radius_all(8)
	btn_normal.content_margin_left = 16
	btn_normal.content_margin_right = 16
	btn_normal.content_margin_top = 8
	btn_normal.content_margin_bottom = 8

	var btn_hover := btn_normal.duplicate()
	btn_hover.bg_color = Color(0.11, 0.20, 0.34, 0.98)
	btn_hover.border_color = COLOR_CYAN

	var btn_pressed := btn_normal.duplicate()
	btn_pressed.bg_color = Color(0.05, 0.30, 0.44, 0.98)
	btn_pressed.border_color = COLOR_MAGENTA

	var btn_disabled := btn_normal.duplicate()
	btn_disabled.bg_color = Color(0.06, 0.08, 0.12, 0.65)
	btn_disabled.border_color = Color(0.35, 0.42, 0.52, 0.4)

	t.set_stylebox("normal", "Button", btn_normal)
	t.set_stylebox("hover", "Button", btn_hover)
	t.set_stylebox("pressed", "Button", btn_pressed)
	t.set_stylebox("focus", "Button", btn_hover)
	t.set_stylebox("disabled", "Button", btn_disabled)
	t.set_font("font", "Button", get_bold_font())
	t.set_font_size("font_size", "Button", 24 if touch else 17)
	t.set_color("font_color", "Button", COLOR_TEXT)
	t.set_color("font_hover_color", "Button", Color(1.0, 1.0, 1.0, 1.0))
	t.set_color("font_pressed_color", "Button", COLOR_CYAN)
	t.set_color("font_disabled_color", "Button", Color(0.45, 0.52, 0.62, 0.7))

	t.set_color("font_color", "Label", COLOR_TEXT)
	_cached_theme = t
	return t

func make_accent_button_style(accent: Color, fill: Color) -> StyleBoxFlat:
	var sb := StyleBoxFlat.new()
	sb.bg_color = fill
	sb.border_color = accent
	sb.set_border_width_all(2)
	sb.set_corner_radius_all(8)
	sb.content_margin_left = 18
	sb.content_margin_right = 18
	sb.content_margin_top = 8
	sb.content_margin_bottom = 8
	return sb

func get_current_level() -> Dictionary:
	var idx := clampi(current_level_index, 0, LEVELS.size() - 1)
	return LEVELS[idx]

func cell_to_world(cell: Vector2i) -> Vector2:
	return GRID_ORIGIN + Vector2((float(cell.x) + 0.5) * CELL_SIZE, (float(cell.y) + 0.5) * CELL_SIZE)

func world_to_cell(world_pos: Vector2) -> Vector2i:
	var local := world_pos - GRID_ORIGIN
	var cx := int(floor(local.x / CELL_SIZE))
	var cy := int(floor(local.y / CELL_SIZE))
	return Vector2i(cx, cy)

func is_inside_grid(cell: Vector2i) -> bool:
	return cell.x >= 0 and cell.x < GRID_COLS and cell.y >= 0 and cell.y < GRID_ROWS

func mark_level_completed(level_id: int, charges_used: int) -> void:
	var key := str(level_id)
	var prev: int = int(completed_levels.get(key, 999))
	if charges_used < prev:
		completed_levels[key] = charges_used
	_save_progress()

func is_level_completed(level_id: int) -> bool:
	return completed_levels.has(str(level_id))

func get_best_charges(level_id: int) -> int:
	return int(completed_levels.get(str(level_id), -1))

func _load_progress() -> void:
	var res: Dictionary = await PillowfortStorage.get_value(SAVE_KEY, null)
	if not is_inside_tree():
		return
	if not res.get("ok", false) or not (res.get("data") is Dictionary):
		return
	var raw: Dictionary = res["data"]
	var lvl_idx: Variant = raw.get("currentLevelIndex", 0)
	if lvl_idx is int or lvl_idx is float:
		var v := int(lvl_idx)
		if v >= 0 and v < LEVELS.size():
			current_level_index = v
	var comp: Variant = raw.get("completed", {})
	if comp is Dictionary:
		completed_levels = comp.duplicate(true)

func _save_progress() -> void:
	PillowfortStorage.set_value(SAVE_KEY, {
		"schemaVersion": 1,
		"currentLevelIndex": current_level_index,
		"completed": completed_levels.duplicate(true),
	})
