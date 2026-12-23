class_name GameHUD
extends CanvasLayer
## Cozy Twilight HUD with current gauge, tool toggle, parrot hint bubble, alert banner, and district victory modal.

signal tool_mode_changed(snip_mode: bool)
signal hint_requested()
signal clear_wires_requested()
signal menu_requested()
signal next_district_requested()
signal replay_requested()

var _theme: Theme
var _district_title_lbl: Label
var _lit_count_lbl: Label
var _current_bar: ProgressBar
var _current_val_lbl: Label
var _tool_btn: Button
var _hint_btn: Button
var _clear_btn: Button
var _mute_btn: Button
var _menu_btn: Button

var _alert_panel: PanelContainer
var _alert_lbl: Label
var _alert_timer: float = 0.0

var _parrot_panel: PanelContainer
var _parrot_lbl: Label
var _parrot_timer: float = 0.0

var _controls_lbl: Label

var _win_layer: CanvasLayer
var _win_title_lbl: Label
var _win_summary_lbl: Label
var _next_btn: Button
var _snip_mode: bool = false


func _ready() -> void:
	layer = 10
	_theme = UITheme.create_theme()
	_build_hud()
	_build_win_modal()


func _process(delta: float) -> void:
	if _alert_timer > 0.0:
		_alert_timer -= delta
		if _alert_timer <= 0.0 and _alert_panel != null:
			_alert_panel.visible = false
	if _parrot_timer > 0.0:
		_parrot_timer -= delta
		if _parrot_timer <= 0.0 and _parrot_panel != null:
			_parrot_panel.visible = false


func _build_hud() -> void:
	var touch := UITheme.is_touch_device()
	var display_font := UITheme.make_font(UITheme.DISPLAY_TTF)
	var body_font := UITheme.make_font(UITheme.BODY_TTF)

	var root := MarginContainer.new()
	root.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	root.theme = _theme
	root.mouse_filter = Control.MOUSE_FILTER_IGNORE
	root.add_theme_constant_override("margin_left", 18)
	root.add_theme_constant_override("margin_right", 18)
	root.add_theme_constant_override("margin_top", 14)
	root.add_theme_constant_override("margin_bottom", 14)
	add_child(root)

	var vbox := VBoxContainer.new()
	vbox.mouse_filter = Control.MOUSE_FILTER_IGNORE
	vbox.add_theme_constant_override("separation", 10)
	root.add_child(vbox)

	# TOP BAR
	var top_hbox := HBoxContainer.new()
	top_hbox.mouse_filter = Control.MOUSE_FILTER_PASS
	top_hbox.add_theme_constant_override("separation", 12)
	vbox.add_child(top_hbox)

	# District Info Panel
	var info_panel := PanelContainer.new()
	info_panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	top_hbox.add_child(info_panel)
	var info_vb := VBoxContainer.new()
	info_vb.mouse_filter = Control.MOUSE_FILTER_IGNORE
	info_vb.add_theme_constant_override("separation", 2)
	info_panel.add_child(info_vb)

	_district_title_lbl = Label.new()
	_district_title_lbl.text = "District 1: Maple Lane"
	_district_title_lbl.add_theme_font_override("font", display_font)
	_district_title_lbl.add_theme_font_size_override("font_size", 24 if touch else 20)
	_district_title_lbl.add_theme_color_override("font_color", UITheme.COL_TEXT_GOLD)
	_district_title_lbl.mouse_filter = Control.MOUSE_FILTER_IGNORE
	info_vb.add_child(_district_title_lbl)

	_lit_count_lbl = Label.new()
	_lit_count_lbl.text = "Brightly Lit: 0 / 4"
	_lit_count_lbl.add_theme_font_override("font", body_font)
	_lit_count_lbl.add_theme_font_size_override("font_size", 18 if touch else 14)
	_lit_count_lbl.add_theme_color_override("font_color", UITheme.COL_TEXT_CREAM)
	_lit_count_lbl.mouse_filter = Control.MOUSE_FILTER_IGNORE
	info_vb.add_child(_lit_count_lbl)

	# Current Gauge Panel
	var gauge_panel := PanelContainer.new()
	gauge_panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	gauge_panel.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	top_hbox.add_child(gauge_panel)
	var gauge_vb := VBoxContainer.new()
	gauge_vb.mouse_filter = Control.MOUSE_FILTER_IGNORE
	gauge_vb.add_theme_constant_override("separation", 4)
	gauge_panel.add_child(gauge_vb)

	var gauge_top := HBoxContainer.new()
	gauge_top.mouse_filter = Control.MOUSE_FILTER_IGNORE
	gauge_vb.add_child(gauge_top)

	var gauge_title := Label.new()
	gauge_title.text = "Battery Current Load"
	gauge_title.add_theme_font_override("font", display_font)
	gauge_title.add_theme_font_size_override("font_size", 20 if touch else 15)
	gauge_title.add_theme_color_override("font_color", UITheme.COL_TEXT_CREAM)
	gauge_title.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	gauge_title.mouse_filter = Control.MOUSE_FILTER_IGNORE
	gauge_top.add_child(gauge_title)

	_current_val_lbl = Label.new()
	_current_val_lbl.text = "0.0 / 16.0 A"
	_current_val_lbl.add_theme_font_override("font", display_font)
	_current_val_lbl.add_theme_font_size_override("font_size", 20 if touch else 16)
	_current_val_lbl.add_theme_color_override("font_color", UITheme.COL_TEXT_GOLD)
	_current_val_lbl.mouse_filter = Control.MOUSE_FILTER_IGNORE
	gauge_top.add_child(_current_val_lbl)

	_current_bar = ProgressBar.new()
	_current_bar.min_value = 0.0
	_current_bar.max_value = 16.0
	_current_bar.value = 0.0
	_current_bar.show_percentage = false
	_current_bar.custom_minimum_size = Vector2(180.0, 20.0 if touch else 16.0)
	_current_bar.mouse_filter = Control.MOUSE_FILTER_IGNORE
	gauge_vb.add_child(_current_bar)

	# Action Buttons
	var btn_box := HBoxContainer.new()
	btn_box.mouse_filter = Control.MOUSE_FILTER_PASS
	btn_box.add_theme_constant_override("separation", 8)
	top_hbox.add_child(btn_box)

	_tool_btn = _make_hud_btn("Wire Mode", touch)
	_tool_btn.pressed.connect(func() -> void:
		AudioManager.play_sfx("ui_click")
		_snip_mode = not _snip_mode
		_update_tool_btn()
		tool_mode_changed.emit(_snip_mode)
	)
	btn_box.add_child(_tool_btn)

	_hint_btn = _make_hud_btn("Parrot Hint", touch)
	_hint_btn.pressed.connect(func() -> void:
		AudioManager.play_sfx("ui_click")
		hint_requested.emit()
	)
	btn_box.add_child(_hint_btn)

	_clear_btn = _make_hud_btn("Clear", touch)
	_clear_btn.pressed.connect(func() -> void:
		AudioManager.play_sfx("ui_click")
		clear_wires_requested.emit()
	)
	btn_box.add_child(_clear_btn)

	_mute_btn = _make_hud_btn("Sound: On", touch)
	_mute_btn.pressed.connect(func() -> void:
		var next_muted := not AudioManager.is_muted()
		GameState.set_muted(next_muted)
		_mute_btn.text = "Sound: Off" if next_muted else "Sound: On"
		if not next_muted:
			AudioManager.play_sfx("ui_click")
	)
	_mute_btn.text = "Sound: Off" if AudioManager.is_muted() else "Sound: On"
	btn_box.add_child(_mute_btn)

	_menu_btn = _make_hud_btn("Districts", touch)
	_menu_btn.pressed.connect(func() -> void:
		AudioManager.play_sfx("ui_click")
		menu_requested.emit()
	)
	btn_box.add_child(_menu_btn)

	# ALERT BANNER (hidden until needed)
	var alert_center := CenterContainer.new()
	alert_center.mouse_filter = Control.MOUSE_FILTER_IGNORE
	vbox.add_child(alert_center)

	_alert_panel = PanelContainer.new()
	_alert_panel.visible = false
	_alert_panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_alert_panel.add_theme_stylebox_override(
		"panel",
		UITheme.make_panel_style(Color(0.35, 0.10, 0.10, 0.94), Color(1.0, 0.45, 0.30, 0.98), 10, 18, 8)
	)
	alert_center.add_child(_alert_panel)

	_alert_lbl = Label.new()
	_alert_lbl.text = ""
	_alert_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_alert_lbl.add_theme_font_override("font", display_font)
	_alert_lbl.add_theme_font_size_override("font_size", 22 if touch else 18)
	_alert_lbl.add_theme_color_override("font_color", Color(1.0, 0.92, 0.72))
	_alert_lbl.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_alert_panel.add_child(_alert_lbl)

	# Spacer pushes bottom bar to viewport bottom
	var spacer := Control.new()
	spacer.size_flags_vertical = Control.SIZE_EXPAND_FILL
	spacer.mouse_filter = Control.MOUSE_FILTER_IGNORE
	vbox.add_child(spacer)

	# BOTTOM AREA: Parrot Hint Bubble + Compact Controls Caption
	var bottom_vb := VBoxContainer.new()
	bottom_vb.mouse_filter = Control.MOUSE_FILTER_IGNORE
	bottom_vb.add_theme_constant_override("separation", 6)
	vbox.add_child(bottom_vb)

	var parrot_center := CenterContainer.new()
	parrot_center.mouse_filter = Control.MOUSE_FILTER_IGNORE
	bottom_vb.add_child(parrot_center)

	_parrot_panel = PanelContainer.new()
	_parrot_panel.visible = false
	_parrot_panel.custom_minimum_size = Vector2(560.0, 0.0)
	_parrot_panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_parrot_panel.add_theme_stylebox_override(
		"panel",
		UITheme.make_panel_style(Color(0.10, 0.16, 0.22, 0.94), Color(0.45, 0.85, 0.58, 0.95), 12, 18, 10)
	)
	parrot_center.add_child(_parrot_panel)

	_parrot_lbl = Label.new()
	_parrot_lbl.text = ""
	_parrot_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_parrot_lbl.custom_minimum_size = Vector2(520.0, 0.0)
	_parrot_lbl.add_theme_font_override("font", body_font)
	_parrot_lbl.add_theme_font_size_override("font_size", 20 if touch else 16)
	_parrot_lbl.add_theme_color_override("font_color", UITheme.COL_TEXT_CREAM)
	_parrot_lbl.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_parrot_panel.add_child(_parrot_lbl)

	_controls_lbl = Label.new()
	if touch:
		_controls_lbl.text = "Drag from Battery to lay copper wire  |  Tap Snip to cut  |  Tap Owl / Breaker / Parrot to interact"
	else:
		_controls_lbl.text = "Left-Drag: Lay Copper Wire  |  Right-Click: Snip Wire  |  WASD/Arrows: Walk  |  E/Click: Breaker, Owl & Bulb  |  H: Parrot Hint"
	_controls_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_controls_lbl.add_theme_font_override("font", body_font)
	_controls_lbl.add_theme_font_size_override("font_size", 16 if touch else 13)
	_controls_lbl.add_theme_color_override("font_color", UITheme.COL_TEXT_MUTED)
	_controls_lbl.add_theme_constant_override("outline_size", 3)
	_controls_lbl.add_theme_color_override("font_outline_color", Color(0.03, 0.04, 0.09, 0.90))
	_controls_lbl.mouse_filter = Control.MOUSE_FILTER_IGNORE
	bottom_vb.add_child(_controls_lbl)


func _make_hud_btn(label_text: String, touch: bool) -> Button:
	var b := Button.new()
	b.text = label_text
	b.focus_mode = Control.FOCUS_NONE
	if touch:
		b.custom_minimum_size = Vector2(88.0, 56.0)
	else:
		b.custom_minimum_size = Vector2(0.0, 38.0)
	return b


func _update_tool_btn() -> void:
	if _snip_mode:
		_tool_btn.text = "Snip Mode"
		_tool_btn.add_theme_stylebox_override("normal", UITheme.make_button_style(Color(0.55, 0.18, 0.18, 0.96), Color(1.0, 0.55, 0.45)))
	else:
		_tool_btn.text = "Wire Mode"
		_tool_btn.remove_theme_stylebox_override("normal")


func _build_win_modal() -> void:
	var touch := UITheme.is_touch_device()
	var display_font := UITheme.make_font(UITheme.DISPLAY_TTF)
	var body_font := UITheme.make_font(UITheme.BODY_TTF)

	_win_layer = CanvasLayer.new()
	_win_layer.layer = 20
	_win_layer.visible = false
	_win_layer.process_mode = Node.PROCESS_MODE_ALWAYS
	add_child(_win_layer)

	var backdrop := ColorRect.new()
	backdrop.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	backdrop.color = Color(0.03, 0.04, 0.09, 0.68)
	_win_layer.add_child(backdrop)

	var center := CenterContainer.new()
	center.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	center.theme = _theme
	_win_layer.add_child(center)

	var card := PanelContainer.new()
	card.custom_minimum_size = Vector2(540.0, 0.0)
	card.add_theme_stylebox_override(
		"panel",
		UITheme.make_panel_style(UITheme.COL_BG_PANEL_WARM, UITheme.COL_BORDER_GOLD, 16, 28, 24)
	)
	center.add_child(card)

	var vb := VBoxContainer.new()
	vb.add_theme_constant_override("separation", 14)
	card.add_child(vb)

	_win_title_lbl = Label.new()
	_win_title_lbl.text = "District Lit Up!"
	_win_title_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_win_title_lbl.add_theme_font_override("font", display_font)
	_win_title_lbl.add_theme_font_size_override("font_size", 36 if touch else 32)
	_win_title_lbl.add_theme_color_override("font_color", UITheme.COL_TEXT_GOLD)
	vb.add_child(_win_title_lbl)

	_win_summary_lbl = Label.new()
	_win_summary_lbl.text = ""
	_win_summary_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_win_summary_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_win_summary_lbl.custom_minimum_size = Vector2(460.0, 0.0)
	_win_summary_lbl.add_theme_font_override("font", body_font)
	_win_summary_lbl.add_theme_font_size_override("font_size", 20 if touch else 17)
	_win_summary_lbl.add_theme_color_override("font_color", UITheme.COL_TEXT_CREAM)
	vb.add_child(_win_summary_lbl)

	var hb := HBoxContainer.new()
	hb.alignment = BoxContainer.ALIGNMENT_CENTER
	hb.add_theme_constant_override("separation", 14)
	vb.add_child(hb)

	_next_btn = Button.new()
	_next_btn.text = "Next District"
	_next_btn.focus_mode = Control.FOCUS_NONE
	UITheme.style_primary_button(_next_btn)
	_next_btn.pressed.connect(func() -> void:
		AudioManager.play_sfx("ui_click")
		next_district_requested.emit()
	)
	hb.add_child(_next_btn)

	var replay_btn := Button.new()
	replay_btn.text = "Replay"
	replay_btn.focus_mode = Control.FOCUS_NONE
	replay_btn.pressed.connect(func() -> void:
		AudioManager.play_sfx("ui_click")
		replay_requested.emit()
	)
	hb.add_child(replay_btn)

	var menu_btn := Button.new()
	menu_btn.text = "Title"
	menu_btn.focus_mode = Control.FOCUS_NONE
	menu_btn.pressed.connect(func() -> void:
		AudioManager.play_sfx("ui_click")
		menu_requested.emit()
	)
	hb.add_child(menu_btn)


func set_district_header(title: String, lit: int, total: int) -> void:
	if _district_title_lbl != null:
		_district_title_lbl.text = title
	if _lit_count_lbl != null:
		_lit_count_lbl.text = "Brightly Lit: %d / %d" % [lit, total]


func set_current_gauge(current_amps: float, max_amps: float, tripped: bool) -> void:
	if _current_bar == null:
		return
	_current_bar.max_value = max_amps
	_current_bar.value = minf(current_amps, max_amps)
	if tripped:
		_current_val_lbl.text = "TRIPPED! (Max %.0f A)" % max_amps
		_current_val_lbl.add_theme_color_override("font_color", Color(1.0, 0.38, 0.32))
	else:
		_current_val_lbl.text = "%.1f / %.0f A" % [current_amps, max_amps]
		var ratio := current_amps / maxf(max_amps, 1.0)
		var fill_sb := StyleBoxFlat.new()
		fill_sb.set_corner_radius_all(6)
		if ratio > 0.88:
			fill_sb.bg_color = Color(0.95, 0.34, 0.24, 1.0)
			_current_val_lbl.add_theme_color_override("font_color", Color(1.0, 0.45, 0.32))
		elif ratio > 0.65:
			fill_sb.bg_color = Color(0.98, 0.72, 0.24, 1.0)
			_current_val_lbl.add_theme_color_override("font_color", UITheme.COL_TEXT_GOLD)
		else:
			fill_sb.bg_color = Color(0.42, 0.86, 0.56, 1.0)
			_current_val_lbl.add_theme_color_override("font_color", Color(0.70, 0.96, 0.76))
		_current_bar.add_theme_stylebox_override("fill", fill_sb)


func show_alert(msg: String, duration: float = 5.0, is_warning: bool = true) -> void:
	if _alert_panel == null:
		return
	_alert_lbl.text = msg
	var bg := Color(0.38, 0.11, 0.11, 0.94) if is_warning else Color(0.12, 0.24, 0.32, 0.94)
	var border := Color(1.0, 0.45, 0.30, 0.98) if is_warning else Color(0.45, 0.85, 0.95, 0.95)
	_alert_panel.add_theme_stylebox_override("panel", UITheme.make_panel_style(bg, border, 10, 18, 8))
	_alert_panel.visible = true
	_alert_timer = duration


func show_parrot_hint(msg: String, duration: float = 8.5) -> void:
	if _parrot_panel == null:
		return
	_parrot_lbl.text = "Mayor's Parrot: \"%s\"" % msg
	_parrot_panel.visible = true
	_parrot_timer = duration


func show_victory(district_num: int, title: String, summary: String) -> void:
	if _win_layer == null:
		return
	_win_title_lbl.text = "%s Complete!" % title
	_win_summary_lbl.text = summary
	_next_btn.visible = district_num < 3
	_win_layer.visible = true
