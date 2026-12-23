class_name LabUITheme
extends RefCounted

## Builds a cohesive electronics lab Theme with ChakraPetch + SpaceMono fonts
## and seeded symbol fallbacks.

static var _cached_theme: Theme
static var _font_title: FontVariation
static var _font_body: FontVariation
static var _font_mono_bold: FontVariation
static var _font_mono: FontVariation

static func _make_font(ttf_path: String) -> FontVariation:
	var fv := FontVariation.new()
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

static func get_title_font() -> FontVariation:
	if _font_title == null:
		_font_title = _make_font("res://assets/fonts/ChakraPetch-Bold.ttf")
	return _font_title

static func get_body_font() -> FontVariation:
	if _font_body == null:
		_font_body = _make_font("res://assets/fonts/ChakraPetch-Regular.ttf")
	return _font_body

static func get_mono_bold_font() -> FontVariation:
	if _font_mono_bold == null:
		_font_mono_bold = _make_font("res://assets/fonts/SpaceMono-Bold.ttf")
	return _font_mono_bold

static func get_mono_font() -> FontVariation:
	if _font_mono == null:
		_font_mono = _make_font("res://assets/fonts/SpaceMono-Regular.ttf")
	return _font_mono

static func make_panel_style(bg: Color, border: Color, radius: int = 8, border_w: int = 2, pad_h: int = 12, pad_v: int = 8) -> StyleBoxFlat:
	var sb := StyleBoxFlat.new()
	sb.bg_color = bg
	sb.border_color = border
	sb.set_border_width_all(border_w)
	sb.set_corner_radius_all(radius)
	sb.content_margin_left = pad_h
	sb.content_margin_right = pad_h
	sb.content_margin_top = pad_v
	sb.content_margin_bottom = pad_v
	sb.shadow_color = Color(0.0, 0.0, 0.0, 0.35)
	sb.shadow_size = 4
	sb.shadow_offset = Vector2(0, 2)
	return sb

static func get_theme() -> Theme:
	if _cached_theme != null:
		return _cached_theme

	var t := Theme.new()
	var is_touch := DisplayServer.is_touchscreen_available()
	var base_size := 20 if is_touch else 16

	t.default_font = get_body_font()
	t.default_font_size = base_size

	# PanelContainer
	var panel_sb := make_panel_style(
		Color(0.09, 0.13, 0.17, 0.94),
		Color(0.24, 0.42, 0.52, 0.90),
		8, 2, 12, 8
	)
	t.set_stylebox("panel", "PanelContainer", panel_sb)

	# Buttons
	var btn_norm := make_panel_style(Color(0.14, 0.22, 0.29, 0.96), Color(0.32, 0.56, 0.68, 0.95), 7, 2, 14, 8)
	var btn_hover := make_panel_style(Color(0.19, 0.31, 0.40, 0.98), Color(0.45, 0.78, 0.92, 1.0), 7, 2, 14, 8)
	var btn_press := make_panel_style(Color(0.10, 0.18, 0.24, 1.0), Color(0.96, 0.72, 0.22, 1.0), 7, 2, 14, 8)
	var btn_dis := make_panel_style(Color(0.11, 0.14, 0.17, 0.7), Color(0.22, 0.28, 0.32, 0.5), 7, 1, 14, 8)

	t.set_stylebox("normal", "Button", btn_norm)
	t.set_stylebox("hover", "Button", btn_hover)
	t.set_stylebox("pressed", "Button", btn_press)
	t.set_stylebox("focus", "Button", btn_hover)
	t.set_stylebox("disabled", "Button", btn_dis)
	t.set_font("font", "Button", get_title_font())
	t.set_font_size("font_size", "Button", 18 if is_touch else 15)
	t.set_color("font_color", "Button", Color(0.94, 0.97, 0.99))
	t.set_color("font_hover_color", "Button", Color(1.0, 1.0, 1.0))
	t.set_color("font_pressed_color", "Button", Color(1.0, 0.88, 0.48))
	t.set_color("font_disabled_color", "Button", Color(0.55, 0.60, 0.65))

	# Labels
	t.set_font("font", "Label", get_body_font())
	t.set_color("font_color", "Label", Color(0.92, 0.96, 0.98))

	# ProgressBar
	var pb_bg := make_panel_style(Color(0.06, 0.09, 0.12, 0.95), Color(0.24, 0.38, 0.46, 0.9), 5, 1, 0, 0)
	pb_bg.shadow_size = 0
	var pb_fill := make_panel_style(Color(0.16, 0.80, 0.52, 0.95), Color(0.45, 0.98, 0.72, 1.0), 4, 1, 0, 0)
	pb_fill.shadow_size = 0
	t.set_stylebox("background", "ProgressBar", pb_bg)
	t.set_stylebox("fill", "ProgressBar", pb_fill)

	_cached_theme = t
	return _cached_theme
