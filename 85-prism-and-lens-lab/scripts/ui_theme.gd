class_name LabUITheme
extends RefCounted

const COL_BG_PANEL := Color(0.08, 0.12, 0.18, 0.94)
const COL_BG_CARD := Color(0.11, 0.16, 0.24, 0.95)
const COL_BRASS := Color(0.84, 0.67, 0.34, 1.0)
const COL_BRASS_BRIGHT := Color(0.96, 0.81, 0.48, 1.0)
const COL_BRASS_DARK := Color(0.45, 0.34, 0.16, 1.0)
const COL_CYAN_GLOW := Color(0.45, 0.88, 1.0, 1.0)
const COL_TEXT_PRIMARY := Color(0.96, 0.94, 0.88, 1.0)
const COL_TEXT_MUTED := Color(0.75, 0.80, 0.86, 1.0)
const COL_SUCCESS := Color(0.38, 0.92, 0.62, 1.0)

static func is_touch() -> bool:
	return DisplayServer.is_touchscreen_available() or OS.has_feature("web_android") or OS.has_feature("web_ios")

static func make_font(ttf_path: String) -> FontVariation:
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

static func make_display_font() -> FontVariation:
	return make_font("res://assets/fonts/Spectral-Bold.ttf")

static func make_body_font() -> FontVariation:
	return make_font("res://assets/fonts/VarelaRound-Regular.ttf")

static func make_panel_style(bg: Color = COL_BG_PANEL, border: Color = COL_BRASS, radius: int = 10, border_w: int = 2, pad_h: int = 14, pad_v: int = 10) -> StyleBoxFlat:
	var sb := StyleBoxFlat.new()
	sb.bg_color = bg
	sb.border_color = border
	sb.border_width_left = border_w
	sb.border_width_right = border_w
	sb.border_width_top = border_w
	sb.border_width_bottom = border_w
	sb.corner_radius_top_left = radius
	sb.corner_radius_top_right = radius
	sb.corner_radius_bottom_left = radius
	sb.corner_radius_bottom_right = radius
	sb.content_margin_left = pad_h
	sb.content_margin_right = pad_h
	sb.content_margin_top = pad_v
	sb.content_margin_bottom = pad_v
	sb.shadow_color = Color(0.0, 0.0, 0.0, 0.35)
	sb.shadow_size = 6
	sb.shadow_offset = Vector2(0, 3)
	return sb

static func make_button_style(bg: Color, border: Color, radius: int = 8, pad_h: int = 14, pad_v: int = 8) -> StyleBoxFlat:
	return make_panel_style(bg, border, radius, 2, pad_h, pad_v)

static func build_theme() -> Theme:
	var theme := Theme.new()
	var body_font := make_body_font()
	var display_font := make_display_font()
	var touch := is_touch()

	theme.default_font = body_font
	theme.default_font_size = 20 if touch else 16

	theme.set_font("font", "Button", display_font)
	theme.set_font_size("font_size", "Button", 22 if touch else 17)
	theme.set_color("font_color", "Button", COL_TEXT_PRIMARY)
	theme.set_color("font_hover_color", "Button", Color(1.0, 0.98, 0.90, 1.0))
	theme.set_color("font_pressed_color", "Button", COL_BRASS_BRIGHT)
	theme.set_color("font_disabled_color", "Button", Color(0.55, 0.58, 0.62, 0.7))

	theme.set_stylebox("normal", "Button", make_button_style(Color(0.14, 0.21, 0.31, 0.95), COL_BRASS))
	theme.set_stylebox("hover", "Button", make_button_style(Color(0.20, 0.29, 0.42, 0.98), COL_BRASS_BRIGHT))
	theme.set_stylebox("pressed", "Button", make_button_style(Color(0.10, 0.15, 0.23, 0.98), COL_CYAN_GLOW))
	theme.set_stylebox("disabled", "Button", make_button_style(Color(0.09, 0.12, 0.16, 0.7), COL_BRASS_DARK))

	theme.set_stylebox("panel", "PanelContainer", make_panel_style())

	theme.set_color("font_color", "Label", COL_TEXT_PRIMARY)
	theme.set_font("font", "Label", body_font)

	var pb_bg := make_panel_style(Color(0.06, 0.09, 0.14, 0.95), COL_BRASS_DARK, 6, 1, 2, 2)
	var pb_fill := make_panel_style(COL_SUCCESS, COL_BRASS_BRIGHT, 5, 0, 2, 2)
	theme.set_stylebox("background", "ProgressBar", pb_bg)
	theme.set_stylebox("fill", "ProgressBar", pb_fill)

	return theme
