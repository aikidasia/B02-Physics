extends Node2D

const COMP_SCENE: PackedScene = preload("res://scenes/optical_component.tscn")

@onready var _bg_sprite: Sprite2D = $BenchBackground
@onready var _components_root: Node2D = $ComponentsLayer
@onready var _beam_renderer: Node2D = $BeamRenderer

# HUD nodes
@onready var _hud_root: Control = $HUDLayer/RootMargin
@onready var _level_title_lbl: Label = $HUDLayer/RootMargin/Layout/TopBar/LeftCard/VBox/TitleLabel
@onready var _objective_lbl: Label = $HUDLayer/RootMargin/Layout/TopBar/LeftCard/VBox/ObjectiveLabel
@onready var _focus_bar_wrap: VBoxContainer = $HUDLayer/RootMargin/Layout/TopBar/RightBar/FocusWrap
@onready var _focus_lbl: Label = $HUDLayer/RootMargin/Layout/TopBar/RightBar/FocusWrap/FocusLabel
@onready var _focus_bar: ProgressBar = $HUDLayer/RootMargin/Layout/TopBar/RightBar/FocusWrap/FocusBar
@onready var _formulas_btn: Button = $HUDLayer/RootMargin/Layout/TopBar/RightBar/FormulasButton
@onready var _angles_btn: Button = $HUDLayer/RootMargin/Layout/TopBar/RightBar/AnglesButton
@onready var _reset_btn: Button = $HUDLayer/RootMargin/Layout/TopBar/RightBar/ResetButton
@onready var _mute_btn: Button = $HUDLayer/RootMargin/Layout/TopBar/RightBar/MuteButton
@onready var _menu_btn: Button = $HUDLayer/RootMargin/Layout/TopBar/RightBar/MenuButton

@onready var _formula_card: PanelContainer = $HUDLayer/RootMargin/Layout/MiddleRow/FormulaCard
@onready var _formula_body: Label = $HUDLayer/RootMargin/Layout/MiddleRow/FormulaCard/VBox/FormulaBody

@onready var _optician_btn: Button = $HUDLayer/RootMargin/Layout/BottomArea/HelperRow/OpticianButton
@onready var _tip_card: PanelContainer = $HUDLayer/RootMargin/Layout/BottomArea/HelperRow/TipCard
@onready var _tip_lbl: Label = $HUDLayer/RootMargin/Layout/BottomArea/HelperRow/TipCard/TipLabel

@onready var _sel_bar: PanelContainer = $HUDLayer/RootMargin/Layout/BottomArea/HelperRow/SelectionBar
@onready var _sel_name_lbl: Label = $HUDLayer/RootMargin/Layout/BottomArea/HelperRow/SelectionBar/HBox/SelName
@onready var _rot_left_btn: Button = $HUDLayer/RootMargin/Layout/BottomArea/HelperRow/SelectionBar/HBox/RotLeftBtn
@onready var _rot_right_btn: Button = $HUDLayer/RootMargin/Layout/BottomArea/HelperRow/SelectionBar/HBox/RotRightBtn
@onready var _cycle_mat_btn: Button = $HUDLayer/RootMargin/Layout/BottomArea/HelperRow/SelectionBar/HBox/CycleMatBtn
@onready var _delete_btn: Button = $HUDLayer/RootMargin/Layout/BottomArea/HelperRow/SelectionBar/HBox/DeleteBtn

@onready var _tray_row: HBoxContainer = $HUDLayer/RootMargin/Layout/BottomArea/TrayPanel/TrayScroll/TrayRow

# Victory modal
@onready var _modal_layer: CanvasLayer = $ModalLayer
@onready var _modal_root: Control = $ModalLayer/ModalMargin
@onready var _vic_title: Label = $ModalLayer/ModalMargin/CenterBox/VictoryCard/VBox/TitleLabel
@onready var _vic_desc: Label = $ModalLayer/ModalMargin/CenterBox/VictoryCard/VBox/DescLabel
@onready var _vic_formula: Label = $ModalLayer/ModalMargin/CenterBox/VictoryCard/VBox/FormulaLabel
@onready var _vic_next_btn: Button = $ModalLayer/ModalMargin/CenterBox/VictoryCard/VBox/ButtonRow/NextButton
@onready var _vic_replay_btn: Button = $ModalLayer/ModalMargin/CenterBox/VictoryCard/VBox/ButtonRow/ReplayButton
@onready var _vic_menu_btn: Button = $ModalLayer/ModalMargin/CenterBox/VictoryCard/VBox/ButtonRow/MenuButton

var _palette: Array[Dictionary] = []
var _palette_remaining: Array[int] = []
var _palette_buttons: Array[Button] = []
var _selected_comp: Node2D = null
var _hovered_comp: Node2D = null
var _dragging_comp: Node2D = null
var _rotating_comp: Node2D = null
var _drag_offset: Vector2 = Vector2.ZERO
var _rotate_start_angle: float = 0.0
var _rotate_start_pointer_angle: float = 0.0
var _was_all_satisfied: bool = false
var _satisfied_hold: float = 0.0
var _level_won: bool = false
var _show_tip: bool = true

const BENCH_BOUNDS := Rect2(20, 74, 1240, 520)

func _ready() -> void:
	if has_node("/root/PillowfortGamepad"):
		PillowfortGamepad.clear_controls()

	var theme := LabUITheme.build_theme()
	_hud_root.theme = theme
	_modal_root.theme = theme
	_modal_layer.visible = false
	_modal_layer.process_mode = Node.PROCESS_MODE_ALWAYS

	_style_hud()
	_connect_hud_signals()
	_fit_background()
	get_viewport().size_changed.connect(_fit_background)

	_load_current_mode()

func _fit_background() -> void:
	if _bg_sprite == null or _bg_sprite.texture == null:
		return
	var vp_size := get_viewport_rect().size
	var tex_size := _bg_sprite.texture.get_size()
	var scale_x := vp_size.x / maxf(1.0, tex_size.x)
	var scale_y := vp_size.y / maxf(1.0, tex_size.y)
	var s := maxf(scale_x, scale_y)
	_bg_sprite.scale = Vector2(s, s)
	_bg_sprite.position = vp_size * 0.5

func _style_hud() -> void:
	var display_font := LabUITheme.make_display_font()
	var touch := LabUITheme.is_touch()
	_level_title_lbl.add_theme_font_override("font", display_font)
	_level_title_lbl.add_theme_font_size_override("font_size", 22 if touch else 19)
	_level_title_lbl.add_theme_color_override("font_color", LabUITheme.COL_BRASS_BRIGHT)

	_objective_lbl.add_theme_font_size_override("font_size", 15 if touch else 13)
	_objective_lbl.add_theme_color_override("font_color", LabUITheme.COL_TEXT_PRIMARY)

	_formula_card.add_theme_stylebox_override("panel", LabUITheme.make_panel_style(Color(0.06, 0.10, 0.16, 0.94), LabUITheme.COL_CYAN_GLOW, 10, 2, 14, 10))
	_tip_card.add_theme_stylebox_override("panel", LabUITheme.make_panel_style(Color(0.08, 0.13, 0.20, 0.93), LabUITheme.COL_BRASS, 10, 2, 12, 8))
	_sel_bar.add_theme_stylebox_override("panel", LabUITheme.make_panel_style(Color(0.09, 0.14, 0.22, 0.96), LabUITheme.COL_BRASS_BRIGHT, 10, 2, 12, 6))

	_vic_title.add_theme_font_override("font", display_font)
	_vic_title.add_theme_font_size_override("font_size", 34)
	_vic_title.add_theme_color_override("font_color", LabUITheme.COL_BRASS_BRIGHT)
	_vic_formula.add_theme_color_override("font_color", LabUITheme.COL_CYAN_GLOW)

	if touch:
		for btn in [_formulas_btn, _angles_btn, _reset_btn, _mute_btn, _menu_btn, _rot_left_btn, _rot_right_btn, _cycle_mat_btn, _delete_btn]:
			btn.custom_minimum_size = Vector2(72, 48)

func _connect_hud_signals() -> void:
	_formulas_btn.pressed.connect(func():
		AudioManager.play_sfx("click")
		GameState.show_formulas = not GameState.show_formulas
		_formula_card.visible = GameState.show_formulas
	)
	_angles_btn.pressed.connect(func():
		AudioManager.play_sfx("click")
		GameState.show_normals = not GameState.show_normals
		_angles_btn.text = "Angles: ON" if GameState.show_normals else "Angles: OFF"
		_retrace()
	)
	_reset_btn.pressed.connect(func():
		AudioManager.play_sfx("remove")
		_load_current_mode()
	)
	_mute_btn.pressed.connect(func():
		AudioManager.set_muted(not AudioManager.is_muted)
		_mute_btn.text = "Muted" if AudioManager.is_muted else "Sound"
	)
	_menu_btn.pressed.connect(func():
		AudioManager.play_sfx("click")
		get_tree().change_scene_to_file("res://scenes/title_screen.tscn")
	)
	_optician_btn.pressed.connect(func():
		AudioManager.play_sfx("click")
		_show_tip = not _show_tip
		_tip_card.visible = _show_tip
	)
	_rot_left_btn.pressed.connect(func(): _rotate_selected(-15.0))
	_rot_right_btn.pressed.connect(func(): _rotate_selected(15.0))
	_cycle_mat_btn.pressed.connect(_cycle_selected_property)
	_delete_btn.pressed.connect(_delete_selected)

	_vic_next_btn.pressed.connect(_on_next_level)
	_vic_replay_btn.pressed.connect(func():
		AudioManager.play_sfx("click")
		_modal_layer.visible = false
		_load_current_mode()
	)
	_vic_menu_btn.pressed.connect(func():
		AudioManager.play_sfx("click")
		get_tree().change_scene_to_file("res://scenes/title_screen.tscn")
	)

func _load_current_mode() -> void:
	for child in _components_root.get_children():
		child.queue_free()

	_selected_comp = null
	_hovered_comp = null
	_dragging_comp = null
	_rotating_comp = null
	_was_all_satisfied = false
	_satisfied_hold = 0.0
	_level_won = false
	_modal_layer.visible = false
	_formula_card.visible = GameState.show_formulas
	_angles_btn.text = "Angles: ON" if GameState.show_normals else "Angles: OFF"
	_mute_btn.text = "Muted" if AudioManager.is_muted else "Sound"

	_palette.clear()
	_palette_remaining.clear()

	if GameState.is_sandbox:
		_level_title_lbl.text = "Optical Sandbox Bench"
		_objective_lbl.text = "Experiment freely with lenses, Snell's Law glass blocks, TIR fiber pipes, prisms & color filters!"
		_tip_lbl.text = "Tip: Click or drag any optical tool onto the bench. Select an item to rotate it (drag handle or Q/E) or cycle glass refractive index (n)!"
		_focus_bar_wrap.visible = false
		for item in GameState.SANDBOX_PALETTE:
			_palette.append(item.duplicate(true))
			_palette_remaining.append(99)
		# Seed sandbox with one movable white emitter and a Crown Prism so a rainbow shines immediately!
		_spawn_component({
			"type": "emitter",
			"pos": Vector2(180, 260),
			"rot_deg": 0.0,
			"beam_mode": "parallel",
			"beam_color": "white",
			"beam_width": 54.0,
			"ray_count": 3,
		}, false, -1)
		_spawn_component({
			"type": "prism",
			"pos": Vector2(520, 290),
			"rot_deg": 0.0,
			"n": 1.52,
		}, false, -1)
	else:
		var lvl := GameState.get_current_level()
		_level_title_lbl.text = str(lvl["title"])
		_objective_lbl.text = str(lvl["objective"])
		_tip_lbl.text = str(lvl["tip"])
		_focus_bar_wrap.visible = true
		_focus_bar.value = 0.0
		_focus_lbl.text = "Alignment: 0%"
		for fcfg in lvl["fixed"]:
			_spawn_component(fcfg, true, -1)
		for item in lvl["palette"]:
			_palette.append(item.duplicate(true))
			_palette_remaining.append(int(item.get("count", 1)))

	_show_tip = true
	_tip_card.visible = true
	_rebuild_tray()
	_update_selection_ui()
	call_deferred("_retrace")

func _spawn_component(cfg: Dictionary, locked: bool, palette_idx: int) -> Node2D:
	var comp: Node2D = COMP_SCENE.instantiate()
	comp.set_meta("palette_idx", palette_idx)
	_components_root.add_child(comp)
	comp.setup_from_dict(cfg, locked)
	return comp

func _rebuild_tray() -> void:
	for child in _tray_row.get_children():
		child.queue_free()
	_palette_buttons.clear()

	var touch := LabUITheme.is_touch()
	for i in range(_palette.size()):
		var item: Dictionary = _palette[i]
		var rem: int = _palette_remaining[i]
		var btn := Button.new()
		btn.focus_mode = Control.FOCUS_NONE
		btn.custom_minimum_size = Vector2(128 if touch else 118, 66 if touch else 54)
		var lbl: String = str(item.get("label", item["type"]))
		btn.text = lbl if GameState.is_sandbox else ("%s (×%d)" % [lbl, rem])
		btn.disabled = (not GameState.is_sandbox and rem <= 0)
		btn.add_theme_font_size_override("font_size", 15 if touch else 13)
		btn.button_down.connect(_on_tray_item_down.bind(i))
		_tray_row.add_child(btn)
		_palette_buttons.append(btn)

func _refresh_tray_counts() -> void:
	for i in range(_palette.size()):
		if i >= _palette_buttons.size():
			break
		var btn := _palette_buttons[i]
		var item: Dictionary = _palette[i]
		var rem: int = _palette_remaining[i]
		var lbl: String = str(item.get("label", item["type"]))
		btn.text = lbl if GameState.is_sandbox else ("%s (×%d)" % [lbl, rem])
		btn.disabled = (not GameState.is_sandbox and rem <= 0)

func _on_tray_item_down(idx: int) -> void:
	if _level_won:
		return
	if not GameState.is_sandbox and _palette_remaining[idx] <= 0:
		return
	var cfg: Dictionary = _palette[idx].duplicate(true)
	# Spawn near center of bench or follow pointer if dragged
	var vp_mouse := get_global_mouse_position()
	var spawn_pos := Vector2(clampf(vp_mouse.x, 260.0, 960.0), clampf(vp_mouse.y, 180.0, 480.0))
	if vp_mouse.y > 540.0:
		spawn_pos = Vector2(540.0 + randf_range(-40, 40), 345.0 + randf_range(-25, 25))
	cfg["pos"] = spawn_pos

	if not GameState.is_sandbox:
		_palette_remaining[idx] -= 1
		_refresh_tray_counts()

	var comp := _spawn_component(cfg, false, idx)
	_select_component(comp)
	_dragging_comp = comp
	_drag_offset = Vector2.ZERO
	AudioManager.play_sfx("pickup")
	_retrace()

func _select_component(comp: Node2D) -> void:
	if is_instance_valid(_selected_comp):
		_selected_comp.is_selected = false
		_selected_comp.queue_redraw()
	_selected_comp = comp
	if is_instance_valid(_selected_comp):
		_selected_comp.is_selected = true
		_selected_comp.queue_redraw()
	_update_selection_ui()
	_retrace()

func _update_selection_ui() -> void:
	if not is_instance_valid(_selected_comp) or _selected_comp.is_locked:
		_sel_bar.visible = false
		return
	_sel_bar.visible = true
	var ctype: String = _selected_comp.comp_type
	var deg := int(round(rad_to_deg(_selected_comp.rotation))) % 360
	_sel_name_lbl.text = "%s (%d°)" % [_pretty_name(ctype), deg]

	if ctype == "glass_block" or ctype == "prism" or ctype == "fiber_pipe":
		_cycle_mat_btn.visible = GameState.is_sandbox
		_cycle_mat_btn.text = "n=%.2f" % _selected_comp.refractive_index
	elif ctype == "emitter":
		_cycle_mat_btn.visible = true
		_cycle_mat_btn.text = _selected_comp.beam_mode.capitalize()
	else:
		_cycle_mat_btn.visible = false

func _pretty_name(ctype: String) -> String:
	match ctype:
		"convex_lens":  return "Convex Lens"
		"concave_lens": return "Concave Lens"
		"glass_block":  return "Glass Block"
		"prism":        return "Prism"
		"fiber_pipe":   return "Fiber Pipe"
		"color_filter": return "Color Filter"
		"emitter":      return "Light Lamp"
		"baffle":       return "Iron Baffle"
		_:              return ctype.capitalize()

func _rotate_selected(delta_deg: float) -> void:
	if not is_instance_valid(_selected_comp) or _selected_comp.is_locked:
		return
	_selected_comp.rotation += deg_to_rad(delta_deg)
	_selected_comp.queue_redraw()
	AudioManager.play_sfx("rotate", 0.08)
	_update_selection_ui()
	_retrace()

func _cycle_selected_property() -> void:
	if not is_instance_valid(_selected_comp) or _selected_comp.is_locked:
		return
	if _selected_comp.comp_type == "emitter":
		_selected_comp.cycle_beam_mode()
	else:
		_selected_comp.cycle_material()
	AudioManager.play_sfx("click")
	_update_selection_ui()
	_retrace()

func _delete_selected() -> void:
	if not is_instance_valid(_selected_comp) or _selected_comp.is_locked:
		return
	var pal_idx: int = int(_selected_comp.get_meta("palette_idx", -1))
	if not GameState.is_sandbox and pal_idx >= 0 and pal_idx < _palette_remaining.size():
		_palette_remaining[pal_idx] += 1
		_refresh_tray_counts()
	var to_free := _selected_comp
	_selected_comp = null
	to_free.queue_free()
	AudioManager.play_sfx("remove")
	_update_selection_ui()
	call_deferred("_retrace")

func _unhandled_input(event: InputEvent) -> void:
	if _level_won:
		return

	if event is InputEventKey and event.pressed:
		var k := event as InputEventKey
		if k.keycode == KEY_Q or k.keycode == KEY_LEFT:
			_rotate_selected(-5.0)
			get_viewport().set_input_as_handled()
		elif k.keycode == KEY_E or k.keycode == KEY_RIGHT:
			_rotate_selected(5.0)
			get_viewport().set_input_as_handled()
		elif k.keycode == KEY_DELETE or k.keycode == KEY_BACKSPACE:
			_delete_selected()
			get_viewport().set_input_as_handled()
		elif k.keycode == KEY_R:
			_load_current_mode()
			get_viewport().set_input_as_handled()

	elif event is InputEventMouseButton:
		var mb := event as InputEventMouseButton
		var world_pos := get_global_mouse_position()
		if mb.button_index == MOUSE_BUTTON_LEFT:
			if mb.pressed:
				_handle_pointer_down(world_pos)
			else:
				_handle_pointer_up()
		elif mb.button_index == MOUSE_BUTTON_RIGHT and mb.pressed:
			var hit := _pick_component(world_pos)
			if is_instance_valid(hit) and not hit.is_locked:
				_select_component(hit)
				_delete_selected()

	elif event is InputEventMouseMotion:
		var world_pos := get_global_mouse_position()
		_handle_pointer_move(world_pos)

	elif event is InputEventScreenTouch:
		var st := event as InputEventScreenTouch
		var world_pos := get_canvas_transform().affine_inverse() * st.position
		if st.pressed:
			_handle_pointer_down(world_pos)
		else:
			_handle_pointer_up()

	elif event is InputEventScreenDrag:
		var sd := event as InputEventScreenDrag
		var world_pos := get_canvas_transform().affine_inverse() * sd.position
		_handle_pointer_move(world_pos)

func _handle_pointer_down(world_pos: Vector2) -> void:
	# 1. Check rotation handle of currently selected component first
	if is_instance_valid(_selected_comp) and _selected_comp.is_point_on_rotation_handle(world_pos):
		_rotating_comp = _selected_comp
		_rotate_start_angle = _selected_comp.rotation
		_rotate_start_pointer_angle = (world_pos - _selected_comp.global_position).angle()
		AudioManager.play_sfx("rotate")
		return

	# 2. Pick movable component
	var hit := _pick_component(world_pos)
	if is_instance_valid(hit) and not hit.is_locked:
		_select_component(hit)
		_dragging_comp = hit
		_drag_offset = hit.global_position - world_pos
		AudioManager.play_sfx("pickup")
	else:
		_select_component(null)

func _handle_pointer_move(world_pos: Vector2) -> void:
	if is_instance_valid(_rotating_comp):
		var cur_ang := (world_pos - _rotating_comp.global_position).angle()
		_rotating_comp.rotation = _rotate_start_angle + (cur_ang - _rotate_start_pointer_angle)
		_rotating_comp.queue_redraw()
		_update_selection_ui()
		_retrace()
		return

	if is_instance_valid(_dragging_comp):
		var target := world_pos + _drag_offset
		target.x = clampf(target.x, 80.0, 1200.0)
		target.y = clampf(target.y, 110.0, 560.0)
		_dragging_comp.global_position = target
		_retrace()
		return

	# Hover highlight
	var hit := _pick_component(world_pos)
	if hit != _hovered_comp:
		if is_instance_valid(_hovered_comp):
			_hovered_comp.is_hovered = false
			_hovered_comp.queue_redraw()
		_hovered_comp = hit
		if is_instance_valid(_hovered_comp):
			_hovered_comp.is_hovered = true
			_hovered_comp.queue_redraw()

func _handle_pointer_up() -> void:
	if is_instance_valid(_dragging_comp):
		AudioManager.play_sfx("place")
		_dragging_comp = null
		_retrace()
	if is_instance_valid(_rotating_comp):
		_rotating_comp = null
		_retrace()

func _pick_component(world_pos: Vector2) -> Node2D:
	var children := _components_root.get_children()
	for i in range(children.size() - 1, -1, -1):
		var c := children[i]
		if c is Node2D and not c.is_queued_for_deletion() and c.has_method("contains_world_point"):
			if not c.is_locked and c.contains_world_point(world_pos):
				return c
	return null

func _retrace() -> void:
	var comps: Array = []
	for c in _components_root.get_children():
		if is_instance_valid(c) and not c.is_queued_for_deletion():
			comps.append(c)

	var vp := get_viewport_rect()
	var bench_rect := Rect2(Vector2(-40, -40), vp.size + Vector2(80, 80))
	var res := OpticsEngine.trace_scene(comps, bench_rect)
	var sel_id := _selected_comp.get_instance_id() if is_instance_valid(_selected_comp) else -1
	_beam_renderer.set_trace_data(res, GameState.show_normals, sel_id)

	# Evaluate all puzzle targets
	if GameState.is_sandbox:
		return

	var target_hits: Dictionary = res.get("target_hits", {})
	var targets: Array = []
	for c in comps:
		if c.comp_type == "eye_retina" or c.comp_type == "sensor":
			targets.append(c)
			var hits: Array = target_hits.get(c.get_instance_id(), [])
			c.evaluate_target_hits(hits)

	if targets.is_empty():
		return

	var total_ratio := 0.0
	var all_ok := true
	for t in targets:
		total_ratio += float(t.focus_ratio)
		if not t.is_satisfied:
			all_ok = false

	var pct := clampf((total_ratio / float(targets.size())) * 100.0, 0.0, 100.0)
	_focus_bar.value = pct
	_focus_lbl.text = "LOCKED ON!" if all_ok else ("Alignment: %d%%" % int(round(pct)))

	if all_ok and not _was_all_satisfied:
		AudioManager.play_sfx("align")
		for t in targets:
			_beam_renderer.spawn_celebration_burst(t.global_position, 22)
	_was_all_satisfied = all_ok

func _process(delta: float) -> void:
	if GameState.is_sandbox or _level_won:
		return
	if _was_all_satisfied and _dragging_comp == null and _rotating_comp == null:
		_satisfied_hold += delta
		if _satisfied_hold >= 0.55:
			_trigger_level_complete()
	else:
		_satisfied_hold = maxf(0.0, _satisfied_hold - delta * 2.0)

func _trigger_level_complete() -> void:
	_level_won = true
	AudioManager.play_sfx("victory")
	GameState.mark_level_completed(GameState.current_level_index)

	for c in _components_root.get_children():
		if is_instance_valid(c) and (c.comp_type == "eye_retina" or c.comp_type == "sensor"):
			_beam_renderer.spawn_celebration_burst(c.global_position, 36)

	var lvl := GameState.get_current_level()
	_vic_title.text = "Splendid Alignment!"
	_vic_desc.text = "You solved %s — the light beams focused cleanly right on target!" % str(lvl["title"])
	_vic_formula.text = str(lvl.get("formula_hint", ""))

	var is_last := (GameState.current_level_index >= GameState.levels.size() - 1)
	_vic_next_btn.text = "Open Sandbox" if is_last else "Next Puzzle"
	_modal_layer.visible = true

func _on_next_level() -> void:
	AudioManager.play_sfx("click")
	_modal_layer.visible = false
	if GameState.current_level_index < GameState.levels.size() - 1:
		GameState.current_level_index += 1
		GameState.is_sandbox = false
	else:
		GameState.is_sandbox = true
	_load_current_mode()
