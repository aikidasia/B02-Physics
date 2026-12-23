extends Node
## Global progression, persistent save data, UI theme factory, and handcrafted chamber definitions.

const GRID_COLS := 12
const GRID_ROWS := 7
const TILE_SIZE := 76.0
const BOARD_ORIGIN := Vector2(184.0, 108.0)

const SAVE_KEY := "temple_reflection_progress_v1"

const DEFAULT_SAVE := {
	"schemaVersion": 1,
	"unlockedLevel": 0,
	"completedLevels": [],
	"bestFlames": {},
}

var current_level_index: int = 0
var unlocked_level: int = 0
var completed_levels: Array = []
var best_flames: Dictionary = {}
var save_loaded: bool = false

var _unsub_auto_save: Callable
var _cached_theme: Theme
var _font_bold: FontVariation
var _font_regular: FontVariation

## 5 handcrafted chambers progressively introducing all optical mechanics.
var LEVELS: Array = [
	{
		"id": 1,
		"roman": "I",
		"name": "Hall of First Light",
		"subtitle": "Law of Reflection (θi = θr) • Plane Mirrors",
		"hint_desktop": "Click a mirror to rotate 15° (Right-click or Q/E to reverse) • Select a handheld mirror below and click an open tile to place it.",
		"hint_touch": "Tap a mirror to rotate 15° or drag to aim • Tap a handheld mirror below, then tap an open tile to place it.",
		"flame_duration": 115.0,
		"explorer_cell": Vector2i(0, 5),
		"walls": [
			Vector2i(5, 2), Vector2i(5, 3), Vector2i(6, 3), Vector2i(7, 4),
		],
		"emitters": [
			{"cell": Vector2i(0, 3), "angle_deg": 0.0, "beam_count": 1},
		],
		"mirrors": [
			{"cell": Vector2i(3, 3), "type": "plane", "angle_deg": 165.0, "fixed": true},
			{"cell": Vector2i(3, 1), "type": "plane", "angle_deg": 90.0, "fixed": true},
		],
		"handheld": [
			{"type": "plane", "label": "Plane Mirror"},
		],
		"pedestals": [Vector2i(9, 1)],
		"beacons": [
			{"cell": Vector2i(9, 5), "requires_focus": false},
		],
		"echo_glasses": [],
		"wisps": [],
	},
	{
		"id": 2,
		"roman": "II",
		"name": "The Focusing Sanctum",
		"subtitle": "Concave Focusing Mirror • Parallel Beams Converge at Focus F",
		"hint_desktop": "Route the 3-ray parallel sunbeam onto the Concave Mirror so its inward curve converges all rays onto the Focal Crystal.",
		"hint_touch": "Route the 3-ray sunbeam onto the Concave Mirror to focus all rays onto the Focal Crystal.",
		"flame_duration": 120.0,
		"explorer_cell": Vector2i(0, 2),
		"walls": [
			Vector2i(5, 4), Vector2i(5, 5), Vector2i(6, 2), Vector2i(7, 5),
		],
		"emitters": [
			{"cell": Vector2i(0, 5), "angle_deg": 0.0, "beam_count": 3},
		],
		"mirrors": [
			{"cell": Vector2i(3, 5), "type": "plane", "angle_deg": 180.0, "fixed": true},
			{"cell": Vector2i(9, 1), "type": "concave", "angle_deg": 180.0, "fixed": true},
		],
		"handheld": [
			{"type": "plane", "label": "Plane Mirror"},
		],
		"pedestals": [Vector2i(3, 1)],
		"beacons": [
			{"cell": Vector2i(9, 4), "requires_focus": true},
		],
		"echo_glasses": [],
		"wisps": [],
	},
	{
		"id": 3,
		"roman": "III",
		"name": "Twin Pillars of Dawn",
		"subtitle": "Convex Wide-Angle Reflector • Diverging Beams Hit Twin Sensors",
		"hint_desktop": "Direct the sunbeam through the archway onto the Convex Reflector to diverge light across both Twin Crystal Beacons simultaneously.",
		"hint_touch": "Aim the beam through the archway onto the Convex Reflector to ignite both Twin Crystals at once.",
		"flame_duration": 125.0,
		"explorer_cell": Vector2i(0, 5),
		"walls": [
			Vector2i(4, 1), Vector2i(4, 2), Vector2i(4, 4), Vector2i(4, 5),
		],
		"emitters": [
			{"cell": Vector2i(0, 1), "angle_deg": 0.0, "beam_count": 1},
		],
		"mirrors": [
			{"cell": Vector2i(2, 1), "type": "plane", "angle_deg": 90.0, "fixed": true},
			{"cell": Vector2i(9, 3), "type": "convex", "angle_deg": 135.0, "fixed": true},
		],
		"handheld": [
			{"type": "plane", "label": "Plane Mirror"},
		],
		"pedestals": [Vector2i(2, 3)],
		"beacons": [
			{"cell": Vector2i(5, 1), "requires_focus": false},
			{"cell": Vector2i(5, 5), "requires_focus": false},
		],
		"echo_glasses": [],
		"wisps": [],
	},
	{
		"id": 4,
		"roman": "IV",
		"name": "Veil of Shadow Wisps",
		"subtitle": "Drifting Shadow Wisps & Echo Glass Ghost Paths",
		"hint_desktop": "Shadow Wisps absorb light! Route beams around their patrol paths—Echo Glass leaves a faint ghost trail to visualize tricky angles.",
		"hint_touch": "Shadow Wisps absorb light! Route around them—Echo Glass leaves a ghost trail to help aim.",
		"flame_duration": 135.0,
		"explorer_cell": Vector2i(0, 2),
		"walls": [
			Vector2i(5, 5), Vector2i(8, 3),
		],
		"emitters": [
			{"cell": Vector2i(0, 5), "angle_deg": 0.0, "beam_count": 1},
		],
		"mirrors": [
			{"cell": Vector2i(2, 5), "type": "plane", "angle_deg": 195.0, "fixed": true},
			{"cell": Vector2i(2, 1), "type": "plane", "angle_deg": 90.0, "fixed": true},
			{"cell": Vector2i(10, 1), "type": "plane", "angle_deg": 180.0, "fixed": true},
		],
		"handheld": [
			{"type": "plane", "label": "Plane Mirror"},
		],
		"pedestals": [Vector2i(10, 6)],
		"beacons": [
			{"cell": Vector2i(7, 1), "requires_focus": false},
			{"cell": Vector2i(6, 6), "requires_focus": false},
		],
		"echo_glasses": [
			{"cell": Vector2i(4, 1), "angle_deg": 0.0},
			{"cell": Vector2i(10, 3), "angle_deg": 90.0},
		],
		"wisps": [
			{"start_cell": Vector2(4.0, 2.6), "end_cell": Vector2(7.5, 2.6), "speed": 1.15, "phase": 0.0},
			{"start_cell": Vector2(5.0, 4.4), "end_cell": Vector2(8.5, 4.4), "speed": 0.95, "phase": 1.8},
		],
	},
	{
		"id": 5,
		"roman": "V",
		"name": "Heart of the Mirror Temple",
		"subtitle": "Grand Finale • Plane, Concave, Convex, Echo Glass & Shadow Wisp",
		"hint_desktop": "Focus the upper 3-ray beam onto the Focal Crystal and place your Convex Mirror to ignite both Twin Sensors.",
		"hint_touch": "Focus the upper sunbeam onto the Focal Crystal and place your Convex Reflector to ignite both Twin Sensors.",
		"flame_duration": 150.0,
		"explorer_cell": Vector2i(0, 6),
		"walls": [
			Vector2i(5, 1), Vector2i(8, 5),
		],
		"emitters": [
			{"cell": Vector2i(0, 1), "angle_deg": 0.0, "beam_count": 3},
			{"cell": Vector2i(0, 4), "angle_deg": 0.0, "beam_count": 1},
		],
		"mirrors": [
			{"cell": Vector2i(2, 1), "type": "plane", "angle_deg": 180.0, "fixed": true},
			{"cell": Vector2i(2, 0), "type": "plane", "angle_deg": 90.0, "fixed": true},
			{"cell": Vector2i(10, 0), "type": "concave", "angle_deg": 180.0, "fixed": true},
		],
		"handheld": [
			{"type": "convex", "label": "Convex Mirror"},
		],
		"pedestals": [Vector2i(6, 4)],
		"beacons": [
			{"cell": Vector2i(10, 3), "requires_focus": true},
			{"cell": Vector2i(2, 2), "requires_focus": false},
			{"cell": Vector2i(2, 6), "requires_focus": false},
		],
		"echo_glasses": [
			{"cell": Vector2i(6, 0), "angle_deg": 0.0},
			{"cell": Vector2i(3, 4), "angle_deg": 0.0},
		],
		"wisps": [
			{"start_cell": Vector2(5.2, 2.0), "end_cell": Vector2(8.2, 2.0), "speed": 1.1, "phase": 0.4},
		],
	},
]


func _ready() -> void:
	_load_progress()
	_unsub_auto_save = PillowfortStorage.on_auto_save(func(_reason: String) -> Dictionary:
		return {SAVE_KEY: _serialize_progress()}
	, {"intervalMs": 15000})


func _exit_tree() -> void:
	if _unsub_auto_save.is_valid():
		_unsub_auto_save.call()


func cell_to_world(cell: Vector2) -> Vector2:
	return BOARD_ORIGIN + Vector2((cell.x + 0.5) * TILE_SIZE, (cell.y + 0.5) * TILE_SIZE)


func world_to_cell(world_pos: Vector2) -> Vector2i:
	var local: Vector2 = world_pos - BOARD_ORIGIN
	return Vector2i(int(floor(local.x / TILE_SIZE)), int(floor(local.y / TILE_SIZE)))


func is_cell_in_bounds(cell: Vector2i) -> bool:
	return cell.x >= 0 and cell.x < GRID_COLS and cell.y >= 0 and cell.y < GRID_ROWS


func is_touch_device() -> bool:
	return DisplayServer.is_touchscreen_available() or OS.has_feature("web_android") or OS.has_feature("web_ios")


func get_level(index: int) -> Dictionary:
	var clamped := clampi(index, 0, LEVELS.size() - 1)
	return LEVELS[clamped]


func mark_level_completed(index: int, flame_ratio: float) -> void:
	if not completed_levels.has(index):
		completed_levels.append(index)
	unlocked_level = maxi(unlocked_level, mini(index + 1, LEVELS.size() - 1))
	var key := str(index)
	var prev_best := float(best_flames.get(key, 0.0))
	best_flames[key] = maxf(prev_best, clampf(flame_ratio, 0.0, 1.0))
	PillowfortStorage.set_value(SAVE_KEY, _serialize_progress())


func _serialize_progress() -> Dictionary:
	return {
		"schemaVersion": 1,
		"unlockedLevel": unlocked_level,
		"completedLevels": completed_levels.duplicate(),
		"bestFlames": best_flames.duplicate(),
	}


func _load_progress() -> void:
	var res: Dictionary = await PillowfortStorage.get_value(SAVE_KEY, null)
	if res.get("ok", false) and res.get("data") is Dictionary:
		var raw: Dictionary = res["data"]
		var u_val: Variant = raw.get("unlockedLevel", 0)
		if u_val is int or u_val is float:
			unlocked_level = clampi(int(u_val), 0, LEVELS.size() - 1)
		if raw.get("completedLevels") is Array:
			completed_levels = []
			for item in raw["completedLevels"]:
				if item is int or item is float:
					var idx := int(item)
					if idx >= 0 and idx < LEVELS.size() and not completed_levels.has(idx):
						completed_levels.append(idx)
		if raw.get("bestFlames") is Dictionary:
			best_flames = raw["bestFlames"].duplicate()
	save_loaded = true


func get_bold_font() -> FontVariation:
	if _font_bold == null:
		_font_bold = _make_font("res://assets/fonts/Spectral-Bold.ttf")
	return _font_bold


func get_regular_font() -> FontVariation:
	if _font_regular == null:
		_font_regular = _make_font("res://assets/fonts/Spectral-Regular.ttf")
	return _font_regular


func _make_font(ttf_path: String) -> FontVariation:
	var fv := FontVariation.new()
	if ResourceLoader.exists(ttf_path):
		fv.base_font = load(ttf_path)
	var fallbacks: Array[Font] = []
	if ResourceLoader.exists("res://assets/fonts/NotoSans-Bold.ttf"):
		fallbacks.append(load("res://assets/fonts/NotoSans-Bold.ttf"))
	if ResourceLoader.exists("res://assets/fonts/NotoSansSymbols2-Regular.ttf"):
		fallbacks.append(load("res://assets/fonts/NotoSansSymbols2-Regular.ttf"))
	if ResourceLoader.exists("res://assets/fonts/NotoEmoji-Regular.ttf"):
		fallbacks.append(load("res://assets/fonts/NotoEmoji-Regular.ttf"))
	fv.fallbacks = fallbacks
	return fv


func get_temple_theme() -> Theme:
	if _cached_theme != null:
		return _cached_theme
	var theme := Theme.new()
	var bold := get_bold_font()
	var reg := get_regular_font()
	var touch := is_touch_device()

	theme.default_font = reg
	theme.default_font_size = 22 if touch else 17

	# Panel style: deep weathered temple slate with burnished gold trim
	var panel_sb := StyleBoxFlat.new()
	panel_sb.bg_color = Color(0.09, 0.08, 0.07, 0.90)
	panel_sb.border_color = Color(0.76, 0.58, 0.25, 0.85)
	panel_sb.set_border_width_all(2)
	panel_sb.set_corner_radius_all(10)
	panel_sb.content_margin_left = 16
	panel_sb.content_margin_right = 16
	panel_sb.content_margin_top = 12
	panel_sb.content_margin_bottom = 12
	panel_sb.shadow_color = Color(0.0, 0.0, 0.0, 0.45)
	panel_sb.shadow_size = 6
	theme.set_stylebox("panel", "PanelContainer", panel_sb)

	# Button styles
	var btn_normal := StyleBoxFlat.new()
	btn_normal.bg_color = Color(0.16, 0.13, 0.10, 0.94)
	btn_normal.border_color = Color(0.78, 0.60, 0.27, 0.90)
	btn_normal.set_border_width_all(2)
	btn_normal.set_corner_radius_all(8)
	btn_normal.content_margin_left = 16
	btn_normal.content_margin_right = 16
	btn_normal.content_margin_top = 8
	btn_normal.content_margin_bottom = 8

	var btn_hover := btn_normal.duplicate()
	btn_hover.bg_color = Color(0.24, 0.19, 0.13, 0.98)
	btn_hover.border_color = Color(0.98, 0.82, 0.40, 1.0)

	var btn_pressed := btn_normal.duplicate()
	btn_pressed.bg_color = Color(0.32, 0.24, 0.13, 1.0)
	btn_pressed.border_color = Color(1.0, 0.88, 0.52, 1.0)

	var btn_disabled := btn_normal.duplicate()
	btn_disabled.bg_color = Color(0.10, 0.09, 0.08, 0.65)
	btn_disabled.border_color = Color(0.42, 0.36, 0.28, 0.5)

	theme.set_stylebox("normal", "Button", btn_normal)
	theme.set_stylebox("hover", "Button", btn_hover)
	theme.set_stylebox("pressed", "Button", btn_pressed)
	theme.set_stylebox("focus", "Button", btn_hover)
	theme.set_stylebox("disabled", "Button", btn_disabled)
	theme.set_font("font", "Button", bold)
	theme.set_font_size("font_size", "Button", 24 if touch else 18)
	theme.set_color("font_color", "Button", Color(0.98, 0.92, 0.78))
	theme.set_color("font_hover_color", "Button", Color(1.0, 0.97, 0.86))
	theme.set_color("font_pressed_color", "Button", Color(1.0, 0.90, 0.55))
	theme.set_color("font_disabled_color", "Button", Color(0.55, 0.50, 0.44))

	# ProgressBar (Temple Flame meter)
	var pb_bg := StyleBoxFlat.new()
	pb_bg.bg_color = Color(0.11, 0.09, 0.08, 0.95)
	pb_bg.border_color = Color(0.68, 0.51, 0.22, 0.85)
	pb_bg.set_border_width_all(2)
	pb_bg.set_corner_radius_all(6)

	var pb_fill := StyleBoxFlat.new()
	pb_fill.bg_color = Color(0.98, 0.74, 0.22, 1.0)
	pb_fill.set_corner_radius_all(4)

	theme.set_stylebox("background", "ProgressBar", pb_bg)
	theme.set_stylebox("fill", "ProgressBar", pb_fill)

	# Labels
	theme.set_color("font_color", "Label", Color(0.96, 0.91, 0.80))
	theme.set_color("font_outline_color", "Label", Color(0.05, 0.04, 0.03, 0.90))
	theme.set_constant("outline_size", "Label", 3)

	_cached_theme = theme
	return _cached_theme
