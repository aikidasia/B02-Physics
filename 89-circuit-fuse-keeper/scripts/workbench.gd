extends Node2D

## Main gameplay controller for Circuit Fuse Keeper.
## Manages breadboard slot placement, live Ohm's Law & Power solving,
## glass fuse protection, thermal glow/fatigue/overload, electron drift,
## interactive test probe multimeter, and level progression.

@onready var camera: Camera2D = $Camera2D
@onready var psu_voltage_lbl: Label = $PowerSupply/VoltageLabel
@onready var psu_led: ColorRect = $PowerSupply/StatusLed
@onready var circuit_canvas: CircuitCanvas = $CircuitCanvas
@onready var glass_fuse: Node2D = $GlassFuse
@onready var fuse_sprite: Sprite2D = $GlassFuse/Sprite
@onready var fuse_heat_glow: ColorRect = $GlassFuse/HeatGlow
@onready var fuse_rating_lbl: Label = $GlassFuse/RatingLabel
@onready var load_node: Node2D = $LoadInstrument
@onready var load_glow_node: Node2D = $LoadInstrument/LoadGlow
@onready var led_sprite: Sprite2D = $LoadInstrument/LedSprite
@onready var motor_sprite: Sprite2D = $LoadInstrument/MotorSprite
@onready var motor_fan: Sprite2D = $LoadInstrument/MotorFan
@onready var heater_sprite: Sprite2D = $LoadInstrument/HeaterSprite
@onready var load_title_lbl: Label = $LoadInstrument/LoadTitle
@onready var slots_root: Node2D = $SlotsRoot
@onready var probe_cursor: Sprite2D = $TestProbeCursor

# HUD nodes
@onready var hud_root: Control = $HUDLayer/HUDRoot
@onready var level_title_lbl: Label = $HUDLayer/HUDRoot/SafeMargin/MainVBox/TopBar/TopHBox/LevelInfo/LevelTitle
@onready var concept_lbl: Label = $HUDLayer/HUDRoot/SafeMargin/MainVBox/TopBar/TopHBox/LevelInfo/ConceptLabel
@onready var ammeter_val: Label = $HUDLayer/HUDRoot/SafeMargin/MainVBox/TopBar/TopHBox/MetersRow/AmmeterBox/Value
@onready var req_val: Label = $HUDLayer/HUDRoot/SafeMargin/MainVBox/TopBar/TopHBox/MetersRow/ReqBox/Value
@onready var power_val: Label = $HUDLayer/HUDRoot/SafeMargin/MainVBox/TopBar/TopHBox/MetersRow/PowerBox/Value
@onready var power_btn: Button = $HUDLayer/HUDRoot/SafeMargin/MainVBox/TopBar/TopHBox/ActionButtons/PowerBtn
@onready var fuse_btn: Button = $HUDLayer/HUDRoot/SafeMargin/MainVBox/TopBar/TopHBox/ActionButtons/FuseBtn
@onready var probe_btn: Button = $HUDLayer/HUDRoot/SafeMargin/MainVBox/TopBar/TopHBox/ActionButtons/ProbeBtn
@onready var help_btn: Button = $HUDLayer/HUDRoot/SafeMargin/MainVBox/TopBar/TopHBox/ActionButtons/HelpBtn
@onready var mute_btn: Button = $HUDLayer/HUDRoot/SafeMargin/MainVBox/TopBar/TopHBox/ActionButtons/MuteBtn
@onready var menu_btn: Button = $HUDLayer/HUDRoot/SafeMargin/MainVBox/TopBar/TopHBox/ActionButtons/MenuBtn

@onready var target_range_lbl: Label = $HUDLayer/HUDRoot/SafeMargin/MainVBox/MiddleArea/RightDock/TargetPanel/VBox/TargetRange
@onready var fuse_spec_lbl: Label = $HUDLayer/HUDRoot/SafeMargin/MainVBox/MiddleArea/RightDock/TargetPanel/VBox/FuseSpec
@onready var status_banner_lbl: Label = $HUDLayer/HUDRoot/SafeMargin/MainVBox/MiddleArea/RightDock/TargetPanel/VBox/StatusBanner
@onready var hold_bar: ProgressBar = $HUDLayer/HUDRoot/SafeMargin/MainVBox/MiddleArea/RightDock/TargetPanel/VBox/HoldBar

@onready var probe_comp_lbl: Label = $HUDLayer/HUDRoot/SafeMargin/MainVBox/MiddleArea/RightDock/ProbePanel/VBox/ComponentName
@onready var probe_readout_lbl: Label = $HUDLayer/HUDRoot/SafeMargin/MainVBox/MiddleArea/RightDock/ProbePanel/VBox/ReadoutText
@onready var hint_lbl: Label = $HUDLayer/HUDRoot/SafeMargin/MainVBox/MiddleArea/RightDock/ProbePanel/VBox/HintLabel
@onready var tray_hbox: HBoxContainer = $HUDLayer/HUDRoot/SafeMargin/MainVBox/BottomTray/TrayHBox

# Modals
@onready var clear_overlay: ColorRect = $ModalLayer/ClearOverlay
@onready var clear_title: Label = $ModalLayer/ClearOverlay/Center/Card/VBox/Title
@onready var clear_summary: Label = $ModalLayer/ClearOverlay/Center/Card/VBox/Summary
@onready var clear_stats: Label = $ModalLayer/ClearOverlay/Center/Card/VBox/Stats
@onready var clear_next_btn: Button = $ModalLayer/ClearOverlay/Center/Card/VBox/BtnRow/NextBtn
@onready var clear_replay_btn: Button = $ModalLayer/ClearOverlay/Center/Card/VBox/BtnRow/ReplayBtn
@onready var clear_menu_btn: Button = $ModalLayer/ClearOverlay/Center/Card/VBox/BtnRow/MenuBtn

@onready var help_overlay: ColorRect = $ModalLayer/HelpOverlay
@onready var help_title: Label = $ModalLayer/HelpOverlay/Center/Card/VBox/Title
@onready var help_body: Label = $ModalLayer/HelpOverlay/Center/Card/VBox/Body
@onready var help_level_hint: Label = $ModalLayer/HelpOverlay/Center/Card/VBox/LevelHint
@onready var help_close_btn: Button = $ModalLayer/HelpOverlay/Center/Card/VBox/CloseBtn

var _tex_fuse_intact: Texture2D
var _tex_fuse_blown: Texture2D

var _levels: Array[Dictionary] = []
var _level: Dictionary = {}
var _slots_by_stage: Array = [] # Array of Array[ResistorSlot]
var _all_slots: Array[ResistorSlot] = []
var _tray_buttons: Dictionary = {} # item_id -> Button

var _selected_tool_id: String = "" # resistor id or "remove"
var _probe_mode: bool = false
var _power_on: bool = true
var _fuse_blown: bool = false
var _fuse_heat: float = 0.0
var _hold_timer: float = 0.0
var _level_cleared: bool = false

var _last_solution: Dictionary = {}
var _probed_target: Variant = null # ResistorSlot or String ("fuse", "load", "psu")
var _last_probed_key: String = ""
var _shake_time: float = 0.0
var _smoke_emit_accum: float = 0.0
var _load_glow_intensity: float = 0.0
var _load_glow_color: Color = Color(1.0, 0.2, 0.15)
var _dragging_item_id: String = ""

func _ready() -> void:
	hud_root.theme = LabUITheme.get_theme()
	clear_overlay.theme = LabUITheme.get_theme()
	help_overlay.theme = LabUITheme.get_theme()
	PillowfortGamepad.clear_controls()

	_tex_fuse_intact = load("res://assets/sprites/fuse_intact.png")
	_tex_fuse_blown = load("res://assets/sprites/fuse_blown.png")

	_style_hud()
	_connect_signals()

	load_glow_node.draw.connect(_draw_load_glow)

	_levels = CircuitSolver.get_levels()
	load_level(GameState.current_level_index)

func _style_hud() -> void:
	# Typography hierarchy
	level_title_lbl.add_theme_font_override("font", LabUITheme.get_title_font())
	level_title_lbl.add_theme_font_size_override("font_size", 18)
	level_title_lbl.add_theme_color_override("font_color", Color(0.98, 0.86, 0.42))

	concept_lbl.add_theme_font_size_override("font_size", 12)
	concept_lbl.add_theme_color_override("font_color", Color(0.64, 0.84, 0.94))

	for lbl in [ammeter_val, req_val, power_val]:
		lbl.add_theme_font_override("font", LabUITheme.get_mono_bold_font())
		lbl.add_theme_font_size_override("font_size", 21)

	for title_path in [
		"HUDLayer/HUDRoot/SafeMargin/MainVBox/TopBar/TopHBox/MetersRow/AmmeterBox/Title",
		"HUDLayer/HUDRoot/SafeMargin/MainVBox/TopBar/TopHBox/MetersRow/ReqBox/Title",
		"HUDLayer/HUDRoot/SafeMargin/MainVBox/TopBar/TopHBox/MetersRow/PowerBox/Title",
		"HUDLayer/HUDRoot/SafeMargin/MainVBox/MiddleArea/RightDock/TargetPanel/VBox/Header",
		"HUDLayer/HUDRoot/SafeMargin/MainVBox/MiddleArea/RightDock/ProbePanel/VBox/Header",
	]:
		var l: Label = get_node(title_path)
		l.add_theme_font_override("font", LabUITheme.get_title_font())
		l.add_theme_font_size_override("font_size", 12)
		l.add_theme_color_override("font_color", Color(0.62, 0.78, 0.88))

	target_range_lbl.add_theme_font_override("font", LabUITheme.get_mono_bold_font())
	target_range_lbl.add_theme_font_size_override("font_size", 20)
	target_range_lbl.add_theme_color_override("font_color", Color(0.40, 0.96, 0.66))

	fuse_spec_lbl.add_theme_font_override("font", LabUITheme.get_mono_font())
	fuse_spec_lbl.add_theme_font_size_override("font_size", 12)
	fuse_spec_lbl.add_theme_color_override("font_color", Color(0.95, 0.78, 0.42))

	status_banner_lbl.add_theme_font_override("font", LabUITheme.get_title_font())
	status_banner_lbl.add_theme_font_size_override("font_size", 14)

	probe_comp_lbl.add_theme_font_override("font", LabUITheme.get_title_font())
	probe_comp_lbl.add_theme_font_size_override("font_size", 16)
	probe_comp_lbl.add_theme_color_override("font_color", Color(0.42, 0.90, 1.0))

	probe_readout_lbl.add_theme_font_override("font", LabUITheme.get_mono_font())
	probe_readout_lbl.add_theme_font_size_override("font_size", 13)
	probe_readout_lbl.add_theme_color_override("font_color", Color(0.90, 0.95, 0.98))

	hint_lbl.add_theme_font_size_override("font_size", 12)
	hint_lbl.add_theme_color_override("font_color", Color(0.95, 0.84, 0.48))

	# World-space crisp outlined labels
	psu_voltage_lbl.add_theme_font_override("font", LabUITheme.get_mono_bold_font())
	psu_voltage_lbl.add_theme_font_size_override("font_size", 18)
	psu_voltage_lbl.add_theme_color_override("font_color", Color(0.32, 0.98, 0.62))

	for wlbl in [fuse_rating_lbl, load_title_lbl]:
		wlbl.add_theme_font_override("font", LabUITheme.get_mono_bold_font())
		wlbl.add_theme_font_size_override("font_size", 13)
		wlbl.add_theme_color_override("font_color", Color(0.96, 0.98, 1.0))
		wlbl.add_theme_constant_override("outline_size", 3)
		wlbl.add_theme_color_override("font_outline_color", Color(0.04, 0.06, 0.08, 0.92))

	# Modal styling
	clear_title.add_theme_font_override("font", LabUITheme.get_title_font())
	clear_title.add_theme_font_size_override("font_size", 30)
	clear_title.add_theme_color_override("font_color", Color(0.38, 0.98, 0.66))
	clear_stats.add_theme_font_override("font", LabUITheme.get_mono_bold_font())
	clear_stats.add_theme_font_size_override("font_size", 15)
	clear_stats.add_theme_color_override("font_color", Color(0.98, 0.88, 0.48))

	help_title.add_theme_font_override("font", LabUITheme.get_title_font())
	help_title.add_theme_font_size_override("font_size", 24)
	help_title.add_theme_color_override("font_color", Color(0.98, 0.86, 0.42))
	help_body.add_theme_font_size_override("font_size", 15)
	help_level_hint.add_theme_font_override("font", LabUITheme.get_mono_bold_font())
	help_level_hint.add_theme_font_size_override("font_size", 14)
	help_level_hint.add_theme_color_override("font_color", Color(0.45, 0.94, 0.72))

	# Drop focus on all persistent HUD buttons
	for btn in [power_btn, fuse_btn, probe_btn, help_btn, mute_btn, menu_btn,
		clear_next_btn, clear_replay_btn, clear_menu_btn, help_close_btn]:
		btn.focus_mode = Control.FOCUS_NONE

	# Style Next button green
	clear_next_btn.add_theme_stylebox_override("normal", LabUITheme.make_panel_style(
		Color(0.14, 0.46, 0.36, 0.98), Color(0.32, 0.88, 0.64, 1.0), 8, 2, 16, 10
	))

func _connect_signals() -> void:
	power_btn.pressed.connect(_on_toggle_power)
	fuse_btn.pressed.connect(_on_replace_fuse)
	probe_btn.pressed.connect(_on_toggle_probe)
	help_btn.pressed.connect(_on_open_help)
	mute_btn.pressed.connect(_on_toggle_mute)
	menu_btn.pressed.connect(_on_return_menu)

	clear_next_btn.pressed.connect(_on_next_level)
	clear_replay_btn.pressed.connect(_on_replay_level)
	clear_menu_btn.pressed.connect(_on_return_menu)
	help_close_btn.pressed.connect(_on_close_help)

func load_level(idx: int) -> void:
	var clamped := clampi(idx, 0, _levels.size() - 1)
	GameState.current_level_index = clamped
	_level = _levels[clamped]

	_power_on = true
	_fuse_blown = false
	_fuse_heat = 0.0
	_hold_timer = 0.0
	_level_cleared = false
	_probed_target = null
	_last_probed_key = ""
	clear_overlay.visible = false
	help_overlay.visible = false
	get_tree().paused = false

	# Clear old slots
	for child in slots_root.get_children():
		child.queue_free()
	_slots_by_stage.clear()
	_all_slots.clear()

	# Configure Power Supply & Fuse visuals
	psu_voltage_lbl.text = "%.1f V" % float(_level["supply_v"])
	fuse_sprite.texture = _tex_fuse_intact
	fuse_heat_glow.visible = false
	fuse_rating_lbl.text = "FUSE %s" % CircuitSolver.format_current(float(_level["fuse_a"]))

	# Configure Load Instrument visuals
	var load_type: String = str(_level["load_type"])
	led_sprite.visible = (load_type == "led")
	motor_sprite.visible = (load_type == "motor")
	motor_fan.visible = (load_type == "motor")
	heater_sprite.visible = (load_type == "heater")
	load_title_lbl.text = "%s\n%s" % [str(_level["load_name"]), CircuitSolver.format_ohms(float(_level["load_r"]))]

	# Spawn ResistorSlot nodes for each stage
	var stages: Array = _level["stages"]
	var stage_count := stages.size()
	var stage_xs: Array[float] = []
	if stage_count == 1:
		stage_xs = [568.0]
	else:
		stage_xs = [492.0, 668.0]
	var max_w: float = float(_level["resistor_max_w"])

	for s_idx in range(stage_count):
		var st: Dictionary = stages[s_idx]
		var slot_count := int(st["slots"])
		var stage_arr: Array[ResistorSlot] = []
		var ys := _compute_slot_ys(slot_count)
		for b_idx in range(slot_count):
			var slot := ResistorSlot.new()
			slot.stage_index = s_idx
			slot.branch_index = b_idx
			slot.max_power_w = max_w
			slot.slot_label = "R%d" % (s_idx + 1) if slot_count == 1 else "R%d%s" % [s_idx + 1, char(97 + b_idx)]
			slot.position = Vector2(stage_xs[s_idx], ys[b_idx])
			slots_root.add_child(slot)
			stage_arr.append(slot)
			_all_slots.append(slot)
		_slots_by_stage.append(stage_arr)

	# Apply any preplaced / locked aged resistors
	var preplaced: Array = _level.get("preplaced", [])
	for p in preplaced:
		var s_i := int(p["stage"])
		var b_i := int(p["slot"])
		if s_i < _slots_by_stage.size() and b_i < _slots_by_stage[s_i].size():
			var item := _find_catalog_item(str(p["id"]))
			if not item.is_empty():
				var slot: ResistorSlot = _slots_by_stage[s_i][b_i]
				slot.set_component(
					str(item["id"]),
					float(item["ohms"]),
					bool(item["is_jumper"]),
					bool(p.get("locked", false)),
					float(p.get("initial_drift", 0.0))
				)

	# Rebuild Component Tray
	_build_tray()

	# Update static HUD headers
	level_title_lbl.text = str(_level["title"])
	concept_lbl.text = str(_level["concept"])
	target_range_lbl.text = "%s – %s" % [
		CircuitSolver.format_current(float(_level["target_min_a"])),
		CircuitSolver.format_current(float(_level["target_max_a"])),
	]
	fuse_spec_lbl.text = "Fuse: %s  •  Res Max: %.2f W" % [
		CircuitSolver.format_current(float(_level["fuse_a"])),
		max_w,
	]
	hint_lbl.text = "Tip: " + str(_level["hint"])
	help_level_hint.text = "Current Level Tip: " + str(_level["hint"])
	hold_bar.value = 0.0

	_refresh_action_buttons()
	_recompute_circuit(0.0)

func _compute_slot_ys(count: int) -> Array[float]:
	if count == 1:
		return [355.0]
	if count == 2:
		return [296.0, 414.0]
	return [262.0, 355.0, 448.0]

func _find_catalog_item(item_id: String) -> Dictionary:
	for item in CircuitSolver.RESISTOR_CATALOG:
		if str(item["id"]) == item_id:
			return item
	return {}

func _build_tray() -> void:
	for child in tray_hbox.get_children():
		child.queue_free()
	_tray_buttons.clear()

	var avail: Array = _level["available"]
	var is_touch := DisplayServer.is_touchscreen_available()
	var card_min := Vector2(104, 72) if is_touch else Vector2(96, 62)

	for i in range(avail.size()):
		var item_id: String = str(avail[i])
		var item := _find_catalog_item(item_id)
		if item.is_empty():
			continue
		var btn := _create_tray_card(item_id, str(item["label"]), float(item["ohms"]), bool(item["is_jumper"]), false, card_min)
		tray_hbox.add_child(btn)
		_tray_buttons[item_id] = btn

	# Add Remove / Eraser tool
	var rem_btn := _create_tray_card("remove", "Remove", 0.0, false, true, card_min)
	tray_hbox.add_child(rem_btn)
	_tray_buttons["remove"] = rem_btn

	if not avail.is_empty():
		_select_tool(str(avail[0]))

func _create_tray_card(item_id: String, label_txt: String, ohms: float, is_jumper: bool, is_eraser: bool, min_sz: Vector2) -> Button:
	var btn := Button.new()
	btn.custom_minimum_size = min_sz
	btn.focus_mode = Control.FOCUS_NONE
	btn.text = ""

	var vbox := VBoxContainer.new()
	vbox.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	vbox.alignment = BoxContainer.ALIGNMENT_CENTER
	vbox.mouse_filter = Control.MOUSE_FILTER_IGNORE
	vbox.add_theme_constant_override("separation", 2)
	btn.add_child(vbox)

	var swatch := ResistorSwatch.new()
	swatch.ohms = ohms
	swatch.is_jumper = is_jumper
	swatch.is_eraser = is_eraser
	swatch.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	vbox.add_child(swatch)

	var lbl := Label.new()
	lbl.text = label_txt
	lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	lbl.mouse_filter = Control.MOUSE_FILTER_IGNORE
	lbl.add_theme_font_override("font", LabUITheme.get_mono_bold_font())
	lbl.add_theme_font_size_override("font_size", 13)
	lbl.add_theme_color_override("font_color", Color(0.96, 0.62, 0.56) if is_eraser else Color(0.95, 0.98, 1.0))
	vbox.add_child(lbl)

	btn.button_down.connect(func() -> void:
		_select_tool(item_id)
		if not is_eraser:
			_dragging_item_id = item_id
	)
	return btn

func _select_tool(item_id: String) -> void:
	_selected_tool_id = item_id
	if _probe_mode:
		_probe_mode = false
		probe_cursor.visible = false
	_refresh_tray_styles()
	_refresh_action_buttons()

func _refresh_tray_styles() -> void:
	var norm_sb := LabUITheme.make_panel_style(Color(0.12, 0.19, 0.25, 0.96), Color(0.28, 0.48, 0.60, 0.90), 7, 2, 6, 4)
	var sel_sb := LabUITheme.make_panel_style(Color(0.18, 0.34, 0.44, 1.0), Color(0.98, 0.78, 0.24, 1.0), 7, 3, 6, 4)
	var rem_sel_sb := LabUITheme.make_panel_style(Color(0.36, 0.14, 0.14, 1.0), Color(0.98, 0.40, 0.36, 1.0), 7, 3, 6, 4)

	for id in _tray_buttons.keys():
		var b: Button = _tray_buttons[id]
		if not _probe_mode and id == _selected_tool_id:
			b.add_theme_stylebox_override("normal", rem_sel_sb if id == "remove" else sel_sb)
		else:
			b.add_theme_stylebox_override("normal", norm_sb)

func _refresh_action_buttons() -> void:
	power_btn.text = "PWR: ON" if _power_on else "PWR: OFF"
	psu_led.color = Color(0.22, 0.96, 0.48) if _power_on else Color(0.38, 0.14, 0.14)
	if _power_on:
		power_btn.add_theme_stylebox_override("normal", LabUITheme.make_panel_style(
			Color(0.12, 0.36, 0.26, 0.96), Color(0.30, 0.85, 0.56, 0.95), 7, 2, 10, 6
		))
	else:
		power_btn.add_theme_stylebox_override("normal", LabUITheme.make_panel_style(
			Color(0.28, 0.16, 0.16, 0.96), Color(0.75, 0.36, 0.34, 0.95), 7, 2, 10, 6
		))

	if _fuse_blown:
		fuse_btn.text = "REPLACE FUSE!"
		fuse_btn.add_theme_stylebox_override("normal", LabUITheme.make_panel_style(
			Color(0.62, 0.16, 0.12, 0.98), Color(1.0, 0.68, 0.22, 1.0), 7, 2, 10, 6
		))
	else:
		fuse_btn.text = "FUSE OK"
		fuse_btn.add_theme_stylebox_override("normal", LabUITheme.make_panel_style(
			Color(0.14, 0.22, 0.29, 0.96), Color(0.32, 0.56, 0.68, 0.95), 7, 2, 10, 6
		))

	if _probe_mode:
		probe_btn.text = "PROBE: ON"
		probe_btn.add_theme_stylebox_override("normal", LabUITheme.make_panel_style(
			Color(0.12, 0.36, 0.46, 0.98), Color(0.34, 0.92, 1.0, 1.0), 7, 2, 10, 6
		))
	else:
		probe_btn.text = "PROBE [P]"
		probe_btn.add_theme_stylebox_override("normal", LabUITheme.make_panel_style(
			Color(0.14, 0.22, 0.29, 0.96), Color(0.32, 0.56, 0.68, 0.95), 7, 2, 10, 6
		))

	mute_btn.text = "MUTE" if AudioManager.is_muted() else "SFX"

func _screen_to_world(screen_pos: Vector2) -> Vector2:
	return get_canvas_transform().affine_inverse() * screen_pos

func _unhandled_input(event: InputEvent) -> void:
	if _level_cleared or help_overlay.visible:
		return

	if event is InputEventKey and event.pressed and not event.echo:
		var kc: Key = event.keycode
		if kc == KEY_P:
			_on_toggle_probe()
		elif kc == KEY_R:
			if _fuse_blown:
				_on_replace_fuse()
		elif kc == KEY_SPACE:
			_on_toggle_power()
		elif kc == KEY_ESCAPE:
			_on_open_help()

	if event is InputEventMouseMotion:
		var world_pos := _screen_to_world(event.position)
		_update_hover_and_probe(world_pos)

	if event is InputEventMouseButton:
		var world_pos := _screen_to_world(event.position)
		_update_hover_and_probe(world_pos)
		if event.button_index == MOUSE_BUTTON_LEFT:
			if event.pressed:
				_handle_world_click(world_pos, false)
			else:
				if not _dragging_item_id.is_empty():
					var slot := _find_slot_at(world_pos)
					if slot != null:
						_place_on_slot(slot, _dragging_item_id)
					_dragging_item_id = ""
		elif event.button_index == MOUSE_BUTTON_RIGHT and event.pressed:
			_handle_world_click(world_pos, true)

func _input(event: InputEvent) -> void:
	# Release drag even if mouse released over UI
	if event is InputEventMouseButton and event.button_index == MOUSE_BUTTON_LEFT and not event.pressed:
		if not _dragging_item_id.is_empty():
			var world_pos := _screen_to_world(event.position)
			var slot := _find_slot_at(world_pos)
			if slot != null:
				_place_on_slot(slot, _dragging_item_id)
			_dragging_item_id = ""

func _find_slot_at(world_pos: Vector2) -> ResistorSlot:
	for slot in _all_slots:
		if slot.contains_world_point(world_pos):
			return slot
	return null

func _update_hover_and_probe(world_pos: Vector2) -> void:
	if _probe_mode:
		probe_cursor.visible = true
		probe_cursor.global_position = world_pos
	else:
		probe_cursor.visible = false

	var found_target: Variant = null
	var target_key := ""

	for slot in _all_slots:
		var hit := slot.contains_world_point(world_pos)
		slot.hovered = hit and not _probe_mode
		slot.probe_highlighted = hit and _probe_mode
		if hit:
			found_target = slot
			target_key = "slot_%d_%d" % [slot.stage_index, slot.branch_index]

	if found_target == null:
		if world_pos.distance_to(glass_fuse.global_position) < 62.0:
			found_target = "fuse"
			target_key = "fuse"
		elif world_pos.distance_to(load_node.global_position) < 66.0:
			found_target = "load"
			target_key = "load"
		elif world_pos.distance_to($PowerSupply.global_position) < 86.0:
			found_target = "psu"
			target_key = "psu"

	if found_target != null:
		_probed_target = found_target
		if _probe_mode and target_key != _last_probed_key:
			AudioManager.play_sfx("probe_beep", 1.0, -10.0)
		_last_probed_key = target_key
	elif not _probe_mode:
		_last_probed_key = ""

func _handle_world_click(world_pos: Vector2, is_right_click: bool) -> void:
	# Clicking blown fuse directly replaces it
	if world_pos.distance_to(glass_fuse.global_position) < 62.0:
		if _fuse_blown:
			_on_replace_fuse()
		else:
			_probed_target = "fuse"
			AudioManager.play_sfx("probe_beep", 1.0, -10.0)
		return

	# Clicking power supply toggles power
	if world_pos.distance_to($PowerSupply.global_position) < 86.0 and not _probe_mode:
		_on_toggle_power()
		return

	# Clicking load inspects it
	if world_pos.distance_to(load_node.global_position) < 66.0:
		_probed_target = "load"
		AudioManager.play_sfx("probe_beep", 1.0, -10.0)
		return

	var slot := _find_slot_at(world_pos)
	if slot == null:
		return

	if _probe_mode:
		_probed_target = slot
		AudioManager.play_sfx("probe_beep", 1.05, -8.0)
		return

	if is_right_click or _selected_tool_id == "remove":
		if slot.placed and not slot.locked:
			slot.clear_component()
			AudioManager.play_sfx("remove")
			_hold_timer = 0.0
			_recompute_circuit(0.0)
		return

	if not _selected_tool_id.is_empty():
		# Clicking same resistor toggles it off; otherwise places selected resistor
		if slot.placed and slot.item_id == _selected_tool_id and not slot.locked:
			slot.clear_component()
			AudioManager.play_sfx("remove")
		else:
			_place_on_slot(slot, _selected_tool_id)

func _place_on_slot(slot: ResistorSlot, item_id: String) -> void:
	if slot.locked:
		AudioManager.play_sfx("remove", 0.7)
		return
	var item := _find_catalog_item(item_id)
	if item.is_empty():
		return
	slot.set_component(item_id, float(item["ohms"]), bool(item["is_jumper"]))
	AudioManager.play_sfx("snap", randf_range(0.96, 1.05))
	_probed_target = slot
	_hold_timer = 0.0
	_recompute_circuit(0.0)

func _process(delta: float) -> void:
	if _level_cleared:
		return

	# Camera micro-shake on fuse blow
	if _shake_time > 0.0:
		_shake_time = maxf(0.0, _shake_time - delta)
		var mag := (_shake_time / 0.28) * 7.0
		camera.offset = Vector2(randf_range(-mag, mag), randf_range(-mag, mag))
	else:
		camera.offset = Vector2.ZERO

	_recompute_circuit(delta)
	_update_visual_loads(delta)
	_update_hud_and_probe()

func _recompute_circuit(delta: float) -> void:
	var supply_v := float(_level["supply_v"])
	var load_r := float(_level["load_r"])
	var fuse_a := float(_level["fuse_a"])
	var max_w := float(_level["resistor_max_w"])
	var target_min := float(_level["target_min_a"])
	var target_max := float(_level["target_max_a"])
	var hold_needed := float(_level["hold_time"])

	# Build solver input
	var stage_dicts: Array = []
	for stage_arr in _slots_by_stage:
		var arr: Array = []
		for slot in stage_arr:
			arr.append((slot as ResistorSlot).get_solver_dict())
		stage_dicts.append(arr)

	var sol := CircuitSolver.solve(supply_v, load_r, _power_on, _fuse_blown, stage_dicts)
	_last_solution = sol

	var i_total := float(sol["i_total"])
	var any_tripped := false
	var any_overheating := false

	# Update per-resistor thermal & fatigue model
	_smoke_emit_accum += delta
	var emit_smoke_tick := false
	if _smoke_emit_accum >= 0.22:
		_smoke_emit_accum = 0.0
		emit_smoke_tick = true

	var slot_results: Array = sol["slots"]
	for s_idx in range(_slots_by_stage.size()):
		var stage_arr: Array = _slots_by_stage[s_idx]
		var res_arr: Array = slot_results[s_idx]
		for b_idx in range(stage_arr.size()):
			var slot: ResistorSlot = stage_arr[b_idx]
			var s_res: Dictionary = res_arr[b_idx]
			slot.last_current = float(s_res["current"])
			slot.last_voltage = float(s_res["voltage"])
			slot.last_power = float(s_res["power"])

			if slot.thermal_tripped:
				any_tripped = true
				slot.cooldown_timer = maxf(0.0, slot.cooldown_timer - delta)
				slot.temperature = lerpf(slot.temperature, 35.0, delta * 0.9)
				if emit_smoke_tick and slot.cooldown_timer > 1.0:
					circuit_canvas.spawn_smoke_puff(slot.global_position)
				if slot.cooldown_timer <= 0.0:
					slot.thermal_tripped = false
				slot.queue_redraw()
				continue

			if slot.placed and not slot.is_jumper and _power_on and not _fuse_blown and not bool(sol["is_open"]):
				var p_ratio := slot.last_power / maxf(max_w, 0.01)
				var target_temp := 25.0 + p_ratio * 78.0
				if p_ratio > 1.0:
					target_temp += (p_ratio - 1.0) * 145.0
				var rate := 2.6 if target_temp > slot.temperature else 1.4
				slot.temperature = lerpf(slot.temperature, target_temp, clampf(delta * rate, 0.0, 1.0))

				# Sustained heavy load causes subtle fatigue resistance drift
				if p_ratio > 0.88:
					slot.drift = minf(0.22, slot.drift + delta * 0.014 * (p_ratio - 0.80))
				if p_ratio > 1.05:
					any_overheating = true
					if emit_smoke_tick and slot.temperature > 95.0:
						circuit_canvas.spawn_smoke_puff(slot.global_position)

				# Thermal overload trip!
				if slot.temperature >= 128.0:
					slot.thermal_tripped = true
					slot.cooldown_timer = 3.2
					AudioManager.play_sfx("smoke_hiss", randf_range(0.92, 1.08), -3.0)
					circuit_canvas.spawn_smoke_puff(slot.global_position)
					_hold_timer = 0.0
					any_tripped = true
			else:
				slot.temperature = lerpf(slot.temperature, 25.0, clampf(delta * 1.6, 0.0, 1.0))

	# Glass fuse heating & blow check
	if _power_on and not _fuse_blown and i_total > fuse_a:
		var overload := i_total / maxf(fuse_a, 0.001)
		_fuse_heat += delta * (2.6 + (overload - 1.0) * 6.0)
		fuse_heat_glow.visible = true
		fuse_heat_glow.color = Color(1.0, 0.42, 0.10, clampf(_fuse_heat * 0.8, 0.25, 0.85))
		_hold_timer = 0.0
		if _fuse_heat >= 1.0:
			_blow_fuse()
	else:
		_fuse_heat = maxf(0.0, _fuse_heat - delta * 4.0)
		fuse_heat_glow.visible = _fuse_heat > 0.05

	# Target zone stabilization timer
	var in_target := (
		_power_on
		and not _fuse_blown
		and not bool(sol["is_open"])
		and not any_tripped
		and not any_overheating
		and i_total >= target_min
		and i_total <= target_max
	)
	if in_target:
		_hold_timer += delta
		if _hold_timer >= hold_needed:
			_trigger_level_clear()
	else:
		_hold_timer = maxf(0.0, _hold_timer - delta * 2.5)

	# Electrical hum proportional to active current
	if _power_on and not _fuse_blown and not bool(sol["is_open"]):
		AudioManager.set_hum_intensity(clampf(i_total / maxf(target_max, 0.01) * 0.7, 0.05, 1.0))
	else:
		AudioManager.set_hum_intensity(0.0)

	# Rebuild animated wire geometry
	_rebuild_wires(sol)

func _blow_fuse() -> void:
	_fuse_blown = true
	_fuse_heat = 0.0
	fuse_heat_glow.visible = false
	fuse_sprite.texture = _tex_fuse_blown
	_shake_time = 0.28
	AudioManager.play_sfx("fuse_pop", randf_range(0.95, 1.05), -2.0)
	circuit_canvas.spawn_fuse_sparks(glass_fuse.global_position)
	GameState.record_fuse_blown()
	_refresh_action_buttons()

func _trigger_level_clear() -> void:
	_level_cleared = true
	AudioManager.set_hum_intensity(0.0)
	AudioManager.play_sfx("level_clear", 1.0, -3.0)
	GameState.mark_level_cleared(GameState.current_level_index)

	var is_last := GameState.current_level_index >= _levels.size() - 1
	clear_title.text = "ALL BENCH LABS MASTERED!" if is_last else "CIRCUIT STABILIZED!"
	clear_summary.text = "%s powered safely within fuse and thermal limits." % str(_level["load_name"])
	clear_stats.text = "V = %.1f V   |   R_eq = %s   |   I = %s   |   P_load = %s" % [
		float(_level["supply_v"]),
		CircuitSolver.format_ohms(float(_last_solution["r_total"])),
		CircuitSolver.format_current(float(_last_solution["i_total"])),
		CircuitSolver.format_power(float(_last_solution["p_load"])),
	]
	clear_next_btn.text = "BACK TO LABS" if is_last else "NEXT LEVEL"
	clear_overlay.visible = true

func _rebuild_wires(sol: Dictionary) -> void:
	var segs: Array[Dictionary] = []
	var active_main := _power_on and not _fuse_blown and not bool(sol["is_open"])
	var i_tot := float(sol["i_total"])

	var psu_pos: Vector2 = $PowerSupply.global_position
	var psu_plus := psu_pos + Vector2(82.0, -34.0)
	var psu_minus := psu_pos + Vector2(82.0, 34.0)

	var fuse_left := glass_fuse.global_position + Vector2(-62.0, 0.0)
	var fuse_right := glass_fuse.global_position + Vector2(62.0, 0.0)

	# 1. PSU(+) -> Fuse Left (Red +V rail)
	segs.append({
		"points": PackedVector2Array([psu_plus, Vector2(262, psu_plus.y), Vector2(262, fuse_left.y), fuse_left]),
		"color": Color(0.88, 0.24, 0.22),
		"current": i_tot,
		"active": active_main,
	})

	# 2. Fuse Right -> Stage 0 left bus
	var first_slot: ResistorSlot = _slots_by_stage[0][0]
	var stage0_left_bus_x: float = first_slot.get_left_terminal_global().x - 24.0
	var bus_mid_y := 355.0
	segs.append({
		"points": PackedVector2Array([fuse_right, Vector2(stage0_left_bus_x, fuse_right.y), Vector2(stage0_left_bus_x, bus_mid_y)]),
		"color": Color(0.92, 0.44, 0.18),
		"current": i_tot,
		"active": active_main,
	})

	var slot_results: Array = sol["slots"]
	var prev_right_bus_x: float = stage0_left_bus_x

	for s_idx in range(_slots_by_stage.size()):
		var stage_arr: Array = _slots_by_stage[s_idx]
		var res_arr: Array = slot_results[s_idx]
		var left_bus_x: float = stage_arr[0].get_left_terminal_global().x - 24.0
		var right_bus_x: float = stage_arr[0].get_right_terminal_global().x + 24.0

		if s_idx > 0:
			segs.append({
				"points": PackedVector2Array([Vector2(prev_right_bus_x, bus_mid_y), Vector2(left_bus_x, bus_mid_y)]),
				"color": Color(0.92, 0.62, 0.20),
				"current": i_tot,
				"active": active_main,
			})

		for b_idx in range(stage_arr.size()):
			var slot: ResistorSlot = stage_arr[b_idx]
			var s_res: Dictionary = res_arr[b_idx]
			var lt := slot.get_left_terminal_global()
			var rt := slot.get_right_terminal_global()
			var b_active := active_main and bool(s_res["active"])
			var b_curr := float(s_res["current"])
			var col := Color(0.94, 0.68, 0.24) if b_active else Color(0.45, 0.50, 0.56)

			segs.append({
				"points": PackedVector2Array([Vector2(left_bus_x, bus_mid_y), Vector2(left_bus_x, lt.y), lt]),
				"color": col,
				"current": b_curr,
				"active": b_active,
			})
			segs.append({
				"points": PackedVector2Array([rt, Vector2(right_bus_x, rt.y), Vector2(right_bus_x, bus_mid_y)]),
				"color": col,
				"current": b_curr,
				"active": b_active,
			})

		prev_right_bus_x = right_bus_x

	# 3. Last Stage Right Bus -> Load Instrument Left
	var load_left := load_node.global_position + Vector2(-56.0, 0.0)
	var load_right := load_node.global_position + Vector2(56.0, 0.0)
	segs.append({
		"points": PackedVector2Array([Vector2(prev_right_bus_x, bus_mid_y), load_left]),
		"color": Color(0.94, 0.62, 0.22),
		"current": i_tot,
		"active": active_main,
	})

	# 4. Load Instrument Right -> GND Return Rail -> PSU(-) (Blue/Dark GND)
	var gnd_y := 526.0
	segs.append({
		"points": PackedVector2Array([
			load_right,
			Vector2(load_right.x + 18.0, load_right.y),
			Vector2(load_right.x + 18.0, gnd_y),
			Vector2(262.0, gnd_y),
			Vector2(262.0, psu_minus.y),
			psu_minus,
		]),
		"color": Color(0.22, 0.52, 0.88),
		"current": i_tot,
		"active": active_main,
	})

	circuit_canvas.set_wires(segs)

func _update_visual_loads(delta: float) -> void:
	var load_type: String = str(_level["load_type"])
	var i_tot := float(_last_solution.get("i_total", 0.0))
	var target_mid := (float(_level["target_min_a"]) + float(_level["target_max_a"])) * 0.5
	var norm := clampf(i_tot / maxf(target_mid, 0.001), 0.0, 1.5)

	if load_type == "led":
		_load_glow_color = Color(1.0, 0.20, 0.16)
		_load_glow_intensity = lerpf(_load_glow_intensity, clampf(norm, 0.0, 1.3), delta * 8.0)
		led_sprite.modulate = Color(1.0, 1.0, 1.0).lerp(Color(1.25, 0.95, 0.95), clampf(_load_glow_intensity, 0.0, 1.0))
	elif load_type == "motor":
		_load_glow_color = Color(0.35, 0.82, 1.0)
		_load_glow_intensity = lerpf(_load_glow_intensity, clampf(norm * 0.45, 0.0, 0.5), delta * 5.0)
		# Motor stalls when starved (<55% target), spins smoothly in target zone!
		var spin_speed := 0.0
		if norm > 0.12:
			if norm < 0.65:
				spin_speed = norm * 3.5 # sluggish/stalling
			else:
				spin_speed = 6.0 + norm * 14.0
		motor_fan.rotation += spin_speed * delta
	elif load_type == "heater":
		_load_glow_color = Color(1.0, 0.46, 0.10)
		_load_glow_intensity = lerpf(_load_glow_intensity, clampf(norm, 0.0, 1.3), delta * 3.5)
		heater_sprite.modulate = Color(1.0, 1.0, 1.0).lerp(Color(1.30, 0.78, 0.54), clampf(_load_glow_intensity * 0.75, 0.0, 1.0))

	load_glow_node.queue_redraw()

func _draw_load_glow() -> void:
	if _load_glow_intensity <= 0.03:
		return
	var c := _load_glow_color
	load_glow_node.draw_circle(Vector2.ZERO, 62.0 * clampf(_load_glow_intensity, 0.3, 1.25), Color(c.r, c.g, c.b, 0.18 * _load_glow_intensity))
	load_glow_node.draw_circle(Vector2.ZERO, 38.0 * clampf(_load_glow_intensity, 0.3, 1.2), Color(c.r, c.g, c.b, 0.36 * _load_glow_intensity))
	load_glow_node.draw_circle(Vector2.ZERO, 20.0, Color(1.0, 0.90, 0.75, 0.25 * _load_glow_intensity))

func _update_hud_and_probe() -> void:
	var i_tot := float(_last_solution.get("i_total", 0.0))
	var r_tot := float(_last_solution.get("r_total", -1.0))
	var p_load := float(_last_solution.get("p_load", 0.0))
	var target_min := float(_level["target_min_a"])
	var target_max := float(_level["target_max_a"])
	var hold_needed := float(_level["hold_time"])

	ammeter_val.text = CircuitSolver.format_current(i_tot)
	req_val.text = CircuitSolver.format_ohms(r_tot)
	power_val.text = CircuitSolver.format_power(p_load)
	hold_bar.value = clampf((_hold_timer / maxf(hold_needed, 0.1)) * 100.0, 0.0, 100.0)

	# Status banner & ammeter color
	var any_tripped := false
	var any_hot := false
	for slot in _all_slots:
		if slot.thermal_tripped:
			any_tripped = true
		elif slot.temperature > 92.0:
			any_hot = true

	if _fuse_blown:
		ammeter_val.add_theme_color_override("font_color", Color(1.0, 0.32, 0.28))
		status_banner_lbl.text = "FUSE BLOWN! Click 'REPLACE FUSE' or raise resistance."
		status_banner_lbl.add_theme_color_override("font_color", Color(1.0, 0.38, 0.32))
	elif not _power_on:
		ammeter_val.add_theme_color_override("font_color", Color(0.60, 0.68, 0.74))
		status_banner_lbl.text = "POWER OFF — Flip PWR ON when ready."
		status_banner_lbl.add_theme_color_override("font_color", Color(0.75, 0.82, 0.88))
	elif bool(_last_solution.get("is_open", true)):
		ammeter_val.add_theme_color_override("font_color", Color(0.60, 0.68, 0.74))
		status_banner_lbl.text = "OPEN CIRCUIT — Place resistors to complete the path."
		status_banner_lbl.add_theme_color_override("font_color", Color(0.72, 0.84, 0.94))
	elif any_tripped:
		ammeter_val.add_theme_color_override("font_color", Color(1.0, 0.44, 0.22))
		status_banner_lbl.text = "THERMAL SHUTDOWN! Split current across parallel resistors."
		status_banner_lbl.add_theme_color_override("font_color", Color(1.0, 0.44, 0.26))
	elif i_tot > float(_level["fuse_a"]):
		ammeter_val.add_theme_color_override("font_color", Color(1.0, 0.28, 0.24))
		status_banner_lbl.text = "OVERCURRENT! Fuse heating up..."
		status_banner_lbl.add_theme_color_override("font_color", Color(1.0, 0.34, 0.26))
	elif i_tot < target_min:
		ammeter_val.add_theme_color_override("font_color", Color(0.42, 0.78, 1.0))
		status_banner_lbl.text = "STARVED — Lower R_eq to deliver more current."
		status_banner_lbl.add_theme_color_override("font_color", Color(0.45, 0.82, 1.0))
	elif i_tot > target_max:
		ammeter_val.add_theme_color_override("font_color", Color(1.0, 0.68, 0.24))
		status_banner_lbl.text = "TOO HIGH — Increase R_eq slightly."
		status_banner_lbl.add_theme_color_override("font_color", Color(1.0, 0.74, 0.28))
	elif any_hot:
		ammeter_val.add_theme_color_override("font_color", Color(1.0, 0.66, 0.22))
		status_banner_lbl.text = "RESISTOR OVERHEATING! Use parallel branches to share W."
		status_banner_lbl.add_theme_color_override("font_color", Color(1.0, 0.56, 0.24))
	else:
		ammeter_val.add_theme_color_override("font_color", Color(0.36, 0.98, 0.64))
		status_banner_lbl.text = "TARGET LOCKED! Stabilizing %.1fs / %.1fs" % [_hold_timer, hold_needed]
		status_banner_lbl.add_theme_color_override("font_color", Color(0.38, 0.98, 0.66))

	# Update Multimeter Probe Inspector
	if _probed_target is ResistorSlot:
		var slot: ResistorSlot = _probed_target
		if not is_instance_valid(slot):
			_probed_target = null
		elif not slot.placed:
			probe_comp_lbl.text = "Slot %s (Empty)" % slot.slot_label
			probe_readout_lbl.text = "Status: Open terminal\nPlace a resistor or jumper wire here."
		elif slot.is_jumper:
			probe_comp_lbl.text = "Slot %s — Jumper Wire" % slot.slot_label
			probe_readout_lbl.text = "R = 0 Ω (Short Bridge)\nV_drop = 0.00 V\nI_branch = %s\nP = 0 mW" % CircuitSolver.format_current(slot.last_current)
		else:
			var r_eff := slot.get_effective_ohms()
			var drift_pct := int(round(slot.drift * 100.0))
			var drift_note := "  [DRIFT +%d%%]" % drift_pct if drift_pct > 0 else ""
			var state_note := "\nSTATE: THERMAL TRIP!" if slot.thermal_tripped else ""
			probe_comp_lbl.text = "Slot %s — %s Resistor" % [slot.slot_label, CircuitSolver.format_ohms(slot.nominal_ohms)]
			probe_readout_lbl.text = "R_actual: %s%s\nV_drop:   %.2f V\nI_branch: %s\nPower:    %s / %.2f W\nTemp:     %.0f °C%s" % [
				CircuitSolver.format_ohms(r_eff),
				drift_note,
				slot.last_voltage,
				CircuitSolver.format_current(slot.last_current),
				CircuitSolver.format_power(slot.last_power),
				slot.max_power_w,
				slot.temperature,
				state_note,
			]
	elif _probed_target is String and _probed_target == "fuse":
		probe_comp_lbl.text = "Glass Cartridge Fuse"
		probe_readout_lbl.text = "Rating:  %s\nCurrent: %s\nStatus:  %s" % [
			CircuitSolver.format_current(float(_level["fuse_a"])),
			CircuitSolver.format_current(i_tot),
			"BLOWN (Click to Replace)" if _fuse_blown else "INTACT",
		]
	elif _probed_target is String and _probed_target == "load":
		probe_comp_lbl.text = str(_level["load_name"])
		probe_readout_lbl.text = "R_load:  %s\nV_load:  %.2f V\nI_load:  %s\nP_load:  %s\nTarget:  %s – %s" % [
			CircuitSolver.format_ohms(float(_level["load_r"])),
			float(_last_solution.get("v_load", 0.0)),
			CircuitSolver.format_current(i_tot),
			CircuitSolver.format_power(p_load),
			CircuitSolver.format_current(target_min),
			CircuitSolver.format_current(target_max),
		]
	elif _probed_target is String and _probed_target == "psu":
		probe_comp_lbl.text = "Bench DC Power Supply"
		probe_readout_lbl.text = "Output:  %.1f V DC\nTotal I: %s\nTotal P: %s\nSwitch:  %s" % [
			float(_level["supply_v"]),
			CircuitSolver.format_current(i_tot),
			CircuitSolver.format_power(float(_last_solution.get("p_total", 0.0))),
			"ON" if _power_on else "OFF",
		]

func _on_toggle_power() -> void:
	_power_on = not _power_on
	_hold_timer = 0.0
	AudioManager.play_sfx("switch")
	_refresh_action_buttons()
	_recompute_circuit(0.0)

func _on_replace_fuse() -> void:
	if not _fuse_blown:
		AudioManager.play_sfx("probe_beep", 1.1, -10.0)
		return
	_fuse_blown = false
	_fuse_heat = 0.0
	fuse_sprite.texture = _tex_fuse_intact
	fuse_heat_glow.visible = false
	_hold_timer = 0.0
	AudioManager.play_sfx("snap", 0.9)
	_refresh_action_buttons()
	_recompute_circuit(0.0)

func _on_toggle_probe() -> void:
	_probe_mode = not _probe_mode
	probe_cursor.visible = _probe_mode
	if _probe_mode:
		probe_cursor.global_position = get_global_mouse_position()
	AudioManager.play_sfx("probe_beep" if _probe_mode else "switch", 1.0, -8.0)
	_refresh_tray_styles()
	_refresh_action_buttons()

func _on_open_help() -> void:
	AudioManager.play_sfx("switch")
	help_overlay.visible = true
	get_tree().paused = true

func _on_close_help() -> void:
	AudioManager.play_sfx("switch")
	help_overlay.visible = false
	get_tree().paused = false

func _on_toggle_mute() -> void:
	var next_mute := not AudioManager.is_muted()
	AudioManager.set_muted(next_mute)
	GameState.muted = next_mute
	GameState.save_now()
	_refresh_action_buttons()
	if not next_mute:
		AudioManager.play_sfx("switch")

func _on_next_level() -> void:
	AudioManager.play_sfx("switch")
	if GameState.current_level_index + 1 < _levels.size():
		load_level(GameState.current_level_index + 1)
	else:
		get_tree().change_scene_to_file("res://scenes/title_screen.tscn")

func _on_replay_level() -> void:
	AudioManager.play_sfx("switch")
	load_level(GameState.current_level_index)

func _on_return_menu() -> void:
	AudioManager.set_hum_intensity(0.0)
	AudioManager.play_sfx("switch")
	get_tree().paused = false
	get_tree().change_scene_to_file("res://scenes/title_screen.tscn")
