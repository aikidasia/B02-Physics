class_name UITheme
extends RefCounted

## Builds a dramatic dark-theater console Theme with brass accents and touch-aware sizing.

const COL_BG_DARK := Color(0.06, 0.055, 0.08, 0.96)
const COL_PANEL := Color(0.09, 0.085, 0.12, 0.94)
const COL_PANEL_ALT := Color(0.13, 0.12, 0.17, 0.95)
const COL_BRASS := Color(0.76, 0.61, 0.30, 1.0)
const COL_BRASS_DIM := Color(0.45, 0.37, 0.20, 0.85)
const COL_CRIMSON := Color(0.68, 0.14, 0.20, 1.0)
const COL_EMERALD := Color(0.14, 0.68, 0.38, 1.0)
const COL_TEXT := Color(0.95, 0.93, 0.88, 1.0)
const COL_MUTED := Color(0.68, 0.66, 0.72, 1.0)


static func is_touch() -> bool:
	return DisplayServer.is_touchscreen_available() or OS.has_feature("web_android") or OS.has_feature("web_ios")


static func make_panel_style(bg: Color = COL_PANEL, border: Color = COL_BRASS_DIM, radius: int = 8, pad_h: int = 12, pad_v: int = 10) -> StyleBoxFlat:
	var sb := StyleBoxFlat.new()
	sb.bg_color = bg
	sb.border_color = border
	sb.set_border_width_all(2)
	sb.set_corner_radius_all(radius)
	sb.content_margin_left = pad_h
	sb.content_margin_right = pad_h
	sb.content_margin_top = pad_v
	sb.content_margin_bottom = pad_v
	sb.shadow_color = Color(0, 0, 0, 0.45)
	sb.shadow_size = 4
	sb.shadow_offset = Vector2(0, 2)
	return sb


static func make_button_style(bg: Color, border: Color, radius: int = 6, pad_h: int = 12, pad_v: int = 8) -> StyleBoxFlat:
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


static func build_theme() -> Theme:
	var t := Theme.new()
	var f_body: Font = load("res://assets/fonts/font_body.tres")
	var f_head: Font = load("res://assets/fonts/font_heading.tres")

	t.default_font = f_body
	t.default_font_size = 20 if is_touch() else 15

	# Panels
	t.set_stylebox("panel", "PanelContainer", make_panel_style())

	# Buttons
	t.set_font("font", "Button", f_head)
	t.set_font_size("font_size", "Button", 20 if is_touch() else 15)
	t.set_color("font_color", "Button", COL_TEXT)
	t.set_color("font_hover_color", "Button", Color(1.0, 0.96, 0.82, 1.0))
	t.set_color("font_pressed_color", "Button", Color(1.0, 0.90, 0.62, 1.0))
	t.set_color("font_disabled_color", "Button", Color(0.45, 0.44, 0.48, 0.7))

	t.set_stylebox("normal", "Button", make_button_style(Color(0.15, 0.14, 0.20, 0.96), COL_BRASS_DIM))
	t.set_stylebox("hover", "Button", make_button_style(Color(0.22, 0.20, 0.29, 0.98), COL_BRASS))
	t.set_stylebox("pressed", "Button", make_button_style(Color(0.28, 0.23, 0.16, 1.0), Color(0.95, 0.78, 0.36, 1.0)))
	t.set_stylebox("disabled", "Button", make_button_style(Color(0.10, 0.10, 0.12, 0.65), Color(0.25, 0.25, 0.28, 0.5)))

	# Labels
	t.set_color("font_color", "Label", COL_TEXT)
	t.set_color("font_outline_color", "Label", Color(0, 0, 0, 0.85))

	# ProgressBar
	var pb_bg := StyleBoxFlat.new()
	pb_bg.bg_color = Color(0.05, 0.05, 0.08, 0.9)
	pb_bg.border_color = COL_BRASS_DIM
	pb_bg.set_border_width_all(1)
	pb_bg.set_corner_radius_all(4)
	t.set_stylebox("background", "ProgressBar", pb_bg)

	var pb_fill := StyleBoxFlat.new()
	pb_fill.bg_color = COL_BRASS
	pb_fill.set_corner_radius_all(3)
	t.set_stylebox("fill", "ProgressBar", pb_fill)

	# VSlider (Catwalk Dimmer Faders)
	var vs_bg := StyleBoxFlat.new()
	vs_bg.bg_color = Color(0.05, 0.05, 0.08, 0.95)
	vs_bg.border_color = COL_BRASS_DIM
	vs_bg.set_border_width_all(1)
	vs_bg.set_corner_radius_all(5)
	vs_bg.content_margin_left = 6
	vs_bg.content_margin_right = 6
	t.set_stylebox("slider", "VSlider", vs_bg)

	var vs_fill := StyleBoxFlat.new()
	vs_fill.bg_color = Color(0.88, 0.72, 0.34, 0.85)
	vs_fill.set_corner_radius_all(4)
	t.set_stylebox("grabber_area", "VSlider", vs_fill)
	t.set_stylebox("grabber_area_highlight", "VSlider", vs_fill)

	return t


static func style_primary_button(btn: Button, accent: Color = COL_BRASS) -> void:
	btn.add_theme_stylebox_override("normal", make_button_style(accent.darkened(0.45), accent, 8, 16, 10))
	btn.add_theme_stylebox_override("hover", make_button_style(accent.darkened(0.28), accent.lightened(0.2), 8, 16, 10))
	btn.add_theme_stylebox_override("pressed", make_button_style(accent.darkened(0.15), Color.WHITE, 8, 16, 10))
	btn.add_theme_color_override("font_color", Color(1.0, 0.98, 0.92, 1.0))
