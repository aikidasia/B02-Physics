class_name GameHUD
extends CanvasLayer

## Architectural HUD, Title Briefing, Pause, and Tipping Failure Analysis UI.

signal start_game_pressed
signal restart_game_pressed
signal drop_button_pressed
signal flip_button_pressed
signal ballast_button_pressed
signal mute_toggled(is_muted: bool)
signal pause_toggled

var _font_bold: FontVariation
var _font_regular: FontVariation
var _is_touch: bool = false

# HUD labels & controls
var _hud_root: MarginContainer
var _height_label: Label
var _best_label: Label
var _milestone_bar: ProgressBar
var _stability_label: Label
var _coins_label: Label
var _seismic_panel: PanelContainer
var _seismic_label: Label
var _wind_label: Label
var _pod_name_label: Label
var _pod_stats_label: Label
var _ballast_btn: Button
var _flip_btn: Button
var _drop_btn: Button
var _mute_btn: Button
var _controls_hint_label: Label

# Modal overlays
var _modal_layer: CanvasLayer
var _title_overlay: Control
var _gameover_overlay: Control
var _pause_overlay: Control
var _go_reason_label: Label
var _go_stats_label: Label
var _title_best_label: Label


func _ready() -> void:
	layer = 10
	_is_touch = DisplayServer.is_touchscreen_available() or OS.has_feature("web_android") or OS.has_feature("web_ios")
	_font_bold = GameState.make_font("res://assets/fonts/ChakraPetch-Bold.ttf")
	_font_regular = GameState.make_font("res://assets/fonts/ChakraPetch-Regular.ttf")

	_build_hud()
	_build_modals()
	show_title()


func _make_panel_style(bg: Color, border: Color, radius: int = 10, pad_h: int = 14, pad_v: int = 10) -> StyleBoxFlat:
	var sb := StyleBoxFlat.new()
	sb.bg_color = bg
	sb.border_color = border
	sb.set_border_width_all(2)
	sb.set_corner_radius_all(radius)
	sb.content_margin_left = pad_h
	sb.content_margin_right = pad_h
	sb.content_margin_top = pad_v
	sb.content_margin_bottom = pad_v
	sb.shadow_color = Color(0.0, 0.0, 0.0, 0.35)
	sb.shadow_size = 6
	return sb


func _style_button(btn: Button, bg: Color, border: Color, font_sz: int, min_sz: Vector2 = Vector2.ZERO) -> void:
	btn.focus_mode = Control.FOCUS_NONE
	btn.add_theme_font_override("font", _font_bold)
	btn.add_theme_font_size_override("font_size", font_sz)
	btn.add_theme_color_override("font_color", Color(0.96, 0.98, 1.0))
	btn.add_theme_color_override("font_hover_color", Color(1.0, 1.0, 1.0))
	btn.add_theme_color_override("font_pressed_color", Color(0.88, 0.96, 1.0))
	btn.add_theme_color_override("font_disabled_color", Color(0.55, 0.62, 0.70))
	btn.add_theme_stylebox_override("normal", _make_panel_style(bg, border, 8, 14, 9))
	btn.add_theme_stylebox_override("hover", _make_panel_style(bg.lightened(0.12), border.lightened(0.18), 8, 14, 9))
	btn.add_theme_stylebox_override("pressed", _make_panel_style(bg.darkened(0.12), border, 8, 14, 9))
	btn.add_theme_stylebox_override("disabled", _make_panel_style(Color(0.12, 0.15, 0.20, 0.72), Color(0.28, 0.33, 0.40, 0.6), 8, 14, 9))
	if min_sz != Vector2.ZERO:
		btn.custom_minimum_size = min_sz


func _make_label(txt: String, sz: int, col: Color, bold: bool = true) -> Label:
	var lbl := Label.new()
	lbl.text = txt
	lbl.mouse_filter = Control.MOUSE_FILTER_IGNORE
	lbl.add_theme_font_override("font", _font_bold if bold else _font_regular)
	lbl.add_theme_font_size_override("font_size", sz)
	lbl.add_theme_color_override("font_color", col)
	lbl.add_theme_constant_override("outline_size", 2)
	lbl.add_theme_color_override("font_outline_color", Color(0.03, 0.05, 0.08, 0.85))
	return lbl


func _build_hud() -> void:
	_hud_root = MarginContainer.new()
	_hud_root.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	_hud_root.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_hud_root.add_theme_constant_override("margin_left", 18)
	_hud_root.add_theme_constant_override("margin_right", 18)
	_hud_root.add_theme_constant_override("margin_top", 14)
	_hud_root.add_theme_constant_override("margin_bottom", 14)
	add_child(_hud_root)

	var main_vbox := VBoxContainer.new()
	main_vbox.mouse_filter = Control.MOUSE_FILTER_IGNORE
	main_vbox.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	main_vbox.size_flags_vertical = Control.SIZE_EXPAND_FILL
	_hud_root.add_child(main_vbox)

	var stat_font_sz: int = 22 if _is_touch else 18
	var sub_font_sz: int = 16 if _is_touch else 13
	var btn_font_sz: int = 20 if _is_touch else 15

	# --- TOP TELEMETRY BAR ---
	var top_bar := HBoxContainer.new()
	top_bar.mouse_filter = Control.MOUSE_FILTER_IGNORE
	top_bar.add_theme_constant_override("separation", 12)
	main_vbox.add_child(top_bar)

	# 1. Height & Milestone Panel
	var height_panel := PanelContainer.new()
	height_panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	height_panel.add_theme_stylebox_override("panel", _make_panel_style(Color(0.07, 0.11, 0.17, 0.86), Color(0.24, 0.62, 0.86, 0.85), 10, 14, 8))
	top_bar.add_child(height_panel)

	var h_box := VBoxContainer.new()
	h_box.mouse_filter = Control.MOUSE_FILTER_IGNORE
	h_box.add_theme_constant_override("separation", 3)
	height_panel.add_child(h_box)

	var h_row := HBoxContainer.new()
	h_row.mouse_filter = Control.MOUSE_FILTER_IGNORE
	h_row.add_theme_constant_override("separation", 10)
	h_box.add_child(h_row)

	_height_label = _make_label("0.0m / 20m", stat_font_sz, Color(0.95, 0.98, 1.0), true)
	h_row.add_child(_height_label)
	_best_label = _make_label("BEST 0.0m", sub_font_sz, Color(0.62, 0.80, 0.96), false)
	_best_label.vertical_alignment = VERTICAL_ALIGNMENT_BOTTOM
	h_row.add_child(_best_label)

	_milestone_bar = ProgressBar.new()
	_milestone_bar.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_milestone_bar.custom_minimum_size = Vector2(180, 8)
	_milestone_bar.show_percentage = false
	_milestone_bar.max_value = 100.0
	_milestone_bar.value = 0.0
	var pb_bg := StyleBoxFlat.new()
	pb_bg.bg_color = Color(0.12, 0.17, 0.25, 0.95)
	pb_bg.set_corner_radius_all(4)
	var pb_fill := StyleBoxFlat.new()
	pb_fill.bg_color = Color(0.24, 0.88, 0.66)
	pb_fill.set_corner_radius_all(4)
	_milestone_bar.add_theme_stylebox_override("background", pb_bg)
	_milestone_bar.add_theme_stylebox_override("fill", pb_fill)
	h_box.add_child(_milestone_bar)

	# 2. Stability & Wind Panel
	var stab_panel := PanelContainer.new()
	stab_panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	stab_panel.add_theme_stylebox_override("panel", _make_panel_style(Color(0.07, 0.11, 0.17, 0.86), Color(0.22, 0.78, 0.62, 0.8), 10, 14, 8))
	top_bar.add_child(stab_panel)

	var s_box := VBoxContainer.new()
	s_box.mouse_filter = Control.MOUSE_FILTER_IGNORE
	s_box.add_theme_constant_override("separation", 2)
	stab_panel.add_child(s_box)
	_stability_label = _make_label("STABILITY: 100%", stat_font_sz - 2, Color(0.25, 0.96, 0.68), true)
	s_box.add_child(_stability_label)
	_wind_label = _make_label("WIND: CALM", sub_font_sz, Color(0.75, 0.86, 0.95), false)
	s_box.add_child(_wind_label)

	# 3. Seismic Plumb Sensor Panel
	_seismic_panel = PanelContainer.new()
	_seismic_panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_seismic_panel.add_theme_stylebox_override("panel", _make_panel_style(Color(0.07, 0.11, 0.17, 0.86), Color(0.42, 0.52, 0.65, 0.75), 10, 14, 8))
	top_bar.add_child(_seismic_panel)
	_seismic_label = _make_label("PLUMB SENSOR: CALM", stat_font_sz - 2, Color(0.74, 0.86, 0.96), true)
	_seismic_panel.add_child(_seismic_label)

	# Spacer
	var top_spacer := Control.new()
	top_spacer.mouse_filter = Control.MOUSE_FILTER_IGNORE
	top_spacer.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	top_bar.add_child(top_spacer)

	# 4. Repair Coins Panel
	var coin_panel := PanelContainer.new()
	coin_panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	coin_panel.add_theme_stylebox_override("panel", _make_panel_style(Color(0.11, 0.10, 0.08, 0.88), Color(0.95, 0.76, 0.22, 0.9), 10, 12, 8))
	top_bar.add_child(coin_panel)

	var c_row := HBoxContainer.new()
	c_row.mouse_filter = Control.MOUSE_FILTER_IGNORE
	c_row.add_theme_constant_override("separation", 8)
	coin_panel.add_child(c_row)

	var coin_icon := TextureRect.new()
	coin_icon.mouse_filter = Control.MOUSE_FILTER_IGNORE
	coin_icon.texture = load("res://assets/sprites/icon_coin.png")
	coin_icon.custom_minimum_size = Vector2(28, 28)
	coin_icon.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	coin_icon.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	c_row.add_child(coin_icon)

	_coins_label = _make_label("20", stat_font_sz, Color(1.0, 0.86, 0.28), true)
	c_row.add_child(_coins_label)

	# 5. Utility Buttons (Mute, Restart, Pause)
	var util_box := HBoxContainer.new()
	util_box.mouse_filter = Control.MOUSE_FILTER_PASS
	util_box.add_theme_constant_override("separation", 8)
	top_bar.add_child(util_box)

	var util_min: Vector2 = Vector2(64, 52) if _is_touch else Vector2(42, 38)
	_mute_btn = Button.new()
	_mute_btn.text = "SFX"
	_style_button(_mute_btn, Color(0.11, 0.16, 0.24, 0.88), Color(0.35, 0.48, 0.64), btn_font_sz - 1, util_min)
	_mute_btn.pressed.connect(func():
		GameState.muted = not GameState.muted
		_mute_btn.text = "MUTED" if GameState.muted else "SFX"
		mute_toggled.emit(GameState.muted)
	)
	util_box.add_child(_mute_btn)

	var restart_btn := Button.new()
	restart_btn.text = "RESET"
	_style_button(restart_btn, Color(0.16, 0.14, 0.20, 0.88), Color(0.68, 0.46, 0.34), btn_font_sz - 1, util_min)
	restart_btn.pressed.connect(func(): restart_game_pressed.emit())
	util_box.add_child(restart_btn)

	var pause_btn := Button.new()
	pause_btn.text = "II"
	_style_button(pause_btn, Color(0.11, 0.16, 0.24, 0.88), Color(0.35, 0.48, 0.64), btn_font_sz - 1, util_min)
	pause_btn.pressed.connect(func(): pause_toggled.emit())
	util_box.add_child(pause_btn)

	# Middle vertical spacer so bottom dock hugs the viewport bottom
	var mid_spacer := Control.new()
	mid_spacer.mouse_filter = Control.MOUSE_FILTER_IGNORE
	mid_spacer.size_flags_vertical = Control.SIZE_EXPAND_FILL
	main_vbox.add_child(mid_spacer)

	# --- BOTTOM TACTICAL DOCK ---
	var bottom_bar := HBoxContainer.new()
	bottom_bar.mouse_filter = Control.MOUSE_FILTER_IGNORE
	bottom_bar.add_theme_constant_override("separation", 12)
	bottom_bar.alignment = BoxContainer.ALIGNMENT_END
	main_vbox.add_child(bottom_bar)

	# Left: Active Pod Telemetry Card
	var pod_panel := PanelContainer.new()
	pod_panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	pod_panel.add_theme_stylebox_override("panel", _make_panel_style(Color(0.07, 0.11, 0.17, 0.88), Color(0.95, 0.56, 0.22, 0.85), 10, 14, 9))
	bottom_bar.add_child(pod_panel)

	var pod_vbox := VBoxContainer.new()
	pod_vbox.mouse_filter = Control.MOUSE_FILTER_IGNORE
	pod_vbox.add_theme_constant_override("separation", 2)
	pod_panel.add_child(pod_vbox)

	_pod_name_label = _make_label("Wide Cargo Container (5.2t)", stat_font_sz - 2, Color(0.98, 0.96, 0.92), true)
	pod_vbox.add_child(_pod_name_label)
	_pod_stats_label = _make_label("BALANCED • WIDE BASE", sub_font_sz, Color(1.0, 0.80, 0.42), false)
	pod_vbox.add_child(_pod_stats_label)

	# Center hint
	var bot_spacer := Control.new()
	bot_spacer.mouse_filter = Control.MOUSE_FILTER_IGNORE
	bot_spacer.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	bottom_bar.add_child(bot_spacer)

	var hint_pill := PanelContainer.new()
	hint_pill.mouse_filter = Control.MOUSE_FILTER_IGNORE
	hint_pill.size_flags_vertical = Control.SIZE_SHRINK_END
	hint_pill.add_theme_stylebox_override("panel", _make_panel_style(Color(0.05, 0.08, 0.13, 0.78), Color(0.26, 0.38, 0.50, 0.55), 8, 12, 6))
	bottom_bar.add_child(hint_pill)

	_controls_hint_label = _make_label(
		"DRAG TO AIM • TAP DROP OR FLIP" if _is_touch else "A/D OR DRAG: MOVE  •  SPACE/CLICK: DROP  •  F: FLIP  •  B: BALLAST",
		sub_font_sz,
		Color(0.88, 0.94, 1.0, 0.94),
		false
	)
	_controls_hint_label.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	hint_pill.add_child(_controls_hint_label)

	var bot_spacer2 := Control.new()
	bot_spacer2.mouse_filter = Control.MOUSE_FILTER_IGNORE
	bot_spacer2.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	bottom_bar.add_child(bot_spacer2)

	# Right: Action Controls (Ballast, Flip, Drop)
	var action_row := HBoxContainer.new()
	action_row.mouse_filter = Control.MOUSE_FILTER_PASS
	action_row.add_theme_constant_override("separation", 10)
	bottom_bar.add_child(action_row)

	var act_min: Vector2 = Vector2(104, 82) if _is_touch else Vector2(118, 46)

	_ballast_btn = Button.new()
	_ballast_btn.text = "BALLAST (40)"
	_style_button(_ballast_btn, Color(0.08, 0.24, 0.32, 0.92), Color(0.20, 0.92, 0.98), btn_font_sz, act_min)
	_ballast_btn.pressed.connect(func(): ballast_button_pressed.emit())
	action_row.add_child(_ballast_btn)

	_flip_btn = Button.new()
	_flip_btn.text = "FLIP [F]" if not _is_touch else "FLIP"
	_style_button(_flip_btn, Color(0.18, 0.20, 0.28, 0.92), Color(0.95, 0.78, 0.24), btn_font_sz, Vector2(88, 82) if _is_touch else Vector2(88, 46))
	_flip_btn.pressed.connect(func(): flip_button_pressed.emit())
	action_row.add_child(_flip_btn)

	_drop_btn = Button.new()
	_drop_btn.text = "DROP"
	_style_button(_drop_btn, Color(0.86, 0.34, 0.12, 0.95), Color(1.0, 0.72, 0.38), btn_font_sz + 2, Vector2(104, 82) if _is_touch else Vector2(98, 46))
	_drop_btn.pressed.connect(func(): drop_button_pressed.emit())
	action_row.add_child(_drop_btn)


func _build_modals() -> void:
	_modal_layer = CanvasLayer.new()
	_modal_layer.layer = 20
	_modal_layer.process_mode = Node.PROCESS_MODE_ALWAYS
	add_child(_modal_layer)

	# --- 1. TITLE BRIEFING OVERLAY ---
	_title_overlay = ColorRect.new()
	_title_overlay.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	_title_overlay.color = Color(0.04, 0.07, 0.12, 0.56)
	_modal_layer.add_child(_title_overlay)

	var t_center := CenterContainer.new()
	t_center.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	_title_overlay.add_child(t_center)

	var t_card := PanelContainer.new()
	t_card.custom_minimum_size = Vector2(560, 0)
	t_card.add_theme_stylebox_override("panel", _make_panel_style(Color(0.07, 0.11, 0.17, 0.94), Color(0.96, 0.52, 0.20, 0.95), 14, 28, 24))
	t_center.add_child(t_card)

	var t_box := VBoxContainer.new()
	t_box.add_theme_constant_override("separation", 14)
	t_card.add_child(t_box)

	var k_lbl := _make_label("MARS COLONY STRUCTURAL ENGINEERING", 14, Color(0.28, 0.88, 1.0), true)
	k_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	t_box.add_child(k_lbl)

	var title_lbl := _make_label("MARTIAN SKY TOWERS", 42, Color(1.0, 0.96, 0.90), true)
	title_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	t_box.add_child(title_lbl)

	var desc_lbl := _make_label(
		"Stack asymmetric shipping containers and Martian habitat pods into wind-resistant towers.\nKeep the glowing Center-of-Mass plumb line inside the Base of Support!",
		16,
		Color(0.84, 0.90, 0.96),
		false
	)
	desc_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	desc_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	t_box.add_child(desc_lbl)

	var tips_panel := PanelContainer.new()
	tips_panel.add_theme_stylebox_override("panel", _make_panel_style(Color(0.05, 0.08, 0.13, 0.85), Color(0.26, 0.42, 0.58, 0.7), 8, 16, 12))
	t_box.add_child(tips_panel)

	var tips_lbl := _make_label(
		"• Watch each pod's local CoM reticle — flip asymmetric pods [F] to counterbalance!\n• Plumb Sensor warns before Martian tremors: survive shakes to earn Repair Coins.\n• Spend 40 Coins on Heavy Ballast Pods [B] to anchor wide bases & lower CoM.",
		15,
		Color(0.88, 0.94, 1.0),
		false
	)
	tips_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	tips_panel.add_child(tips_lbl)

	_title_best_label = _make_label("BEST TOWER RECORD: 0.0m", 15, Color(1.0, 0.82, 0.30), true)
	_title_best_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	t_box.add_child(_title_best_label)

	var start_btn := Button.new()
	start_btn.text = "START CONSTRUCTION"
	_style_button(start_btn, Color(0.90, 0.38, 0.12, 0.98), Color(1.0, 0.78, 0.36), 22, Vector2(280, 56))
	start_btn.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	start_btn.pressed.connect(func(): start_game_pressed.emit())
	t_box.add_child(start_btn)

	# --- 2. GAME OVER / FAILURE ANALYSIS OVERLAY ---
	_gameover_overlay = ColorRect.new()
	_gameover_overlay.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	_gameover_overlay.color = Color(0.05, 0.04, 0.06, 0.65)
	_gameover_overlay.visible = false
	_modal_layer.add_child(_gameover_overlay)

	var g_center := CenterContainer.new()
	g_center.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	_gameover_overlay.add_child(g_center)

	var g_card := PanelContainer.new()
	g_card.custom_minimum_size = Vector2(520, 0)
	g_card.add_theme_stylebox_override("panel", _make_panel_style(Color(0.09, 0.10, 0.15, 0.96), Color(1.0, 0.32, 0.24, 0.95), 14, 26, 22))
	g_center.add_child(g_card)

	var g_box := VBoxContainer.new()
	g_box.add_theme_constant_override("separation", 14)
	g_card.add_child(g_box)

	var g_title := _make_label("TOWER TIPPED OVER!", 34, Color(1.0, 0.38, 0.28), true)
	g_title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	g_box.add_child(g_title)

	_go_reason_label = _make_label("Center of Mass crossed outside the base footprint.", 16, Color(0.98, 0.90, 0.84), false)
	_go_reason_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_go_reason_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	g_box.add_child(_go_reason_label)

	var g_stats_panel := PanelContainer.new()
	g_stats_panel.add_theme_stylebox_override("panel", _make_panel_style(Color(0.05, 0.08, 0.13, 0.9), Color(0.32, 0.45, 0.60, 0.7), 8, 16, 12))
	g_box.add_child(g_stats_panel)

	_go_stats_label = _make_label("Height: 0.0m  •  Pods: 0  •  Tremors Survived: 0", 17, Color(0.92, 0.96, 1.0), true)
	_go_stats_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_go_stats_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	g_stats_panel.add_child(_go_stats_label)

	var retry_btn := Button.new()
	retry_btn.text = "REBUILD TOWER"
	_style_button(retry_btn, Color(0.90, 0.38, 0.12, 0.98), Color(1.0, 0.78, 0.36), 21, Vector2(240, 54))
	retry_btn.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	retry_btn.pressed.connect(func(): restart_game_pressed.emit())
	g_box.add_child(retry_btn)

	# --- 3. PAUSE OVERLAY ---
	_pause_overlay = ColorRect.new()
	_pause_overlay.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	_pause_overlay.color = Color(0.03, 0.05, 0.09, 0.62)
	_pause_overlay.visible = false
	_modal_layer.add_child(_pause_overlay)

	var p_center := CenterContainer.new()
	p_center.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	_pause_overlay.add_child(p_center)

	var p_card := PanelContainer.new()
	p_card.custom_minimum_size = Vector2(360, 0)
	p_card.add_theme_stylebox_override("panel", _make_panel_style(Color(0.07, 0.11, 0.17, 0.96), Color(0.28, 0.78, 1.0, 0.9), 14, 24, 22))
	p_center.add_child(p_card)

	var p_box := VBoxContainer.new()
	p_box.add_theme_constant_override("separation", 14)
	p_card.add_child(p_box)

	var p_title := _make_label("CONSTRUCTION PAUSED", 26, Color(0.95, 0.98, 1.0), true)
	p_title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	p_box.add_child(p_title)

	var resume_btn := Button.new()
	resume_btn.text = "RESUME"
	_style_button(resume_btn, Color(0.16, 0.56, 0.42, 0.95), Color(0.32, 0.96, 0.72), 19, Vector2(210, 48))
	resume_btn.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	resume_btn.pressed.connect(func(): pause_toggled.emit())
	p_box.add_child(resume_btn)

	var p_restart_btn := Button.new()
	p_restart_btn.text = "RESTART TOWER"
	_style_button(p_restart_btn, Color(0.82, 0.36, 0.14, 0.95), Color(1.0, 0.72, 0.36), 18, Vector2(210, 46))
	p_restart_btn.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	p_restart_btn.pressed.connect(func(): restart_game_pressed.emit())
	p_box.add_child(p_restart_btn)


func show_title() -> void:
	_title_overlay.visible = true
	_gameover_overlay.visible = false
	_pause_overlay.visible = false
	_hud_root.visible = false
	_title_best_label.text = "BEST TOWER RECORD: %.1fm (%d PODS)" % [GameState.best_height_m, GameState.best_pods]


func show_playing() -> void:
	_title_overlay.visible = false
	_gameover_overlay.visible = false
	_pause_overlay.visible = false
	_hud_root.visible = true


func show_pause(is_paused: bool) -> void:
	_pause_overlay.visible = is_paused


func show_game_over(reason: String, height_m: float, pods_placed: int, tremors_survived: int) -> void:
	_gameover_overlay.visible = true
	_pause_overlay.visible = false
	_go_reason_label.text = reason
	_go_stats_label.text = "Peak Height: %.1fm   •   Pods Stacked: %d\nTremors Survived: %d   •   All-Time Best: %.1fm" % [
		height_m,
		pods_placed,
		tremors_survived,
		GameState.best_height_m,
	]


func update_telemetry(
	height_m: float,
	next_milestone_m: float,
	next_milestone_title: String,
	margin_ratio: float,
	coins: int,
	wind_strength: float,
	pod_def: Dictionary,
	pod_flipped: bool,
	ballast_active: bool
) -> void:
	_height_label.text = "%.1fm / %.0fm (%s)" % [height_m, next_milestone_m, next_milestone_title]
	_best_label.text = "BEST %.1fm" % maxf(height_m, GameState.best_height_m)
	_milestone_bar.value = clampf((height_m / maxf(1.0, next_milestone_m)) * 100.0, 0.0, 100.0)

	var pct: int = clampi(int(round(margin_ratio * 100.0)), 0, 100)
	if margin_ratio <= 0.0:
		_stability_label.text = "STABILITY: TIPPING!"
		_stability_label.add_theme_color_override("font_color", Color(1.0, 0.25, 0.22))
	elif margin_ratio < 0.22:
		_stability_label.text = "CRITICAL EDGE: %d%%" % pct
		_stability_label.add_theme_color_override("font_color", Color(1.0, 0.34, 0.24))
	elif margin_ratio < 0.48:
		_stability_label.text = "CAUTION: %d%%" % pct
		_stability_label.add_theme_color_override("font_color", Color(1.0, 0.80, 0.20))
	else:
		_stability_label.text = "STABLE: %d%%" % pct
		_stability_label.add_theme_color_override("font_color", Color(0.24, 0.96, 0.68))

	var wind_abs: float = absf(wind_strength)
	var wind_dir: String = "►" if wind_strength >= 0.0 else "◄"
	if wind_abs < 0.15:
		_wind_label.text = "WIND: CALM"
	else:
		_wind_label.text = "WIND: %s %.0f km/h" % [wind_dir, wind_abs * 42.0]

	_coins_label.text = str(coins)

	var pname: String = str(pod_def.get("name", "Module"))
	var pmass: float = float(pod_def.get("mass", 4.0))
	_pod_name_label.text = "%s (%.1ft)" % [pname, pmass]
	var tag: String = str(pod_def.get("short_tag", ""))
	if bool(pod_def.get("asymmetric", false)):
		var side_txt: String = "HEAVY RIGHT ►" if pod_flipped else "◄ HEAVY LEFT"
		_pod_stats_label.text = "%s  •  %s" % [tag, side_txt]
	else:
		_pod_stats_label.text = tag

	var can_buy: bool = coins >= GameState.BALLAST_COST and not ballast_active
	_ballast_btn.disabled = not can_buy
	_ballast_btn.text = "BALLAST LOADED" if ballast_active else "BALLAST (%d)" % GameState.BALLAST_COST
	_flip_btn.disabled = not bool(pod_def.get("asymmetric", false))


func update_seismic_sensor(state: String, countdown: float, direction: int, magnitude: float) -> void:
	if state == "calm":
		_seismic_label.text = "PLUMB SENSOR: CALM"
		_seismic_label.add_theme_color_override("font_color", Color(0.72, 0.86, 0.96))
		_seismic_panel.add_theme_stylebox_override("panel", _make_panel_style(Color(0.07, 0.11, 0.17, 0.86), Color(0.38, 0.50, 0.64, 0.75), 10, 14, 8))
	elif state == "warning":
		var arrow: String = "► RIGHT" if direction > 0 else "◄ LEFT"
		_seismic_label.text = "TREMOR %.1fs  %s  M%.1f" % [countdown, arrow, magnitude]
		_seismic_label.add_theme_color_override("font_color", Color(1.0, 0.78, 0.24))
		_seismic_panel.add_theme_stylebox_override("panel", _make_panel_style(Color(0.22, 0.13, 0.06, 0.92), Color(1.0, 0.64, 0.16, 0.95), 10, 14, 8))
	elif state == "active":
		var arrow: String = "► RIGHT" if direction > 0 else "◄ LEFT"
		_seismic_label.text = "SEISMIC SHAKE! %s M%.1f" % [arrow, magnitude]
		_seismic_label.add_theme_color_override("font_color", Color(1.0, 0.30, 0.24))
		_seismic_panel.add_theme_stylebox_override("panel", _make_panel_style(Color(0.28, 0.08, 0.08, 0.95), Color(1.0, 0.24, 0.20, 1.0), 10, 14, 8))
