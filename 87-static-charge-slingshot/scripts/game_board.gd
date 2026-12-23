extends Node2D

const CHARGE_SCENE: PackedScene = preload("res://scenes/charge_node.tscn")
const TEX_WALL: Texture2D = preload("res://assets/sprites/wall_tile.png")
const TEX_GROUND: Texture2D = preload("res://assets/sprites/ground_panel.png")
const TEX_EMITTER: Texture2D = preload("res://assets/sprites/emitter.png")
const TEX_GOAL: Texture2D = preload("res://assets/sprites/goal.png")

@onready var vector_field: Node2D = $VectorField
@onready var tiles_layer: Node2D = $TilesLayer
@onready var fixtures_layer: Node2D = $FixturesLayer
@onready var charges_layer: Node2D = $ChargesLayer
@onready var spark: Node2D = $Spark
@onready var flash_rect: ColorRect = $FlashLayer/FlashRect

# HUD references
@onready var hud_margin: MarginContainer = $HUDLayer/MarginContainer
@onready var level_title_label: Label = $HUDLayer/MarginContainer/RootVBox/TopBar/LevelInfoPanel/LevelVBox/LevelTitle
@onready var level_sub_label: Label = $HUDLayer/MarginContainer/RootVBox/TopBar/LevelInfoPanel/LevelVBox/LevelSubtitle
@onready var budget_label: Label = $HUDLayer/MarginContainer/RootVBox/TopBar/BudgetPanel/BudgetLabel
@onready var mute_btn: Button = $HUDLayer/MarginContainer/RootVBox/TopBar/MuteButton
@onready var levels_btn: Button = $HUDLayer/MarginContainer/RootVBox/TopBar/LevelsButton

@onready var toast_panel: PanelContainer = $HUDLayer/MarginContainer/RootVBox/ToastWrap/ToastPanel
@onready var toast_label: Label = $HUDLayer/MarginContainer/RootVBox/ToastWrap/ToastPanel/ToastLabel

@onready var launch_btn: Button = $HUDLayer/MarginContainer/RootVBox/BottomBar/LaunchButton
@onready var reset_btn: Button = $HUDLayer/MarginContainer/RootVBox/BottomBar/ResetButton
@onready var clear_btn: Button = $HUDLayer/MarginContainer/RootVBox/BottomBar/ClearButton
@onready var legend_label: Label = $HUDLayer/MarginContainer/RootVBox/BottomBar/LegendPanel/LegendLabel

# Overlays
@onready var overlay_margin: MarginContainer = $OverlayLayer/MarginContainer
@onready var victory_panel: PanelContainer = $OverlayLayer/MarginContainer/CenterBox/VictoryPanel
@onready var victory_title: Label = $OverlayLayer/MarginContainer/CenterBox/VictoryPanel/VBox/VictoryTitle
@onready var victory_stats: Label = $OverlayLayer/MarginContainer/CenterBox/VictoryPanel/VBox/VictoryStats
@onready var next_level_btn: Button = $OverlayLayer/MarginContainer/CenterBox/VictoryPanel/VBox/BtnRow/NextLevelButton
@onready var replay_btn: Button = $OverlayLayer/MarginContainer/CenterBox/VictoryPanel/VBox/BtnRow/ReplayButton
@onready var victory_levels_btn: Button = $OverlayLayer/MarginContainer/CenterBox/VictoryPanel/VBox/BtnRow/VictoryLevelsButton

@onready var level_select_panel: PanelContainer = $OverlayLayer/MarginContainer/CenterBox/LevelSelectPanel
@onready var level_grid: VBoxContainer = $OverlayLayer/MarginContainer/CenterBox/LevelSelectPanel/VBox/LevelList
@onready var close_levels_btn: Button = $OverlayLayer/MarginContainer/CenterBox/LevelSelectPanel/VBox/FooterRow/CloseLevelsButton
@onready var title_menu_btn: Button = $OverlayLayer/MarginContainer/CenterBox/LevelSelectPanel/VBox/FooterRow/TitleMenuButton

var _level_data: Dictionary = {}
var _emitter_cell: Vector2i = Vector2i.ZERO
var _emitter_aim: Vector2 = Vector2.RIGHT
var _goal_cell: Vector2i = Vector2i.ZERO
var _wall_rects: Array[Rect2] = []
var _ground_rects: Array[Rect2] = []
var _blocked_cells: Dictionary = {} # Vector2i -> String
var _placed_charges: Dictionary = {} # Vector2i -> {"polarity": int, "locked": bool, "node": Node2D}
var _budget: int = 3
var _goal_sprite: Sprite2D
var _emitter_sprite: Sprite2D

var _state: String = "PLANNING" # PLANNING, FLYING, SOLVED
var _toast_timer: float = 0.0
var _flash_alpha: float = 0.0
var _time: float = 0.0

func _ready() -> void:
	_setup_ui()
	load_level(GameState.current_level_index)

func _setup_ui() -> void:
	var touch := GameState.is_touch_device()
	var theme_res := GameState.get_ui_theme()
	hud_margin.theme = theme_res
	overlay_margin.theme = theme_res

	level_title_label.add_theme_font_override("font", GameState.get_bold_font())
	level_title_label.add_theme_font_size_override("font_size", 20 if not touch else 26)
	level_title_label.add_theme_color_override("font_color", GameState.COLOR_CYAN)

	level_sub_label.add_theme_font_override("font", GameState.get_regular_font())
	level_sub_label.add_theme_font_size_override("font_size", 13 if not touch else 18)
	level_sub_label.add_theme_color_override("font_color", GameState.COLOR_TEXT_DIM)

	budget_label.add_theme_font_override("font", GameState.get_bold_font())
	budget_label.add_theme_font_size_override("font_size", 18 if not touch else 24)

	legend_label.add_theme_font_override("font", GameState.get_regular_font())
	legend_label.add_theme_font_size_override("font_size", 14 if not touch else 18)
	legend_label.add_theme_color_override("font_color", GameState.COLOR_TEXT_DIM)
	legend_label.text = (
		"Tap cell: + Repel  |  - Attract  |  Empty"
		if touch else
		"Click cell: + Repel  |  - Attract  |  Empty   •   F = k q1 q2 / r²"
	)

	toast_label.add_theme_font_override("font", GameState.get_bold_font())
	toast_label.add_theme_font_size_override("font_size", 17 if not touch else 22)
	toast_panel.visible = false

	# Accent Launch button
	var launch_sb := GameState.make_accent_button_style(GameState.COLOR_MAGENTA, Color(0.34, 0.06, 0.22, 0.96))
	var launch_hover := GameState.make_accent_button_style(Color(1.0, 0.50, 0.80, 1.0), Color(0.46, 0.10, 0.30, 0.98))
	launch_btn.add_theme_stylebox_override("normal", launch_sb)
	launch_btn.add_theme_stylebox_override("hover", launch_hover)
	launch_btn.add_theme_stylebox_override("pressed", launch_hover)

	var btn_h := 44 if not touch else 82
	launch_btn.custom_minimum_size = Vector2(165, btn_h) if not touch else Vector2(180, btn_h)
	reset_btn.custom_minimum_size = Vector2(115, btn_h) if not touch else Vector2(125, btn_h)
	clear_btn.custom_minimum_size = Vector2(115, btn_h) if not touch else Vector2(125, btn_h)
	mute_btn.custom_minimum_size = Vector2(96, btn_h) if not touch else Vector2(110, btn_h)
	levels_btn.custom_minimum_size = Vector2(105, btn_h) if not touch else Vector2(120, btn_h)

	for b in [launch_btn, reset_btn, clear_btn, mute_btn, levels_btn, next_level_btn, replay_btn, victory_levels_btn, close_levels_btn, title_menu_btn]:
		b.focus_mode = Control.FOCUS_NONE

	launch_btn.pressed.connect(_on_launch_pressed)
	reset_btn.pressed.connect(_on_reset_pressed)
	clear_btn.pressed.connect(_on_clear_pressed)
	mute_btn.pressed.connect(_on_mute_pressed)
	levels_btn.pressed.connect(_on_levels_pressed)

	next_level_btn.pressed.connect(_on_next_level_pressed)
	replay_btn.pressed.connect(_on_replay_pressed)
	victory_levels_btn.pressed.connect(_on_levels_pressed)
	close_levels_btn.pressed.connect(_close_overlays)
	title_menu_btn.pressed.connect(func() -> void:
		AudioManager.play_sfx("ui_click")
		get_tree().change_scene_to_file("res://scenes/title_screen.tscn")
	)

	var next_sb := GameState.make_accent_button_style(GameState.COLOR_GREEN, Color(0.05, 0.28, 0.20, 0.96))
	next_level_btn.add_theme_stylebox_override("normal", next_sb)
	victory_title.add_theme_font_override("font", GameState.get_bold_font())
	victory_title.add_theme_font_size_override("font_size", 32 if not touch else 38)
	victory_title.add_theme_color_override("font_color", GameState.COLOR_GREEN)

	_update_mute_button()
	_close_overlays()

func load_level(index: int) -> void:
	GameState.current_level_index = clampi(index, 0, GameState.LEVELS.size() - 1)
	_level_data = GameState.get_current_level()
	_state = "PLANNING"
	_close_overlays()
	_hide_toast()
	spark.stop_and_hide()

	# Clear previous nodes
	for c in tiles_layer.get_children():
		c.queue_free()
	for c in fixtures_layer.get_children():
		c.queue_free()
	for c in charges_layer.get_children():
		c.queue_free()

	_wall_rects.clear()
	_ground_rects.clear()
	_blocked_cells.clear()
	_placed_charges.clear()

	_budget = int(_level_data["budget"])
	_emitter_cell = _level_data["emitter"]
	_emitter_aim = (_level_data["aim"] as Vector2).normalized()
	_goal_cell = _level_data["goal"]

	_blocked_cells[_emitter_cell] = "emitter"
	_blocked_cells[_goal_cell] = "goal"

	# Spawn insulating walls
	var walls: Array = _level_data["walls"]
	for w in walls:
		var cell: Vector2i = w
		_blocked_cells[cell] = "wall"
		var rect := Rect2(
			GameState.GRID_ORIGIN + Vector2(float(cell.x) * GameState.CELL_SIZE, float(cell.y) * GameState.CELL_SIZE),
			Vector2(GameState.CELL_SIZE, GameState.CELL_SIZE)
		)
		_wall_rects.append(rect)
		var sp := Sprite2D.new()
		sp.texture = TEX_WALL
		sp.position = GameState.cell_to_world(cell)
		var s := GameState.CELL_SIZE / 256.0
		sp.scale = Vector2(s, s)
		tiles_layer.add_child(sp)

	# Spawn grounding panels
	var grounds: Array = _level_data["grounds"]
	for g in grounds:
		var cell: Vector2i = g
		_blocked_cells[cell] = "ground"
		var rect := Rect2(
			GameState.GRID_ORIGIN + Vector2(float(cell.x) * GameState.CELL_SIZE, float(cell.y) * GameState.CELL_SIZE),
			Vector2(GameState.CELL_SIZE, GameState.CELL_SIZE)
		)
		_ground_rects.append(rect)
		var sp := Sprite2D.new()
		sp.texture = TEX_GROUND
		sp.position = GameState.cell_to_world(cell)
		var s := GameState.CELL_SIZE / 256.0
		sp.scale = Vector2(s, s)
		tiles_layer.add_child(sp)

	# Spawn emitter
	_emitter_sprite = Sprite2D.new()
	_emitter_sprite.texture = TEX_EMITTER
	_emitter_sprite.position = GameState.cell_to_world(_emitter_cell)
	_emitter_sprite.rotation = _emitter_aim.angle()
	var em_scale := 58.0 / 256.0
	_emitter_sprite.scale = Vector2(em_scale, em_scale)
	fixtures_layer.add_child(_emitter_sprite)

	# Spawn goal receiver
	_goal_sprite = Sprite2D.new()
	_goal_sprite.texture = TEX_GOAL
	_goal_sprite.position = GameState.cell_to_world(_goal_cell)
	var gl_scale := 58.0 / 256.0
	_goal_sprite.scale = Vector2(gl_scale, gl_scale)
	fixtures_layer.add_child(_goal_sprite)

	# Spawn pre-placed locked hint charges
	var locked_list: Array = _level_data["locked"]
	for item in locked_list:
		var cell: Vector2i = item["cell"]
		var pol: int = int(item["polarity"])
		_spawn_charge(cell, pol, true)

	# Update HUD & vector field
	level_title_label.text = "LVL %d/%d — %s" % [int(_level_data["id"]), GameState.LEVELS.size(), str(_level_data["name"])]
	level_sub_label.text = str(_level_data["subtitle"])
	vector_field.blocked_cells = _blocked_cells
	vector_field.set_emitter(GameState.cell_to_world(_emitter_cell), _emitter_aim)
	_sync_field_and_hud()

func _spawn_charge(cell: Vector2i, polarity: int, locked: bool) -> void:
	var node: Node2D = CHARGE_SCENE.instantiate()
	node.position = GameState.cell_to_world(cell)
	charges_layer.add_child(node)
	node.setup(polarity, locked)
	_placed_charges[cell] = {
		"polarity": polarity,
		"locked": locked,
		"node": node,
	}

func _player_charges_used() -> int:
	var count := 0
	for cell in _placed_charges:
		var info: Dictionary = _placed_charges[cell]
		if not bool(info["locked"]):
			count += 1
	return count

func _sync_field_and_hud() -> void:
	var list: Array = []
	for cell in _placed_charges:
		var info: Dictionary = _placed_charges[cell]
		list.append({
			"pos": GameState.cell_to_world(cell),
			"polarity": int(info["polarity"]),
			"locked": bool(info["locked"]),
		})
	vector_field.set_charges(list)

	var used := _player_charges_used()
	var remaining := maxi(0, _budget - used)
	budget_label.text = "CHARGES: %d / %d" % [remaining, _budget]
	if remaining == 0:
		budget_label.add_theme_color_override("font_color", GameState.COLOR_AMBER)
	else:
		budget_label.add_theme_color_override("font_color", GameState.COLOR_CYAN)

	var touch := GameState.is_touch_device()
	if _state == "FLYING":
		launch_btn.text = "STOP" if touch else "STOP [Space]"
	else:
		launch_btn.text = "LAUNCH" if touch else "LAUNCH [Space]"

func _process(delta: float) -> void:
	_time += delta
	if _goal_sprite != null:
		_goal_sprite.rotation += delta * 0.9
		var gp := 1.0 + 0.045 * sin(_time * 4.2)
		var gs := (58.0 / 256.0) * gp
		_goal_sprite.scale = Vector2(gs, gs)

	if _flash_alpha > 0.0:
		_flash_alpha = maxf(0.0, _flash_alpha - delta * 2.4)
		flash_rect.color = Color(0.75, 0.98, 1.0, _flash_alpha)

	if _toast_timer > 0.0:
		_toast_timer -= delta
		if _toast_timer <= 0.0:
			_hide_toast()

func _physics_process(delta: float) -> void:
	if _state != "FLYING":
		return
	_step_spark_physics(delta)

func _step_spark_physics(delta: float) -> void:
	spark.flight_time += delta
	var substeps := 4
	var sdt := delta / float(substeps)
	var p := spark.global_position
	var v: Vector2 = spark.velocity
	var goal_pos := GameState.cell_to_world(_goal_cell)

	var board_min := GameState.GRID_ORIGIN
	var board_max := GameState.GRID_ORIGIN + Vector2(
		float(GameState.GRID_COLS) * GameState.CELL_SIZE,
		float(GameState.GRID_ROWS) * GameState.CELL_SIZE
	)

	for _s in range(substeps):
		var acc := Vector2.ZERO
		for cell in _placed_charges:
			var info: Dictionary = _placed_charges[cell]
			var cpos := GameState.cell_to_world(cell)
			var q: float = float(info["polarity"])
			var d := p - cpos
			var r2 := d.length_squared()
			var r := sqrt(r2) if r2 > 0.001 else 0.03
			if r < GameState.CHARGE_CORE_RADIUS:
				_fail_shot("Neutralized by Point Charge!", GameState.COLOR_CYAN, "ground_drain")
				return
			var mag := GameState.K_COULOMB * q / (r2 + GameState.SOFTENING_EPS2)
			acc += (d / r) * mag

		v += acc * sdt
		v *= exp(-GameState.ORBIT_DECAY * sdt)
		var spd := v.length()
		if spd > GameState.MAX_SPEED:
			v = (v / spd) * GameState.MAX_SPEED
		p += v * sdt

		# Check Goal capture
		if p.distance_to(goal_pos) <= GameState.GOAL_RADIUS + GameState.SPARK_RADIUS:
			spark.global_position = goal_pos
			spark.velocity = v
			spark.record_trail_point()
			_solve_level()
			return

		# Check Grounding Panels (instant drain)
		for grect in _ground_rects:
			if _circle_intersects_rect(p, GameState.SPARK_RADIUS, grect):
				spark.global_position = p
				_fail_shot("Charge Drained by Grounding Panel!", GameState.COLOR_AMBER, "ground_drain")
				return

		# Check Insulating Walls (fizzle on impact)
		for wrect in _wall_rects:
			if _circle_intersects_rect(p, GameState.SPARK_RADIUS, wrect):
				spark.global_position = p
				_fail_shot("Blocked by Insulating Wall!", GameState.COLOR_MAGENTA, "wall_hit")
				return

		# Check Out of Bounds
		if p.x < board_min.x or p.x > board_max.x or p.y < board_min.y or p.y > board_max.y:
			spark.global_position = p
			_fail_shot("Spark Left the Circuit Grid", GameState.COLOR_TEXT_DIM, "wall_hit")
			return

	spark.global_position = p
	spark.velocity = v
	spark.record_trail_point()

	# Orbit decay timeout / low-speed dissipation
	if v.length() < 32.0:
		spark.low_speed_time += delta
	else:
		spark.low_speed_time = 0.0

	if spark.flight_time >= 6.4 or spark.low_speed_time >= 0.7:
		_fail_shot("Orbit Decayed — Charge Dissipated", GameState.COLOR_TEXT_DIM, "charge_clear")

func _circle_intersects_rect(center: Vector2, radius: float, rect: Rect2) -> bool:
	var nx := clampf(center.x, rect.position.x, rect.position.x + rect.size.x)
	var ny := clampf(center.y, rect.position.y, rect.position.y + rect.size.y)
	return center.distance_squared_to(Vector2(nx, ny)) <= radius * radius

func _unhandled_input(event: InputEvent) -> void:
	if victory_panel.visible or level_select_panel.visible:
		if event.is_action_pressed("launch_spark") and victory_panel.visible:
			_on_next_level_pressed()
		return

	if event.is_action_pressed("launch_spark"):
		_on_launch_pressed()
		get_viewport().set_input_as_handled()
		return
	if event.is_action_pressed("reset_shot"):
		_on_reset_pressed()
		get_viewport().set_input_as_handled()
		return
	if event.is_action_pressed("clear_charges"):
		_on_clear_pressed()
		get_viewport().set_input_as_handled()
		return

	if event is InputEventMouseMotion:
		var mm := event as InputEventMouseMotion
		var world_pt := get_canvas_transform().affine_inverse() * mm.position
		_update_hover(world_pt)
	elif event is InputEventMouseButton:
		var mb := event as InputEventMouseButton
		if mb.pressed and mb.button_index == MOUSE_BUTTON_LEFT:
			var world_pt := get_canvas_transform().affine_inverse() * mb.position
			_handle_grid_tap(world_pt)
	elif event is InputEventScreenTouch:
		var st := event as InputEventScreenTouch
		if st.pressed:
			var world_pt := get_canvas_transform().affine_inverse() * st.position
			_handle_grid_tap(world_pt)

func _update_hover(world_pos: Vector2) -> void:
	var cell := GameState.world_to_cell(world_pos)
	vector_field.hover_cell = cell
	if _state != "PLANNING" or not GameState.is_inside_grid(cell) or _blocked_cells.has(cell):
		vector_field.hover_can_edit = false
		return
	if _placed_charges.has(cell):
		var info: Dictionary = _placed_charges[cell]
		if bool(info["locked"]):
			vector_field.hover_can_edit = false
			return
		var pol: int = int(info["polarity"])
		vector_field.hover_can_edit = true
		vector_field.hover_next_polarity = -1 if pol == 1 else 0
	else:
		var can_add := _player_charges_used() < _budget
		vector_field.hover_can_edit = can_add
		vector_field.hover_next_polarity = 1

func _handle_grid_tap(world_pos: Vector2) -> void:
	var cell := GameState.world_to_cell(world_pos)
	if not GameState.is_inside_grid(cell):
		return
	if _state == "FLYING":
		_on_reset_pressed()
	if _state != "PLANNING":
		return
	if _blocked_cells.has(cell):
		return

	if _placed_charges.has(cell):
		var info: Dictionary = _placed_charges[cell]
		if bool(info["locked"]):
			_show_toast("Locked Hint Charge Cannot Be Removed", GameState.COLOR_AMBER, 1.4)
			AudioManager.play_sfx("ui_click")
			return
		var pol: int = int(info["polarity"])
		var node: Node2D = info["node"]
		if pol == 1:
			# Positive -> Negative
			info["polarity"] = -1
			node.setup(-1, false)
			AudioManager.play_sfx("charge_neg")
		else:
			# Negative -> Empty
			node.queue_free()
			_placed_charges.erase(cell)
			AudioManager.play_sfx("charge_clear")
	else:
		if _player_charges_used() >= _budget:
			_show_toast("Charge Budget Full! Click an existing charge to remove it.", GameState.COLOR_AMBER, 1.8)
			AudioManager.play_sfx("ui_click")
			return
		# Empty -> Positive
		_spawn_charge(cell, 1, false)
		AudioManager.play_sfx("charge_pos")

	_sync_field_and_hud()
	_update_hover(world_pos)

func _on_launch_pressed() -> void:
	if _state == "SOLVED":
		return
	if _state == "FLYING":
		_on_reset_pressed()
		return
	_state = "FLYING"
	_hide_toast()
	var start_pos := GameState.cell_to_world(_emitter_cell) + _emitter_aim * 28.0
	var init_vel := _emitter_aim * GameState.LAUNCH_SPEED
	spark.launch(start_pos, init_vel)
	AudioManager.play_sfx("spark_launch")
	_sync_field_and_hud()

func _on_reset_pressed() -> void:
	if _state == "SOLVED":
		_close_overlays()
	_state = "PLANNING"
	spark.stop_and_hide()
	_hide_toast()
	AudioManager.play_sfx("ui_click")
	_sync_field_and_hud()

func _on_clear_pressed() -> void:
	_state = "PLANNING"
	spark.stop_and_hide()
	_hide_toast()
	var to_remove: Array[Vector2i] = []
	for cell in _placed_charges:
		var info: Dictionary = _placed_charges[cell]
		if not bool(info["locked"]):
			to_remove.append(cell)
	for cell in to_remove:
		var info: Dictionary = _placed_charges[cell]
		var node: Node2D = info["node"]
		if is_instance_valid(node):
			node.queue_free()
		_placed_charges.erase(cell)
	AudioManager.play_sfx("charge_clear")
	_sync_field_and_hud()

func _fail_shot(reason: String, color: Color, sfx: String) -> void:
	var burst_pos := spark.global_position
	spark.stop_and_hide()
	spark.emit_burst(burst_pos, color, 26)
	AudioManager.play_sfx(sfx)
	_state = "PLANNING"
	_show_toast(reason, color, 2.0)
	_sync_field_and_hud()

func _solve_level() -> void:
	_state = "SOLVED"
	var goal_pos := GameState.cell_to_world(_goal_cell)
	spark.emit_burst(goal_pos, GameState.COLOR_GREEN, 42)
	spark.stop_and_hide()
	_flash_alpha = 0.65
	AudioManager.play_sfx("goal_solve", 0.02)

	var used := _player_charges_used()
	var lvl_id: int = int(_level_data["id"])
	GameState.mark_level_completed(lvl_id, used)

	var is_last := GameState.current_level_index >= GameState.LEVELS.size() - 1
	victory_title.text = "ALL CIRCUITS SOLVED!" if is_last else "CIRCUIT COMPLETE!"
	victory_stats.text = "Level %d: %s\nCharges Placed: %d / %d" % [
		lvl_id, str(_level_data["name"]), used, _budget
	]
	next_level_btn.text = "PLAY AGAIN" if is_last else "NEXT LEVEL"
	victory_panel.visible = true
	level_select_panel.visible = false
	_sync_field_and_hud()

func _show_toast(msg: String, color: Color, duration: float) -> void:
	toast_label.text = msg
	toast_label.add_theme_color_override("font_color", color)
	toast_panel.visible = true
	_toast_timer = duration

func _hide_toast() -> void:
	toast_panel.visible = false
	_toast_timer = 0.0

func _on_next_level_pressed() -> void:
	AudioManager.play_sfx("ui_click")
	var next_idx := GameState.current_level_index + 1
	if next_idx >= GameState.LEVELS.size():
		next_idx = 0
	load_level(next_idx)

func _on_replay_pressed() -> void:
	AudioManager.play_sfx("ui_click")
	load_level(GameState.current_level_index)

func _on_levels_pressed() -> void:
	AudioManager.play_sfx("ui_click")
	_populate_level_select()
	victory_panel.visible = false
	level_select_panel.visible = true

func _populate_level_select() -> void:
	for c in level_grid.get_children():
		c.queue_free()
	var touch := GameState.is_touch_device()
	for i in range(GameState.LEVELS.size()):
		var lvl: Dictionary = GameState.LEVELS[i]
		var lvl_id: int = int(lvl["id"])
		var solved := GameState.is_level_completed(lvl_id)
		var best := GameState.get_best_charges(lvl_id)
		var btn := Button.new()
		var suffix := "  ★ Best: %d/%d" % [best, int(lvl["budget"])] if solved else "  (Budget: %d)" % int(lvl["budget"])
		btn.text = "Level %d: %s%s" % [lvl_id, str(lvl["name"]), suffix]
		btn.alignment = HORIZONTAL_ALIGNMENT_LEFT
		btn.focus_mode = Control.FOCUS_NONE
		btn.custom_minimum_size = Vector2(460, 44 if not touch else 66)
		if i == GameState.current_level_index:
			btn.add_theme_stylebox_override("normal", GameState.make_accent_button_style(GameState.COLOR_MAGENTA, Color(0.24, 0.08, 0.22, 0.96)))
		elif solved:
			btn.add_theme_stylebox_override("normal", GameState.make_accent_button_style(GameState.COLOR_GREEN, Color(0.05, 0.22, 0.16, 0.95)))
		var idx := i
		btn.pressed.connect(func() -> void:
			AudioManager.play_sfx("ui_click")
			load_level(idx)
		)
		level_grid.add_child(btn)

func _close_overlays() -> void:
	victory_panel.visible = false
	level_select_panel.visible = false

func _on_mute_pressed() -> void:
	AudioManager.toggle_mute()
	if not AudioManager.is_muted:
		AudioManager.play_sfx("ui_click")
	_update_mute_button()

func _update_mute_button() -> void:
	mute_btn.text = "SFX: OFF" if AudioManager.is_muted else "SFX: ON"
