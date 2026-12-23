class_name UITheme
extends RefCounted
## Builds the cozy twilight storybook UI Theme with LilitaOne display + VarelaRound body fonts.

const DISPLAY_TTF := "res://assets/fonts/LilitaOne-Regular.ttf"
const BODY_TTF := "res://assets/fonts/VarelaRound-Regular.ttf"
const SYMBOLS_TTF := "res://assets/fonts/NotoSansSymbols2-Regular.ttf"
const EMOJI_TTF := "res://assets/fonts/NotoEmoji-Regular.ttf"

const COL_BG_PANEL := Color(0.09, 0.11, 0.19, 0.90)
const COL_BG_PANEL_WARM := Color(0.14, 0.14, 0.22, 0.94)
const COL_BORDER_COPPER := Color(0.84, 0.56, 0.29, 0.92)
const COL_BORDER_GOLD := Color(1.0, 0.84, 0.42, 0.95)
const COL_BTN_NORMAL := Color(0.17, 0.20, 0.32, 0.95)
const COL_BTN_HOVER := Color(0.24, 0.28, 0.44, 0.98)
const COL_BTN_PRESSED := Color(0.76, 0.48, 0.22, 0.98)
const COL_BTN_GOLD := Color(0.86, 0.58, 0.22, 0.98)
const COL_BTN_GOLD_HOVER := Color(0.95, 0.68, 0.28, 1.0)
const COL_TEXT_CREAM := Color(0.98, 0.95, 0.87, 1.0)
const COL_TEXT_GOLD := Color(1.0, 0.86, 0.46, 1.0)
const COL_TEXT_MUTED := Color(0.76, 0.80, 0.90, 1.0)


static func make_font(ttf_path: String) -> FontVariation:
	var fv := FontVariation.new()
	fv.base_font = load(ttf_path)
	var fallbacks: Array[Font] = []
	if ResourceLoader.exists(SYMBOLS_TTF):
		fallbacks.append(load(SYMBOLS_TTF))
	if ResourceLoader.exists(EMOJI_TTF):
		fallbacks.append(load(EMOJI_TTF))
	fv.fallbacks = fallbacks
	return fv


static func is_touch_device() -> bool:
	return DisplayServer.is_touchscreen_available() or OS.has_feature("web_android") or OS.has_feature("web_ios")


static func make_panel_style(bg: Color = COL_BG_PANEL, border: Color = COL_BORDER_COPPER, radius: int = 12, pad_h: int = 14, pad_v: int = 10) -> StyleBoxFlat:
	var sb := StyleBoxFlat.new()
	sb.bg_color = bg
	sb.border_color = border
	sb.set_border_width_all(2)
	sb.set_corner_radius_all(radius)
	sb.content_margin_left = pad_h
	sb.content_margin_right = pad_h
	sb.content_margin_top = pad_v
	sb.content_margin_bottom = pad_v
	sb.shadow_color = Color(0.02, 0.03, 0.08, 0.45)
	sb.shadow_size = 6
	sb.shadow_offset = Vector2(0, 3)
	return sb


static func make_button_style(bg: Color, border: Color, radius: int = 10, pad_h: int = 14, pad_v: int = 8) -> StyleBoxFlat:
	var sb := StyleBoxFlat.new()
	sb.bg_color = bg
	sb.border_color = border
	sb.set_border_width_all(2)
	sb.set_corner_radius_all(radius)
	sb.content_margin_left = pad_h
	sb.content_margin_right = pad_h
	sb.content_margin_top = pad_v
	sb.content_margin_bottom = pad_v
	return sb


static func create_theme() -> Theme:
	var t := Theme.new()
	var body_font := make_font(BODY_TTF)
	var display_font := make_font(DISPLAY_TTF)
	var touch := is_touch_device()

	t.default_font = body_font
	t.default_font_size = 22 if touch else 16

	t.set_font("font", "Label", body_font)
	t.set_color("font_color", "Label", COL_TEXT_CREAM)
	t.set_font_size("font_size", "Label", 22 if touch else 16)

	t.set_font("font", "Button", display_font)
	t.set_font_size("font_size", "Button", 26 if touch else 18)
	t.set_color("font_color", "Button", COL_TEXT_CREAM)
	t.set_color("font_hover_color", "Button", Color.WHITE)
	t.set_color("font_pressed_color", "Button", Color(0.12, 0.08, 0.04, 1.0))
	t.set_stylebox("normal", "Button", make_button_style(COL_BTN_NORMAL, COL_BORDER_COPPER))
	t.set_stylebox("hover", "Button", make_button_style(COL_BTN_HOVER, COL_BORDER_GOLD))
	t.set_stylebox("pressed", "Button", make_button_style(COL_BTN_PRESSED, COL_BORDER_GOLD))
	t.set_stylebox("disabled", "Button", make_button_style(Color(0.12, 0.14, 0.20, 0.65), Color(0.35, 0.38, 0.48, 0.5)))

	t.set_stylebox("panel", "PanelContainer", make_panel_style())

	var pb_bg := StyleBoxFlat.new()
	pb_bg.bg_color = Color(0.06, 0.08, 0.14, 0.95)
	pb_bg.border_color = COL_BORDER_COPPER
	pb_bg.set_border_width_all(2)
	pb_bg.set_corner_radius_all(8)
	var pb_fill := StyleBoxFlat.new()
	pb_fill.bg_color = Color(0.95, 0.72, 0.25, 1.0)
	pb_fill.set_corner_radius_all(6)
	t.set_stylebox("background", "ProgressBar", pb_bg)
	t.set_stylebox("fill", "ProgressBar", pb_fill)
	t.set_font("font", "ProgressBar", display_font)
	t.set_font_size("font_size", "ProgressBar", 18 if touch else 14)

	return t


static func style_primary_button(btn: Button) -> void:
	btn.add_theme_stylebox_override("normal", make_button_style(COL_BTN_GOLD, COL_BORDER_GOLD, 12, 20, 10))
	btn.add_theme_stylebox_override("hover", make_button_style(COL_BTN_GOLD_HOVER, Color.WHITE, 12, 20, 10))
	btn.add_theme_stylebox_override("pressed", make_button_style(Color(0.72, 0.45, 0.14, 1.0), COL_BORDER_GOLD, 12, 20, 10))
	btn.add_theme_color_override("font_color", Color(0.11, 0.08, 0.04, 1.0))
	btn.add_theme_color_override("font_hover_color", Color(0.08, 0.05, 0.02, 1.0))
	btn.add_theme_color_override("font_pressed_color", Color.WHITE)
	if is_touch_device():
		btn.custom_minimum_size = Vector2(maxf(btn.custom_minimum_size.x, 120.0), maxf(btn.custom_minimum_size.y, 64.0))
