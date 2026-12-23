extends Control

## Main Gameplay Scene for Stage Light Spectra:
## Left/Center: StageView (top-down theater stage, additive light cones, scrim zones, filter frames)
## Right: Catwalk Dimmer Console (dimmer faders, CMY glass filter slots, motorized barn doors,
##        interactive color-wheel overlay, and CUE LIGHTS! submit button)

const REHEARSAL_DURATION := 60.0

var _stage_view: Control
var _color_wheel: Control

# Top HUD elements
var _act_lbl: Label
var _cue_title_lbl: Label
var _score_lbl: Label
var _timer_lbl: Label
var _mute_btn: Button
var _wheel_panel: PanelContainer
var _wheel_toggle_btn: Button

# Console elements
var _hint_lbl: Label
var _lamp_cards: Array[Dictionary] = []
var _submit_btn: Button
var _reset_btn: Button

# Overlays
var _pause_overlay: Control
var _result_overlay: Control
var _result_title: Label
var _result_body: Label
var _result_next_btn: Button
var _result_menu_btn: Button

# Active cue state
var _current_cue: Dictionary = {}
var _cue_index: int = 0
var _lamps: Array[Dictionary] = []
var _zone_targets: Array[Vector3i] = []
var _zone_names: Array[String] = []
var _zone_live: Array[Vector3] = []
var _zone_matched: Array[bool] = []

# Score & Rehearsal state
var _score: int = 0
var _rehearsal_time: float = REHEARSAL_DURATION
var _rehearsal_round: int = 1
var _rehearsal_streak: int = 0
var _rehearsal_active: bool = false
var _cue_cleared: bool = false
var _last_fader_sfx_time: float = 0.0


func _ready() -> void:
	theme = UITheme.build_theme()
	if is_instance_valid(PillowfortGamepad):
		PillowfortGamepad.clear_controls()

	_build_layout()
	GameData.mute_changed.connect(_on_mute_changed)
	_update_mute_label()

	if GameData.mode == "rehearsal":
		_start_rehearsal()
	else:
		_load_show_cue(GameData.selected_cue_index)


func _process(delta: float) -> void:
	if _rehearsal_active and not _cue_cleared and not get_tree().paused:
		_rehearsal_time = maxf(0.0, _rehearsal_time - delta)
		_timer_lbl.text = "TIME: %02d.%01ds" % [int(_rehearsal_time), int((_rehearsal_time - floor(_rehearsal_time)) * 10.0)]
		if _rehearsal_time <= 10.0:
			_timer_lbl.add_theme_color_override("font_color", Color(1.0, 0.36, 0.32))
		else:
			_timer_lbl.add_theme_color_override("font_color", Color(0.55, 0.92, 1.0))
		if _rehearsal_time <= 0.0:
			_finish_rehearsal()


func _unhandled_input(event: InputEvent) -> void:
	if event.is_action_pressed("ui_cancel"):
		if _result_overlay.visible:
			return
		_toggle_pause()


# --- UI Construction ---

func _build_layout() -> void:
	# Dark obsidian backdrop
	var bg := ColorRect.new()
	bg.color = Color(0.04, 0.038, 0.055, 1.0)
	bg.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	bg.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(bg)

	# Main split: Stage on Left, Catwalk Console on Right
	var main_hbox := HBoxContainer.new()
	main_hbox.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	main_hbox.add_theme_constant_override("separation", 0)
	add_child(main_hbox)

	# --- LEFT COLUMN: Top HUD Bar + StageView ---
	var left_vbox := VBoxContainer.new()
	left_vbox.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	left_vbox.size_flags_vertical = Control.SIZE_EXPAND_FILL
	left_vbox.add_theme_constant_override("separation", 0)
	main_hbox.add_child(left_vbox)

	# Top HUD Bar (with left margin to stay clear of host Play button on mobile/web)
	var hud_panel := PanelContainer.new()
	hud_panel.add_theme_stylebox_override("panel", UITheme.make_panel_style(Color(0.07, 0.065, 0.10, 0.98), UITheme.COL_BRASS_DIM, 0, 16, 8))
	left_vbox.add_child(hud_panel)

	var hud_row := HBoxContainer.new()
	hud_row.add_theme_constant_override("separation", 12)
	hud_panel.add_child(hud_row)

	# Left spacer for mobile/web safe corner clearance
	var corner_spacer := Control.new()
	corner_spacer.custom_minimum_size = Vector2(56, 1)
	corner_spacer.mouse_filter = Control.MOUSE_FILTER_IGNORE
	hud_row.add_child(corner_spacer)

	var title_box := VBoxContainer.new()
	title_box.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	title_box.add_theme_constant_override("separation", 0)
	hud_row.add_child(title_box)

	_act_lbl = Label.new()
	_act_lbl.text = "ACT I • ADDITIVE RGB"
	_act_lbl.add_theme_font_override("font", load("res://assets/fonts/font_mono.tres"))
	_act_lbl.add_theme_font_size_override("font_size", 11)
	_act_lbl.add_theme_color_override("font_color", UITheme.COL_BRASS)
	title_box.add_child(_act_lbl)

	_cue_title_lbl = Label.new()
	_cue_title_lbl.text = "Cue 1: Golden Overture"
	_cue_title_lbl.add_theme_font_override("font", load("res://assets/fonts/font_heading.tres"))
	_cue_title_lbl.add_theme_font_size_override("font_size", 18)
	_cue_title_lbl.add_theme_color_override("font_color", Color(1.0, 0.96, 0.88))
	title_box.add_child(_cue_title_lbl)

	_timer_lbl = Label.new()
	_timer_lbl.visible = false
	_timer_lbl.add_theme_font_override("font", load("res://assets/fonts/font_mono.tres"))
	_timer_lbl.add_theme_font_size_override("font_size", 17)
	hud_row.add_child(_timer_lbl)

	_score_lbl = Label.new()
	_score_lbl.text = "SCORE: 0"
	_score_lbl.add_theme_font_override("font", load("res://assets/fonts/font_mono.tres"))
	_score_lbl.add_theme_font_size_override("font_size", 15)
	_score_lbl.add_theme_color_override("font_color", Color(0.95, 0.85, 0.45))
	hud_row.add_child(_score_lbl)

	_wheel_toggle_btn = Button.new()
	_wheel_toggle_btn.text = "WHEEL"
	_wheel_toggle_btn.focus_mode = Control.FOCUS_NONE
	_wheel_toggle_btn.pressed.connect(func():
		GameData.play_sfx("button")
		_wheel_panel.visible = not _wheel_panel.visible
	)
	hud_row.add_child(_wheel_toggle_btn)

	_mute_btn = Button.new()
	_mute_btn.text = "SFX"
	_mute_btn.focus_mode = Control.FOCUS_NONE
	_mute_btn.pressed.connect(func():
		GameData.toggle_mute()
		GameData.play_sfx("button")
	)
	hud_row.add_child(_mute_btn)

	var pause_btn := Button.new()
	pause_btn.text = "MENU"
	pause_btn.focus_mode = Control.FOCUS_NONE
	pause_btn.pressed.connect(func():
		GameData.play_sfx("button")
		_toggle_pause()
	)
	hud_row.add_child(pause_btn)

	# StageView container
	var stage_scene: PackedScene = load("res://scenes/stage_view.tscn")
	_stage_view = stage_scene.instantiate()
	_stage_view.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_stage_view.size_flags_vertical = Control.SIZE_EXPAND_FILL
	left_vbox.add_child(_stage_view)

	# --- RIGHT COLUMN: Catwalk Lighting Console ---
	var console_panel := PanelContainer.new()
	console_panel.custom_minimum_size = Vector2(430, 0)
	console_panel.size_flags_vertical = Control.SIZE_EXPAND_FILL
	console_panel.add_theme_stylebox_override("panel", UITheme.make_panel_style(Color(0.08, 0.075, 0.11, 0.99), UITheme.COL_BRASS_DIM, 0, 14, 12))
	main_hbox.add_child(console_panel)

	var console_vb := VBoxContainer.new()
	console_vb.add_theme_constant_override("separation", 10)
	console_vb.size_flags_vertical = Control.SIZE_EXPAND_FILL
	console_panel.add_child(console_vb)

	# Console Header + Cue Hint Card
	var hint_panel := PanelContainer.new()
	hint_panel.add_theme_stylebox_override("panel", UITheme.make_panel_style(Color(0.11, 0.10, 0.15, 0.95), UITheme.COL_BRASS_DIM, 8, 12, 8))
	console_vb.add_child(hint_panel)

	var hint_vb := VBoxContainer.new()
	hint_vb.add_theme_constant_override("separation", 4)
	hint_panel.add_child(hint_vb)

	var booth_hdr := Label.new()
	booth_hdr.text = "CATWALK LIGHTING BOOTH"
	booth_hdr.add_theme_font_override("font", load("res://assets/fonts/font_heading.tres"))
	booth_hdr.add_theme_font_size_override("font_size", 13)
	booth_hdr.add_theme_color_override("font_color", UITheme.COL_BRASS)
	hint_vb.add_child(booth_hdr)

	_hint_lbl = Label.new()
	_hint_lbl.text = ""
	_hint_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_hint_lbl.add_theme_font_size_override("font_size", 13)
	_hint_lbl.add_theme_color_override("font_color", Color(0.90, 0.90, 0.94))
	hint_vb.add_child(_hint_lbl)

	# Color Wheel Reference Overlay Panel (toggleable, visible by default!)
	_wheel_panel = PanelContainer.new()
	_wheel_panel.add_theme_stylebox_override("panel", UITheme.make_panel_style(Color(0.06, 0.055, 0.09, 0.96), UITheme.COL_BRASS_DIM, 8, 6, 4))
	_wheel_panel.custom_minimum_size = Vector2(0, 118)
	console_vb.add_child(_wheel_panel)

	var wheel_script: Script = load("res://scripts/color_wheel_widget.gd")
	_color_wheel = Control.new()
	_color_wheel.set_script(wheel_script)
	_color_wheel.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_color_wheel.size_flags_vertical = Control.SIZE_EXPAND_FILL
	_wheel_panel.add_child(_color_wheel)

	# 3 Spotlight Channels Side-by-Side
	var channels_row := HBoxContainer.new()
	channels_row.size_flags_vertical = Control.SIZE_EXPAND_FILL
	channels_row.add_theme_constant_override("separation", 8)
	console_vb.add_child(channels_row)

	_lamp_cards.clear()
	for i in range(3):
		var card_info := _create_lamp_channel_card(i)
		channels_row.add_child(card_info["root"])
		_lamp_cards.append(card_info)

	# Submit & Reset Footer
	var action_row := HBoxContainer.new()
	action_row.add_theme_constant_override("separation", 10)
	console_vb.add_child(action_row)

	var btn_h: float = 56.0 if UITheme.is_touch() else 46.0

	_reset_btn = Button.new()
	_reset_btn.text = "RESET"
	_reset_btn.custom_minimum_size = Vector2(96, btn_h)
	_reset_btn.focus_mode = Control.FOCUS_NONE
	_reset_btn.pressed.connect(func():
		GameData.play_sfx("button")
		_reset_current_cue_lamps()
	)
	action_row.add_child(_reset_btn)

	_submit_btn = Button.new()
	_submit_btn.text = "CUE LIGHTS!"
	_submit_btn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_submit_btn.custom_minimum_size = Vector2(0, btn_h)
	_submit_btn.focus_mode = Control.FOCUS_NONE
	UITheme.style_primary_button(_submit_btn, UITheme.COL_EMERALD)
	_submit_btn.pressed.connect(_on_submit_pressed)
	action_row.add_child(_submit_btn)

	# Build Pause & Result Overlays on top CanvasLayer (layer 20)
	_build_overlays()


func _create_lamp_channel_card(idx: int) -> Dictionary:
	var panel := PanelContainer.new()
	panel.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	panel.size_flags_vertical = Control.SIZE_EXPAND_FILL
	panel.add_theme_stylebox_override("panel", UITheme.make_panel_style(Color(0.11, 0.105, 0.15, 0.96), Color(0.32, 0.30, 0.38, 0.9), 8, 8, 8))

	var vb := VBoxContainer.new()
	vb.add_theme_constant_override("separation", 6)
	vb.alignment = BoxContainer.ALIGNMENT_CENTER
	panel.add_child(vb)

	# Lamp Name Header
	var name_lbl := Label.new()
	name_lbl.text = "LAMP %d" % (idx + 1)
	name_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	name_lbl.add_theme_font_override("font", load("res://assets/fonts/font_heading.tres"))
	name_lbl.add_theme_font_size_override("font_size", 13)
	vb.add_child(name_lbl)

	# Dimmer percentage readout
	var pct_lbl := Label.new()
	pct_lbl.text = "0%"
	pct_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	pct_lbl.add_theme_font_override("font", load("res://assets/fonts/font_mono.tres"))
	pct_lbl.add_theme_font_size_override("font_size", 13)
	vb.add_child(pct_lbl)

	# Vertical Dimmer Fader (touch & mouse draggable)
	var slider_wrap := CenterContainer.new()
	slider_wrap.size_flags_vertical = Control.SIZE_EXPAND_FILL
	vb.add_child(slider_wrap)

	var fader := VSlider.new()
	fader.min_value = 0.0
	fader.max_value = 100.0
	fader.step = 5.0
	fader.value = 0.0
	fader.custom_minimum_size = Vector2(44, 124)
	fader.focus_mode = Control.FOCUS_NONE
	var lamp_idx: int = idx
	fader.value_changed.connect(func(val: float):
		_on_fader_changed(lamp_idx, val)
	)
	slider_wrap.add_child(fader)

	# Quick ON/OFF toggle button under fader (great for rapid mobile/desktop play!)
	var toggle_btn := Button.new()
	toggle_btn.text = "OFF"
	toggle_btn.custom_minimum_size = Vector2(0, 32)
	toggle_btn.focus_mode = Control.FOCUS_NONE
	toggle_btn.pressed.connect(func():
		_on_quick_toggle_lamp(lamp_idx)
	)
	vb.add_child(toggle_btn)

	# CMY Glass Filter Buttons Section
	var filter_box := VBoxContainer.new()
	filter_box.add_theme_constant_override("separation", 4)
	vb.add_child(filter_box)

	var fl_lbl := Label.new()
	fl_lbl.text = "CMY FILTERS"
	fl_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	fl_lbl.add_theme_font_size_override("font_size", 10)
	fl_lbl.add_theme_color_override("font_color", Color(0.75, 0.78, 0.85))
	filter_box.add_child(fl_lbl)

	var fl_row := HBoxContainer.new()
	fl_row.alignment = BoxContainer.ALIGNMENT_CENTER
	fl_row.add_theme_constant_override("separation", 4)
	filter_box.add_child(fl_row)

	var filter_btns := {}
	for code in ["C", "M", "Y"]:
		var fb := Button.new()
		fb.text = code
		fb.toggle_mode = true
		fb.focus_mode = Control.FOCUS_NONE
		fb.custom_minimum_size = Vector2(34, 34)
		var f_code: String = code
		fb.toggled.connect(func(is_on: bool):
			_on_filter_toggled(lamp_idx, f_code, is_on)
		)
		fl_row.add_child(fb)
		filter_btns[code] = fb

	# Motorized Barn Door Selector Section
	var barn_box := VBoxContainer.new()
	barn_box.add_theme_constant_override("separation", 3)
	vb.add_child(barn_box)

	var bn_lbl := Label.new()
	bn_lbl.text = "BARN DOORS"
	bn_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	bn_lbl.add_theme_font_size_override("font_size", 10)
	bn_lbl.add_theme_color_override("font_color", Color(0.88, 0.78, 0.52))
	barn_box.add_child(bn_lbl)

	var barn_btn := Button.new()
	barn_btn.text = "WIDE"
	barn_btn.custom_minimum_size = Vector2(0, 32)
	barn_btn.focus_mode = Control.FOCUS_NONE
	barn_btn.pressed.connect(func():
		_on_cycle_barn_door(lamp_idx)
	)
	barn_box.add_child(barn_btn)

	return {
		"root": panel,
		"name_lbl": name_lbl,
		"pct_lbl": pct_lbl,
		"fader": fader,
		"toggle_btn": toggle_btn,
		"filter_box": filter_box,
		"filter_btns": filter_btns,
		"barn_box": barn_box,
		"barn_btn": barn_btn,
	}


func _build_overlays() -> void:
	var modal_layer := CanvasLayer.new()
	modal_layer.layer = 20
	add_child(modal_layer)

	# --- Pause Overlay ---
	_pause_overlay = ColorRect.new()
	_pause_overlay.visible = false
	_pause_overlay.color = Color(0.02, 0.02, 0.04, 0.78)
	_pause_overlay.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	_pause_overlay.process_mode = Node.PROCESS_MODE_ALWAYS
	modal_layer.add_child(_pause_overlay)

	var p_center := CenterContainer.new()
	p_center.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	_pause_overlay.add_child(p_center)

	var p_card := PanelContainer.new()
	p_card.theme = theme
	p_card.add_theme_stylebox_override("panel", UITheme.make_panel_style(Color(0.08, 0.075, 0.12, 0.98), UITheme.COL_BRASS, 12, 28, 24))
	p_card.custom_minimum_size = Vector2(360, 0)
	p_center.add_child(p_card)

	var pv := VBoxContainer.new()
	pv.add_theme_constant_override("separation", 12)
	p_card.add_child(pv)

	var p_ttl := Label.new()
	p_ttl.text = "INTERMISSION"
	p_ttl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	p_ttl.add_theme_font_override("font", load("res://assets/fonts/font_heading.tres"))
	p_ttl.add_theme_font_size_override("font_size", 28)
	p_ttl.add_theme_color_override("font_color", UITheme.COL_BRASS)
	pv.add_child(p_ttl)

	var resume_btn := Button.new()
	resume_btn.text = "RESUME SHOW"
	resume_btn.custom_minimum_size = Vector2(0, 46)
	UITheme.style_primary_button(resume_btn, UITheme.COL_BRASS)
	resume_btn.pressed.connect(func():
		GameData.play_sfx("button")
		_toggle_pause()
	)
	pv.add_child(resume_btn)

	var restart_btn := Button.new()
	restart_btn.text = "RESTART CUE"
	restart_btn.custom_minimum_size = Vector2(0, 44)
	restart_btn.pressed.connect(func():
		GameData.play_sfx("button")
		_toggle_pause()
		if GameData.mode == "rehearsal":
			_start_rehearsal()
		else:
			_reset_current_cue_lamps()
	)
	pv.add_child(restart_btn)

	var title_btn := Button.new()
	title_btn.text = "BACK TO TITLE"
	title_btn.custom_minimum_size = Vector2(0, 44)
	title_btn.pressed.connect(func():
		GameData.play_sfx("button")
		get_tree().paused = false
		get_tree().change_scene_to_file("res://scenes/title_screen.tscn")
	)
	pv.add_child(title_btn)

	# --- Cue Complete / Curtain Rise / Rehearsal Summary Overlay ---
	_result_overlay = ColorRect.new()
	_result_overlay.visible = false
	_result_overlay.color = Color(0.02, 0.02, 0.04, 0.78)
	_result_overlay.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	_result_overlay.process_mode = Node.PROCESS_MODE_ALWAYS
	modal_layer.add_child(_result_overlay)

	var r_center := CenterContainer.new()
	r_center.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	_result_overlay.add_child(r_center)

	var r_card := PanelContainer.new()
	r_card.theme = theme
	r_card.add_theme_stylebox_override("panel", UITheme.make_panel_style(Color(0.08, 0.075, 0.12, 0.98), UITheme.COL_BRASS, 14, 30, 24))
	r_card.custom_minimum_size = Vector2(460, 0)
	r_center.add_child(r_card)

	var rv := VBoxContainer.new()
	rv.add_theme_constant_override("separation", 14)
	r_card.add_child(rv)

	_result_title = Label.new()
	_result_title.text = "CUE LOCKED!"
	_result_title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_result_title.add_theme_font_override("font", load("res://assets/fonts/font_heading.tres"))
	_result_title.add_theme_font_size_override("font_size", 30)
	_result_title.add_theme_color_override("font_color", Color(1.0, 0.92, 0.55))
	rv.add_child(_result_title)

	_result_body = Label.new()
	_result_body.text = ""
	_result_body.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_result_body.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_result_body.add_theme_font_size_override("font_size", 16)
	rv.add_child(_result_body)

	var r_btns := HBoxContainer.new()
	r_btns.alignment = BoxContainer.ALIGNMENT_CENTER
	r_btns.add_theme_constant_override("separation", 12)
	rv.add_child(r_btns)

	_result_next_btn = Button.new()
	_result_next_btn.text = "NEXT CUE"
	_result_next_btn.custom_minimum_size = Vector2(180, 48)
	UITheme.style_primary_button(_result_next_btn, UITheme.COL_EMERALD)
	_result_next_btn.pressed.connect(_on_result_next_pressed)
	r_btns.add_child(_result_next_btn)

	_result_menu_btn = Button.new()
	_result_menu_btn.text = "TITLE SCREEN"
	_result_menu_btn.custom_minimum_size = Vector2(150, 48)
	_result_menu_btn.pressed.connect(func():
		GameData.play_sfx("button")
		get_tree().paused = false
		get_tree().change_scene_to_file("res://scenes/title_screen.tscn")
	)
	r_btns.add_child(_result_menu_btn)


# --- Cue Loading & State Updates ---

func _start_rehearsal() -> void:
	_rehearsal_active = true
	_rehearsal_time = REHEARSAL_DURATION
	_rehearsal_round = 1
	_rehearsal_streak = 0
	_score = 0
	_timer_lbl.visible = true
	_score_lbl.text = "SCORE: 0"
	_result_overlay.visible = false
	var cue: Dictionary = GameData.generate_rehearsal_cue(_rehearsal_round)
	_apply_cue_data(cue)


func _load_show_cue(idx: int) -> void:
	_rehearsal_active = false
	_timer_lbl.visible = false
	_cue_index = clampi(idx, 0, GameData.cues.size() - 1)
	GameData.selected_cue_index = _cue_index
	_result_overlay.visible = false
	_apply_cue_data(GameData.cues[_cue_index])


func _apply_cue_data(cue: Dictionary) -> void:
	_current_cue = cue.duplicate(true)
	_cue_cleared = false
	_act_lbl.text = str(cue.get("act", "SHOW CUE"))
	if GameData.mode == "rehearsal":
		_cue_title_lbl.text = str(cue.get("title", "Flash Cue"))
	else:
		_cue_title_lbl.text = "Cue %d/%d: %s" % [_cue_index + 1, GameData.cues.size(), str(cue.get("title", ""))]
	_hint_lbl.text = str(cue.get("hint", ""))

	_zone_targets.clear()
	for z in cue.get("zones", []):
		_zone_targets.append(z as Vector3i)
	_zone_names.clear()
	for zn in cue.get("zone_names", []):
		_zone_names.append(str(zn))

	_reset_current_cue_lamps()


func _reset_current_cue_lamps() -> void:
	_lamps.clear()
	var cue_lamps: Array = _current_cue.get("lamps", [])
	for i in range(cue_lamps.size()):
		var cl: Dictionary = cue_lamps[i]
		_lamps.append({
			"label": str(cl.get("label", "LAMP")),
			"base_rgb": cl.get("base_rgb", Vector3.ONE),
			"dimmer": float(cl.get("initial_dimmer", 0.0)),
			"locked": bool(cl.get("locked", false)),
			"allow_filters": bool(cl.get("allow_filters", false)),
			"allow_barn": bool(cl.get("allow_barn", false)),
			"filters": [],
			"barn": str(cl.get("initial_barn", "WIDE")),
		})
	_sync_console_widgets()
	_recompute_stage_lighting()


func _sync_console_widgets() -> void:
	for i in range(mini(_lamps.size(), _lamp_cards.size())):
		var lamp: Dictionary = _lamps[i]
		var card: Dictionary = _lamp_cards[i]
		var base_rgb: Vector3 = lamp["base_rgb"]
		var dimmer: float = float(lamp["dimmer"])
		var locked: bool = bool(lamp["locked"])
		var allow_filters: bool = bool(lamp["allow_filters"])
		var allow_barn: bool = bool(lamp["allow_barn"])

		var name_lbl: Label = card["name_lbl"]
		name_lbl.text = str(lamp["label"])
		var header_col := Color(
			0.45 + base_rgb.x * 0.55,
			0.45 + base_rgb.y * 0.55,
			0.45 + base_rgb.z * 0.55,
			1.0
		)
		name_lbl.add_theme_color_override("font_color", header_col)

		var fader: VSlider = card["fader"]
		fader.set_value_no_signal(dimmer * 100.0)
		fader.editable = not locked

		var pct_lbl: Label = card["pct_lbl"]
		pct_lbl.text = ("LOCK %d%%" % int(round(dimmer * 100.0))) if locked else ("%d%%" % int(round(dimmer * 100.0)))
		pct_lbl.add_theme_color_override("font_color", Color(1.0, 0.55, 0.45) if locked else Color(0.92, 0.90, 0.85))

		var tbtn: Button = card["toggle_btn"]
		tbtn.disabled = locked
		tbtn.text = "LOCKED" if locked else ("ON" if dimmer >= 0.65 else "OFF")

		# Filters UI
		var fbox: Control = card["filter_box"]
		fbox.visible = allow_filters
		var fbtns: Dictionary = card["filter_btns"]
		var active_filters: Array = lamp["filters"]
		for code in ["C", "M", "Y"]:
			var fb: Button = fbtns[code]
			var is_active: bool = active_filters.has(code)
			fb.set_pressed_no_signal(is_active)
			var fcol: Color = GameData.FILTER_DISPLAY_COLORS[code]
			if is_active:
				fb.add_theme_stylebox_override("normal", UITheme.make_button_style(fcol.darkened(0.15), Color.WHITE, 6, 4, 4))
				fb.add_theme_stylebox_override("pressed", UITheme.make_button_style(fcol.darkened(0.15), Color.WHITE, 6, 4, 4))
				fb.add_theme_color_override("font_color", Color(0.05, 0.05, 0.08))
				fb.add_theme_color_override("font_pressed_color", Color(0.05, 0.05, 0.08))
			else:
				fb.add_theme_stylebox_override("normal", UITheme.make_button_style(Color(0.14, 0.14, 0.19), fcol.darkened(0.25), 6, 4, 4))
				fb.add_theme_stylebox_override("pressed", UITheme.make_button_style(fcol.darkened(0.15), Color.WHITE, 6, 4, 4))
				fb.add_theme_color_override("font_color", fcol)

		# Barn Doors UI
		var bbox: Control = card["barn_box"]
		bbox.visible = allow_barn
		var bbtn: Button = card["barn_btn"]
		bbtn.text = str(lamp["barn"])


func _recompute_stage_lighting() -> void:
	var z_count: int = _zone_targets.size()
	_zone_live.clear()
	_zone_matched.clear()

	var all_matched := true
	for z in range(z_count):
		var beams: Array = []
		for lamp in _lamps:
			var dimmer: float = float(lamp["dimmer"])
			if dimmer <= 0.01:
				continue
			var barn_mode: String = str(lamp["barn"])
			if not GameData.barn_reaches_zone(barn_mode, z, z_count):
				continue
			var raw_rgb: Vector3 = (lamp["base_rgb"] as Vector3) * dimmer
			var out_rgb: Vector3 = GameData.apply_filters(raw_rgb, lamp["filters"])
			beams.append(out_rgb)
		var combined: Vector3 = GameData.combine_additive(beams)
		var is_match: bool = GameData.rgb_matches(combined, _zone_targets[z])
		_zone_live.append(combined)
		_zone_matched.append(is_match)
		if not is_match:
			all_matched = false

	# Update submit button glow when all zones match!
	if all_matched:
		_submit_btn.text = "✓ CUE LIGHTS! (READY)"
		UITheme.style_primary_button(_submit_btn, Color(0.18, 0.78, 0.42))
	else:
		_submit_btn.text = "CUE LIGHTS!"
		UITheme.style_primary_button(_submit_btn, UITheme.COL_BRASS)

	if is_instance_valid(_stage_view) and _stage_view.has_method("set_stage_state"):
		_stage_view.set_stage_state(_zone_targets, _zone_names, _lamps, _zone_live, _zone_matched)


# --- Player Console Interactions ---

func _on_fader_changed(lamp_idx: int, val: float) -> void:
	if lamp_idx < 0 or lamp_idx >= _lamps.size():
		return
	if bool(_lamps[lamp_idx]["locked"]):
		return
	# Magnetic snap near 0% and 100% for crisp tactile feel
	var snapped_val: float = val
	if val >= 85.0:
		snapped_val = 100.0
	elif val <= 15.0:
		snapped_val = 0.0
	_lamps[lamp_idx]["dimmer"] = snapped_val / 100.0

	var now_s: float = Time.get_ticks_msec() / 1000.0
	if now_s - _last_fader_sfx_time > 0.07:
		GameData.play_sfx("fader")
		_last_fader_sfx_time = now_s

	_sync_console_widgets()
	_recompute_stage_lighting()


func _on_quick_toggle_lamp(lamp_idx: int) -> void:
	if lamp_idx < 0 or lamp_idx >= _lamps.size():
		return
	if bool(_lamps[lamp_idx]["locked"]):
		return
	var cur: float = float(_lamps[lamp_idx]["dimmer"])
	_lamps[lamp_idx]["dimmer"] = 0.0 if cur >= 0.65 else 1.0
	GameData.play_sfx("fader")
	_sync_console_widgets()
	_recompute_stage_lighting()


func _on_filter_toggled(lamp_idx: int, filter_code: String, is_on: bool) -> void:
	if lamp_idx < 0 or lamp_idx >= _lamps.size():
		return
	var filters: Array = _lamps[lamp_idx]["filters"]
	if is_on:
		if not filters.has(filter_code):
			filters.append(filter_code)
	else:
		filters.erase(filter_code)
	GameData.play_sfx("filter_snap")
	_sync_console_widgets()
	_recompute_stage_lighting()


func _on_cycle_barn_door(lamp_idx: int) -> void:
	if lamp_idx < 0 or lamp_idx >= _lamps.size():
		return
	var z_count: int = _zone_targets.size()
	var order: Array = GameData.BARN_ORDER_2ZONE if z_count == 2 else GameData.BARN_ORDER_3ZONE
	var cur: String = str(_lamps[lamp_idx]["barn"])
	var idx: int = order.find(cur)
	var next_mode: String = order[(idx + 1) % order.size()]
	_lamps[lamp_idx]["barn"] = next_mode
	GameData.play_sfx("barn_door")
	_sync_console_widgets()
	_recompute_stage_lighting()


func _on_submit_pressed() -> void:
	if _cue_cleared:
		return
	if is_instance_valid(_stage_view) and _stage_view.has_method("is_malfunctioning") and _stage_view.is_malfunctioning():
		return

	var all_ok := true
	var mismatch_hint := ""
	for z in range(_zone_targets.size()):
		if not _zone_matched[z]:
			all_ok = false
			var want := GameData.color_name(_zone_targets[z])
			var got := GameData.color_name(GameData.quantize_rgb(_zone_live[z]))
			mismatch_hint = "%s needs %s (currently %s)!" % [_zone_names[z], want, got]
			break

	if not all_ok:
		# Trigger funny Rogue Spotlight Malfunction!
		GameData.play_sfx("malfunction")
		_rehearsal_streak = 0
		if is_instance_valid(_stage_view) and _stage_view.has_method("trigger_malfunction"):
			_stage_view.trigger_malfunction(mismatch_hint)
		return

	# SUCCESS!
	_cue_cleared = true
	GameData.play_sfx("cue_success")
	if is_instance_valid(_stage_view) and _stage_view.has_method("trigger_celebrate"):
		_stage_view.trigger_celebrate()

	if GameData.mode == "rehearsal":
		_rehearsal_streak += 1
		var pts: int = 100 + (_rehearsal_streak - 1) * 25
		_score += pts
		_score_lbl.text = "SCORE: %d (x%d)" % [_score, _rehearsal_streak]
		_rehearsal_round += 1
		# Advance rapidly to next flash cue after a brief beat
		await get_tree().create_timer(0.45).timeout
		if not is_inside_tree() or not _rehearsal_active:
			return
		_apply_cue_data(GameData.generate_rehearsal_cue(_rehearsal_round))
	else:
		_score += 250
		_score_lbl.text = "SCORE: %d" % _score
		GameData.mark_cue_completed(_cue_index, _score)
		await get_tree().create_timer(0.55).timeout
		if not is_inside_tree():
			return
		_show_cue_complete_modal()


func _show_cue_complete_modal() -> void:
	var is_final: bool = (_cue_index >= GameData.cues.size() - 1)
	if is_final:
		GameData.play_sfx("curtain_open")
		_result_title.text = "STANDING OVATION!"
		_result_body.text = "Bravo, Lighting Director! You mastered Additive RGB Light, Subtractive CMY Glass Filters, and Motorized Barn Doors across all %d Grand Show cues!\n\nFinal Show Score: %d" % [GameData.cues.size(), _score]
		_result_next_btn.text = "FLASH REHEARSAL"
	else:
		_result_title.text = "CUE %d LOCKED!" % (_cue_index + 1)
		var next_title: String = str(GameData.cues[_cue_index + 1]["title"])
		_result_body.text = "Spectacular lighting on '%s'!\nAll backdrop zones matched the exact spectrum.\n\nUp Next: Cue %d — %s" % [str(_current_cue["title"]), _cue_index + 2, next_title]
		_result_next_btn.text = "NEXT CUE"
	_result_overlay.visible = true


func _finish_rehearsal() -> void:
	_rehearsal_active = false
	GameData.record_rehearsal_score(_score)
	GameData.play_sfx("curtain_open")
	var grade := "C"
	if _score >= 700:
		grade = "S"
	elif _score >= 450:
		grade = "A"
	elif _score >= 250:
		grade = "B"
	_result_title.text = "CURTAIN RISES! (GRADE %s)" % grade
	_result_body.text = "Flash Rehearsal complete!\nCues Nailed: %d   •   Score: %d pts\nBest Rehearsal: %d pts" % [_rehearsal_round - 1, _score, GameData.best_rehearsal_score]
	_result_next_btn.text = "REHEARSE AGAIN"
	_result_overlay.visible = true


func _on_result_next_pressed() -> void:
	GameData.play_sfx("button")
	_result_overlay.visible = false
	if GameData.mode == "rehearsal":
		_start_rehearsal()
	else:
		if _cue_index >= GameData.cues.size() - 1:
			GameData.mode = "rehearsal"
			_start_rehearsal()
		else:
			_load_show_cue(_cue_index + 1)


func _toggle_pause() -> void:
	var will_pause: bool = not get_tree().paused
	get_tree().paused = will_pause
	_pause_overlay.visible = will_pause


func _on_mute_changed(_is_muted: bool) -> void:
	_update_mute_label()


func _update_mute_label() -> void:
	if is_instance_valid(_mute_btn):
		_mute_btn.text = "MUTE" if GameData.muted else "SFX"
