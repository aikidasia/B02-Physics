extends Node

const WAVE_SPEED_COEFF: float = 22.0
const MIN_LENGTH: float = 0.40
const MAX_LENGTH: float = 1.00
const MIN_TENSION: float = 25.0
const MAX_TENSION: float = 160.0
const MIN_FREQ: float = 80.0
const MAX_FREQ: float = 600.0
const BASE_AUDIO_FREQ: float = 220.0

const DEFAULT_SAVE: Dictionary = {
	"schemaVersion": 1,
	"unlockedLevel": 0,
	"completedLevels": [],
	"muted": false,
}

var levels: Array[Dictionary] = [
	{
		"index": 0,
		"name": "The Fundamental",
		"subtitle": "1st Harmonic (n = 1)",
		"target_n": 1,
		"target_freq": 157.0,
		"freq_tolerance": 10.0,
		"start_length": 0.70,
		"start_tension": 100.0,
		"start_freq": 110.0,
		"cool_time": 65.0,
		"hint": "Pluck & drive the string, then sweep Driving Frequency up until one giant standing-wave loop glows at f1 = v / 2L.",
		"allow_lt_hint": "Bridge & tension are already set for 157 Hz — focus on Driving Frequency!",
	},
	{
		"index": 1,
		"name": "The Octave Node",
		"subtitle": "2nd Harmonic (n = 2)",
		"target_n": 2,
		"target_freq": 338.0,
		"freq_tolerance": 11.0,
		"start_length": 0.65,
		"start_tension": 100.0,
		"start_freq": 200.0,
		"cool_time": 60.0,
		"hint": "Equip the Stethoscope to reveal the central node! Drive at double the fundamental (f2 = 2v / 2L) to form two bright loops.",
		"allow_lt_hint": "Look for 2 antinode loops and 1 sparkling node in the center.",
	},
	{
		"index": 2,
		"name": "Triple Resonance",
		"subtitle": "3rd Harmonic (n = 3)",
		"target_n": 3,
		"target_freq": 413.0,
		"freq_tolerance": 12.0,
		"start_length": 0.80,
		"start_tension": 100.0,
		"start_freq": 260.0,
		"cool_time": 55.0,
		"hint": "Align three shimmering loops and two interior nodes at f3 = 3v / 2L before the glass lock hardens.",
		"allow_lt_hint": "Three loops — watch the Stethoscope markers lock into thirds!",
	},
	{
		"index": 3,
		"name": "Bridge & Tension Craft",
		"subtitle": "2nd Harmonic · Custom Tuning",
		"target_n": 2,
		"target_freq": 300.0,
		"freq_tolerance": 11.0,
		"start_length": 0.90,
		"start_tension": 64.0,
		"start_freq": 220.0,
		"cool_time": 55.0,
		"hint": "This crystal shatters only at 300 Hz in the 2nd Harmonic (n = 2). Slide the Bridge (L) or turn Tension (T) so f2 = v / L = 300 Hz!",
		"allow_lt_hint": "Try shortening Length L or raising Tension T until f2 hits 300 Hz.",
	},
	{
		"index": 4,
		"name": "Master Luthier's Crystal",
		"subtitle": "3rd Harmonic · Precision Lock",
		"target_n": 3,
		"target_freq": 450.0,
		"freq_tolerance": 11.0,
		"start_length": 0.95,
		"start_tension": 55.0,
		"start_freq": 240.0,
		"cool_time": 50.0,
		"hint": "Tune Length L and Tension T so the 3rd Harmonic sits right at 450 Hz (f3 = 3v / 2L), then drive the string to shatter the crystal!",
		"allow_lt_hint": "Combine Bridge Length, Tension, and Driving Frequency before it cools!",
	},
]

var unlocked_level: int = 0
var completed_levels: Array = []
var muted: bool = false

var font_display: FontVariation
var font_body: FontVariation
var font_mono: FontVariation
var ui_theme: Theme


func _ready() -> void:
	_build_fonts_and_theme()
	_load_progress()


func compute_wave_speed(tension: float) -> float:
	return WAVE_SPEED_COEFF * sqrt(maxf(tension, 1.0))


func compute_harmonic_freq(n: int, length_m: float, tension: float) -> float:
	var v: float = compute_wave_speed(tension)
	return (float(n) * v) / (2.0 * maxf(length_m, 0.1))


func evaluate_resonance(driving_freq: float, length_m: float, tension: float) -> Dictionary:
	var best_n: int = 1
	var best_r: float = 0.0
	var freqs: Array[float] = []
	for n in range(1, 4):
		var fn: float = compute_harmonic_freq(n, length_m, tension)
		freqs.append(fn)
		var gamma: float = maxf(6.0, 0.036 * fn)
		var diff: float = (driving_freq - fn) / gamma
		var r: float = 1.0 / (1.0 + diff * diff)
		if r > best_r:
			best_r = r
			best_n = n
	return {
		"resonance": best_r,
		"dominant_n": best_n,
		"harmonics": freqs,
		"wave_speed": compute_wave_speed(tension),
	}


func get_level(idx: int) -> Dictionary:
	var clamped: int = clampi(idx, 0, levels.size() - 1)
	return levels[clamped]


func mark_level_complete(idx: int) -> void:
	if not completed_levels.has(idx):
		completed_levels.append(idx)
	if idx + 1 > unlocked_level and idx + 1 < levels.size():
		unlocked_level = idx + 1
	save_progress()


func save_progress() -> void:
	if PillowfortStorage == null:
		return
	var payload: Dictionary = {
		"schemaVersion": 1,
		"unlockedLevel": unlocked_level,
		"completedLevels": completed_levels.duplicate(),
		"muted": muted,
	}
	PillowfortStorage.set_value("luthier_progress", payload)


func _load_progress() -> void:
	if PillowfortStorage == null:
		return
	var res: Dictionary = await PillowfortStorage.get_value("luthier_progress", null)
	if not res.get("ok", false) or not (res.get("data") is Dictionary):
		return
	var raw: Dictionary = res["data"]
	var ul: Variant = raw.get("unlockedLevel", 0)
	if ul is int or ul is float:
		var f: float = float(ul)
		if not is_nan(f) and not is_inf(f):
			unlocked_level = clampi(int(f), 0, levels.size() - 1)
	var cl: Variant = raw.get("completedLevels", [])
	if cl is Array:
		completed_levels = cl.duplicate()
	muted = bool(raw.get("muted", false))


func _make_font(ttf_path: String) -> FontVariation:
	var fv := FontVariation.new()
	fv.base_font = load(ttf_path)
	fv.fallbacks = [
		load("res://assets/fonts/NotoSansSymbols2-Regular.ttf"),
		load("res://assets/fonts/NotoEmoji-Regular.ttf"),
	]
	return fv


func _build_fonts_and_theme() -> void:
	font_display = _make_font("res://assets/fonts/Spectral-Bold.ttf")
	font_body = _make_font("res://assets/fonts/Spectral-Regular.ttf")
	font_mono = _make_font("res://assets/fonts/SpaceMono-Bold.ttf")

	var t := Theme.new()
	t.default_font = font_body
	var is_touch: bool = DisplayServer.is_touchscreen_available()
	t.default_font_size = 20 if is_touch else 16

	# Warm mahogany & brass panel
	var panel_sb := StyleBoxFlat.new()
	panel_sb.bg_color = Color(0.15, 0.09, 0.05, 0.92)
	panel_sb.border_color = Color(0.76, 0.57, 0.27, 0.95)
	panel_sb.set_border_width_all(2)
	panel_sb.set_corner_radius_all(10)
	panel_sb.content_margin_left = 14
	panel_sb.content_margin_right = 14
	panel_sb.content_margin_top = 10
	panel_sb.content_margin_bottom = 10
	panel_sb.shadow_color = Color(0.0, 0.0, 0.0, 0.45)
	panel_sb.shadow_size = 6
	panel_sb.shadow_offset = Vector2(0, 3)
	t.set_stylebox("panel", "PanelContainer", panel_sb)

	# Brass buttons
	var btn_normal := StyleBoxFlat.new()
	btn_normal.bg_color = Color(0.28, 0.17, 0.09, 0.96)
	btn_normal.border_color = Color(0.82, 0.63, 0.30, 1.0)
	btn_normal.set_border_width_all(2)
	btn_normal.set_corner_radius_all(8)
	btn_normal.content_margin_left = 14
	btn_normal.content_margin_right = 14
	btn_normal.content_margin_top = 8
	btn_normal.content_margin_bottom = 8

	var btn_hover := btn_normal.duplicate()
	btn_hover.bg_color = Color(0.39, 0.24, 0.12, 1.0)
	btn_hover.border_color = Color(0.98, 0.80, 0.42, 1.0)

	var btn_pressed := btn_normal.duplicate()
	btn_pressed.bg_color = Color(0.55, 0.36, 0.14, 1.0)
	btn_pressed.border_color = Color(1.0, 0.88, 0.54, 1.0)

	var btn_disabled := btn_normal.duplicate()
	btn_disabled.bg_color = Color(0.18, 0.14, 0.11, 0.7)
	btn_disabled.border_color = Color(0.45, 0.38, 0.30, 0.6)

	t.set_stylebox("normal", "Button", btn_normal)
	t.set_stylebox("hover", "Button", btn_hover)
	t.set_stylebox("pressed", "Button", btn_pressed)
	t.set_stylebox("focus", "Button", btn_hover)
	t.set_stylebox("disabled", "Button", btn_disabled)
	t.set_font("font", "Button", font_display)
	t.set_color("font_color", "Button", Color(0.98, 0.92, 0.78))
	t.set_color("font_hover_color", "Button", Color(1.0, 0.97, 0.86))
	t.set_color("font_pressed_color", "Button", Color(1.0, 0.99, 0.92))

	# Labels
	t.set_color("font_color", "Label", Color(0.96, 0.90, 0.78))

	# HSlider styling
	var slider_bg := StyleBoxFlat.new()
	slider_bg.bg_color = Color(0.09, 0.05, 0.03, 0.95)
	slider_bg.border_color = Color(0.58, 0.43, 0.21, 0.85)
	slider_bg.set_border_width_all(1)
	slider_bg.set_corner_radius_all(4)
	slider_bg.content_margin_top = 5
	slider_bg.content_margin_bottom = 5

	var slider_fill := StyleBoxFlat.new()
	slider_fill.bg_color = Color(0.84, 0.62, 0.24, 1.0)
	slider_fill.set_corner_radius_all(4)

	t.set_stylebox("slider", "HSlider", slider_bg)
	t.set_stylebox("grabber_area", "HSlider", slider_fill)
	t.set_stylebox("grabber_area_highlight", "HSlider", slider_fill)

	# ProgressBar styling
	var pb_bg := StyleBoxFlat.new()
	pb_bg.bg_color = Color(0.09, 0.06, 0.04, 0.92)
	pb_bg.border_color = Color(0.62, 0.47, 0.24, 0.9)
	pb_bg.set_border_width_all(1)
	pb_bg.set_corner_radius_all(5)

	var pb_fill := StyleBoxFlat.new()
	pb_fill.bg_color = Color(0.92, 0.68, 0.25, 1.0)
	pb_fill.set_corner_radius_all(4)

	t.set_stylebox("background", "ProgressBar", pb_bg)
	t.set_stylebox("fill", "ProgressBar", pb_fill)

	ui_theme = t
