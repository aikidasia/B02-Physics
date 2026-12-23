extends Node2D
## Main controller for Temple of Reflection: chamber loading, optical simulation loop,
## mouse/touch mirror rotation & placement, Central Temple Flame meter, and UI overlays.

const MIRROR_SCENE: PackedScene = preload("res://scenes/mirror_piece.tscn")
const BEACON_SCENE: PackedScene = preload("res://scenes/crystal_beacon.tscn")
const WISP_SCENE: PackedScene = preload("res://scenes/shadow_wisp.tscn")

enum Mode { TITLE, PLAYING, VICTORY, GAME_OVER }

var current_mode: int = Mode.TITLE
var current_level_idx: int = 0
var level_data: Dictionary = {}

# Chamber runtime collections
var wall_cells: Array[Vector2i] = []
var wall_rects: Array[Rect2] = []
var pedestal_cells: Array[Vector2i] = []
var emitters_data: Array = []
var echo_glasses_data: Array = []
var mirror_nodes: Array = []
var beacon_nodes: Array = []
var wisp_nodes: Array = []
var handheld_inventory: Array = []  # {"type": String, "label": String, "placed_mirror": Node2D or null}

# Interaction state
var selected_mirror: Node2D = null
var hovered_mirror: Node2D = null
var armed_handheld_idx: int = -1
var hovered_cell: Vector2i = Vector2i(-1, -1)
var _dragging_mirror: Node2D = null
var _drag_start_pos: Vector2 = Vector2.ZERO
var _did_drag_rotate: bool = false
var _next_mirror_id: int = 1
var _last_echo_segments: Array = []
var _echo_snapshot_cooldown: float = 0.0

# Central Temple Flame state
var flame_remaining: float = 100.0
var flame_max: float = 100.0
var _chamber_clear_timer: float = 0.0

# World nodes
@onready var bg_sprite: Sprite2D = $BackgroundSprite
@onready var board_overlay: Node2D = $BoardOverlay
@onready var walls_layer: Node2D = $ChamberEntities/WallsLayer
@onready var props_layer: Node2D = $ChamberEntities/PropsLayer
@onready var mirrors_layer: Node2D = $ChamberEntities/MirrorsLayer
@onready var beacons_layer: Node2D = $ChamberEntities/BeaconsLayer
@onready var wisps_layer: Node2D = $ChamberEntities/WispsLayer
@onready var explorer_sprite: Sprite2D = $ChamberEntities/ExplorerSprite
@onready var beam_renderer: Node2D = $BeamRenderer

# UI Layers (built cleanly in _build_ui so layout adapts seamlessly to desktop & mobile)
var hud_layer: CanvasLayer
var modal_layer: CanvasLayer

var lbl_chamber_title: Label
var lbl_chamber_sub: Label
var lbl_beacons: Label
var lbl_flame_pct: Label
var bar_flame: ProgressBar
var btn_mute: Button
var lbl_hint: Label
var tray_box: HBoxContainer
var btn_rot_ccw: Button
var btn_rot_cw: Button

var title_panel: Control
var chamber_grid_box: HBoxContainer
var result_panel: Control
var lbl_result_title: Label
var lbl_result_body: Label
var btn_result_primary: Button
var btn_result_secondary: Button


func _ready() -> void:
	_setup_background()
	_setup_explorer_sprite()
	_build_ui()
	board_overlay.draw.connect(_draw_board_overlay)
	# Load Chamber I behind the title screen so the sanctuary is alive & luminous right away!
	_load_chamber(0)
	_set_mode(Mode.TITLE)


func _setup_background() -> void:
	if bg_sprite != null and ResourceLoader.exists("res://assets/backgrounds/temple_floor.png"):
		var tex: Texture2D = load("res://assets/backgrounds/temple_floor.png")
		bg_sprite.texture = tex
		bg_sprite.position = Vector2(640.0, 360.0)
		var sx := 1540.0 / float(tex.get_width())
		var sy := 960.0 / float(tex.get_height())
		var s := maxf(sx, sy)
		bg_sprite.scale = Vector2(s, s)
		bg_sprite.modulate = Color(0.84, 0.78, 0.72, 1.0)


func _setup_explorer_sprite() -> void:
	if explorer_sprite != null and ResourceLoader.exists("res://assets/sprites/explorer.png"):
		var tex: Texture2D = load("res://assets/sprites/explorer.png")
		explorer_sprite.texture = tex
		var s := 70.0 / maxf(float(tex.get_width()), float(tex.get_height()))
		explorer_sprite.scale = Vector2(s, s)


func _build_ui() -> void:
	var theme := GameState.get_temple_theme()
	var bold := GameState.get_bold_font()
	var reg := GameState.get_regular_font()
	var touch := GameState.is_touch_device()

	# --- HUD Layer (Layer 10) ---
	hud_layer = CanvasLayer.new()
	hud_layer.layer = 10
	add_child(hud_layer)

	var hud_root := MarginContainer.new()
	hud_root.theme = theme
	hud_root.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	hud_root.mouse_filter = Control.MOUSE_FILTER_IGNORE
	hud_root.add_theme_constant_override("margin_left", 20)
	hud_root.add_theme_constant_override("margin_right", 20)
	hud_root.add_theme_constant_override("margin_top", 14)
	hud_root.add_theme_constant_override("margin_bottom", 12)
	hud_layer.add_child(hud_root)

	var hud_vbox := VBoxContainer.new()
	hud_vbox.mouse_filter = Control.MOUSE_FILTER_IGNORE
	hud_vbox.size_flags_vertical = Control.SIZE_EXPAND_FILL
	hud_root.add_child(hud_vbox)

	# Top Bar
	var top_bar := HBoxContainer.new()
	top_bar.mouse_filter = Control.MOUSE_FILTER_PASS
	top_bar.add_theme_constant_override("separation", 14)
	hud_vbox.add_child(top_bar)

	# Chamber title block (padded right of top-left safe zone on mobile)
	var title_box := VBoxContainer.new()
	title_box.mouse_filter = Control.MOUSE_FILTER_IGNORE
	title_box.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	title_box.add_theme_constant_override("separation", 1)
	top_bar.add_child(title_box)

	lbl_chamber_title = Label.new()
	lbl_chamber_title.mouse_filter = Control.MOUSE_FILTER_IGNORE
	lbl_chamber_title.add_theme_font_override("font", bold)
	lbl_chamber_title.add_theme_font_size_override("font_size", 26 if touch else 22)
	lbl_chamber_title.add_theme_color_override("font_color", Color(1.0, 0.90, 0.56))
	title_box.add_child(lbl_chamber_title)

	lbl_chamber_sub = Label.new()
	lbl_chamber_sub.mouse_filter = Control.MOUSE_FILTER_IGNORE
	lbl_chamber_sub.add_theme_font_override("font", reg)
	lbl_chamber_sub.add_theme_font_size_override("font_size", 18 if touch else 14)
	lbl_chamber_sub.add_theme_color_override("font_color", Color(0.90, 0.85, 0.74))
	title_box.add_child(lbl_chamber_sub)

	# Central Temple Flame Meter
	var flame_panel := PanelContainer.new()
	flame_panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	top_bar.add_child(flame_panel)

	var flame_hbox := HBoxContainer.new()
	flame_hbox.mouse_filter = Control.MOUSE_FILTER_IGNORE
	flame_hbox.add_theme_constant_override("separation", 8)
	flame_panel.add_child(flame_hbox)

	var flame_icon := TextureRect.new()
	flame_icon.mouse_filter = Control.MOUSE_FILTER_IGNORE
	flame_icon.custom_minimum_size = Vector2(28, 28)
	flame_icon.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	flame_icon.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	if ResourceLoader.exists("res://assets/sprites/icon_flame.png"):
		flame_icon.texture = load("res://assets/sprites/icon_flame.png")
	flame_hbox.add_child(flame_icon)

	var flame_col := VBoxContainer.new()
	flame_col.mouse_filter = Control.MOUSE_FILTER_IGNORE
	flame_col.add_theme_constant_override("separation", 2)
	flame_hbox.add_child(flame_col)

	var flame_hdr := HBoxContainer.new()
	flame_hdr.mouse_filter = Control.MOUSE_FILTER_IGNORE
	flame_col.add_child(flame_hdr)

	var lbl_flame_title := Label.new()
	lbl_flame_title.mouse_filter = Control.MOUSE_FILTER_IGNORE
	lbl_flame_title.text = "Temple Flame"
	lbl_flame_title.add_theme_font_override("font", bold)
	lbl_flame_title.add_theme_font_size_override("font_size", 18 if touch else 14)
	lbl_flame_title.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	flame_hdr.add_child(lbl_flame_title)

	lbl_flame_pct = Label.new()
	lbl_flame_pct.mouse_filter = Control.MOUSE_FILTER_IGNORE
	lbl_flame_pct.text = "100%"
	lbl_flame_pct.add_theme_font_override("font", bold)
	lbl_flame_pct.add_theme_font_size_override("font_size", 18 if touch else 14)
	lbl_flame_pct.add_theme_color_override("font_color", Color(1.0, 0.88, 0.45))
	flame_hdr.add_child(lbl_flame_pct)

	bar_flame = ProgressBar.new()
	bar_flame.mouse_filter = Control.MOUSE_FILTER_IGNORE
	bar_flame.custom_minimum_size = Vector2(180, 14)
	bar_flame.show_percentage = false
	bar_flame.min_value = 0.0
	bar_flame.max_value = 100.0
	bar_flame.value = 100.0
	flame_col.add_child(bar_flame)

	# Beacons Counter
	var beacon_panel := PanelContainer.new()
	beacon_panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	top_bar.add_child(beacon_panel)

	lbl_beacons = Label.new()
	lbl_beacons.mouse_filter = Control.MOUSE_FILTER_IGNORE
	lbl_beacons.text = "Beacons: 0 / 1"
	lbl_beacons.add_theme_font_override("font", bold)
	lbl_beacons.add_theme_font_size_override("font_size", 22 if touch else 17)
	lbl_beacons.add_theme_color_override("font_color", Color(1.0, 0.92, 0.62))
	beacon_panel.add_child(lbl_beacons)

	# Compact HUD Action Buttons
	var btn_chambers := _make_hud_button("Chambers", touch)
	btn_chambers.pressed.connect(func() -> void:
		AudioManager.play_sfx("ui_click")
		_set_mode(Mode.TITLE)
	)
	top_bar.add_child(btn_chambers)

	var btn_restart := _make_hud_button("Reset", touch)
	btn_restart.pressed.connect(func() -> void:
		AudioManager.play_sfx("ui_click")
		_load_chamber(current_level_idx)
		_set_mode(Mode.PLAYING)
	)
	top_bar.add_child(btn_restart)

	btn_mute = _make_hud_button("Sound: On", touch)
	btn_mute.pressed.connect(func() -> void:
		var m := AudioManager.toggle_mute()
		btn_mute.text = "Sound: Off" if m else "Sound: On"
		if not m:
			AudioManager.play_sfx("ui_click")
	)
	top_bar.add_child(btn_mute)

	# Middle Spacer (lets gameplay clicks pass straight through to the board!)
	var spacer := Control.new()
	spacer.mouse_filter = Control.MOUSE_FILTER_IGNORE
	spacer.size_flags_vertical = Control.SIZE_EXPAND_FILL
	hud_vbox.add_child(spacer)

	# Bottom Dock (Handheld Mirror Tray + Fine Rotate Controls + Hint)
	var bottom_bar := HBoxContainer.new()
	bottom_bar.mouse_filter = Control.MOUSE_FILTER_PASS
	bottom_bar.add_theme_constant_override("separation", 12)
	hud_vbox.add_child(bottom_bar)

	tray_box = HBoxContainer.new()
	tray_box.mouse_filter = Control.MOUSE_FILTER_PASS
	tray_box.add_theme_constant_override("separation", 8)
	bottom_bar.add_child(tray_box)

	lbl_hint = Label.new()
	lbl_hint.mouse_filter = Control.MOUSE_FILTER_IGNORE
	lbl_hint.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	lbl_hint.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	lbl_hint.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	lbl_hint.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	lbl_hint.add_theme_font_override("font", reg)
	lbl_hint.add_theme_font_size_override("font_size", 18 if touch else 15)
	lbl_hint.add_theme_color_override("font_color", Color(0.95, 0.90, 0.78))
	bottom_bar.add_child(lbl_hint)

	btn_rot_ccw = _make_hud_button("< -15°", touch)
	btn_rot_ccw.pressed.connect(func() -> void: _rotate_selected(-15.0))
	bottom_bar.add_child(btn_rot_ccw)

	btn_rot_cw = _make_hud_button("+15° >", touch)
	btn_rot_cw.pressed.connect(func() -> void: _rotate_selected(15.0))
	bottom_bar.add_child(btn_rot_cw)

	# --- Modal Overlay Layer (Layer 20) ---
	modal_layer = CanvasLayer.new()
	modal_layer.layer = 20
	modal_layer.process_mode = Node.PROCESS_MODE_ALWAYS
	add_child(modal_layer)

	_build_title_modal(theme, bold, reg, touch)
	_build_result_modal(theme, bold, reg, touch)


func _make_hud_button(label_text: String, touch: bool) -> Button:
	var b := Button.new()
	b.text = label_text
	b.focus_mode = Control.FOCUS_NONE
	if touch:
		b.custom_minimum_size = Vector2(86, 52)
	return b


func _build_title_modal(theme: Theme, bold: Font, reg: Font, touch: bool) -> void:
	var backdrop := ColorRect.new()
	backdrop.theme = theme
	backdrop.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	backdrop.color = Color(0.05, 0.04, 0.03, 0.74)
	modal_layer.add_child(backdrop)
	title_panel = backdrop

	var center := CenterContainer.new()
	center.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	backdrop.add_child(center)

	var card := PanelContainer.new()
	card.custom_minimum_size = Vector2(820, 420)
	center.add_child(card)

	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 16)
	v.alignment = BoxContainer.ALIGNMENT_CENTER
	card.add_child(v)

	var title_lbl := Label.new()
	title_lbl.text = "TEMPLE OF REFLECTION"
	title_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	title_lbl.add_theme_font_override("font", bold)
	title_lbl.add_theme_font_size_override("font_size", 46)
	title_lbl.add_theme_color_override("font_color", Color(1.0, 0.87, 0.44))
	v.add_child(title_lbl)

	var sub_lbl := Label.new()
	sub_lbl.text = "Guide the golden sunbeam through ancient mirror chambers using the Law of Reflection (θi = θr), concave focusing mirrors, convex reflectors, and Echo Glass before the Temple Flame fades."
	sub_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	sub_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	sub_lbl.custom_minimum_size = Vector2(720, 0)
	sub_lbl.add_theme_font_override("font", reg)
	sub_lbl.add_theme_font_size_override("font_size", 20 if touch else 17)
	sub_lbl.add_theme_color_override("font_color", Color(0.95, 0.90, 0.78))
	v.add_child(sub_lbl)

	var play_btn := Button.new()
	play_btn.text = "Enter Sanctuary"
	play_btn.focus_mode = Control.FOCUS_NONE
	play_btn.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	play_btn.custom_minimum_size = Vector2(260, 56 if touch else 48)
	play_btn.add_theme_font_size_override("font_size", 26 if touch else 22)
	play_btn.pressed.connect(func() -> void:
		AudioManager.play_sfx("ui_click")
		_load_chamber(current_level_idx)
		_set_mode(Mode.PLAYING)
	)
	v.add_child(play_btn)

	var select_hdr := Label.new()
	select_hdr.text = "Select a Sanctuary Chamber"
	select_hdr.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	select_hdr.add_theme_font_override("font", bold)
	select_hdr.add_theme_font_size_override("font_size", 22 if touch else 18)
	select_hdr.add_theme_color_override("font_color", Color(0.92, 0.80, 0.52))
	v.add_child(select_hdr)

	chamber_grid_box = HBoxContainer.new()
	chamber_grid_box.alignment = BoxContainer.ALIGNMENT_CENTER
	chamber_grid_box.add_theme_constant_override("separation", 10)
	v.add_child(chamber_grid_box)
	_refresh_chamber_buttons()


func _refresh_chamber_buttons() -> void:
	if chamber_grid_box == null:
		return
	for child in chamber_grid_box.get_children():
		child.queue_free()
	var touch := GameState.is_touch_device()
	for i in range(GameState.LEVELS.size()):
		var lv: Dictionary = GameState.LEVELS[i]
		var cleared: bool = GameState.completed_levels.has(i)
		var b := Button.new()
		b.focus_mode = Control.FOCUS_NONE
		b.custom_minimum_size = Vector2(142, 76 if touch else 66)
		var star := " ★" if cleared else ""
		b.text = "Chamber %s%s\n%s" % [lv["roman"], star, _short_chamber_tag(i)]
		b.add_theme_font_size_override("font_size", 16 if touch else 14)
		var idx := i
		b.pressed.connect(func() -> void:
			AudioManager.play_sfx("ui_click")
			_load_chamber(idx)
			_set_mode(Mode.PLAYING)
		)
		chamber_grid_box.add_child(b)


func _short_chamber_tag(idx: int) -> String:
	match idx:
		0: return "Plane Mirrors"
		1: return "Concave Focus"
		2: return "Convex Twin"
		3: return "Wisps & Echo"
		4: return "Grand Finale"
		_: return "Sanctuary"


func _build_result_modal(theme: Theme, bold: Font, reg: Font, touch: bool) -> void:
	var backdrop := ColorRect.new()
	backdrop.theme = theme
	backdrop.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	backdrop.color = Color(0.05, 0.04, 0.03, 0.72)
	backdrop.visible = false
	modal_layer.add_child(backdrop)
	result_panel = backdrop

	var center := CenterContainer.new()
	center.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	backdrop.add_child(center)

	var card := PanelContainer.new()
	card.custom_minimum_size = Vector2(560, 290)
	center.add_child(card)

	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 16)
	v.alignment = BoxContainer.ALIGNMENT_CENTER
	card.add_child(v)

	lbl_result_title = Label.new()
	lbl_result_title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	lbl_result_title.add_theme_font_override("font", bold)
	lbl_result_title.add_theme_font_size_override("font_size", 36)
	lbl_result_title.add_theme_color_override("font_color", Color(1.0, 0.88, 0.45))
	v.add_child(lbl_result_title)

	lbl_result_body = Label.new()
	lbl_result_body.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	lbl_result_body.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	lbl_result_body.custom_minimum_size = Vector2(480, 0)
	lbl_result_body.add_theme_font_override("font", reg)
	lbl_result_body.add_theme_font_size_override("font_size", 20 if touch else 18)
	v.add_child(lbl_result_body)

	var btn_row := HBoxContainer.new()
	btn_row.alignment = BoxContainer.ALIGNMENT_CENTER
	btn_row.add_theme_constant_override("separation", 16)
	v.add_child(btn_row)

	btn_result_primary = Button.new()
	btn_result_primary.focus_mode = Control.FOCUS_NONE
	btn_result_primary.custom_minimum_size = Vector2(200, 52 if touch else 44)
	btn_result_primary.pressed.connect(_on_result_primary)
	btn_row.add_child(btn_result_primary)

	btn_result_secondary = Button.new()
	btn_result_secondary.focus_mode = Control.FOCUS_NONE
	btn_result_secondary.custom_minimum_size = Vector2(160, 52 if touch else 44)
	btn_result_secondary.pressed.connect(_on_result_secondary)
	btn_row.add_child(btn_result_secondary)


func _set_mode(mode: int) -> void:
	current_mode = mode
	title_panel.visible = (mode == Mode.TITLE)
	result_panel.visible = (mode == Mode.VICTORY or mode == Mode.GAME_OVER)
	hud_layer.visible = (mode != Mode.TITLE)
	if mode == Mode.TITLE:
		_refresh_chamber_buttons()


func _load_chamber(idx: int) -> void:
	current_level_idx = clampi(idx, 0, GameState.LEVELS.size() - 1)
	GameState.current_level_index = current_level_idx
	level_data = GameState.get_level(current_level_idx)

	# Clear previous entities
	for layer in [walls_layer, props_layer, mirrors_layer, beacons_layer, wisps_layer]:
		for c in layer.get_children():
			c.queue_free()

	wall_cells.clear()
	wall_rects.clear()
	pedestal_cells.clear()
	emitters_data.clear()
	echo_glasses_data.clear()
	mirror_nodes.clear()
	beacon_nodes.clear()
	wisp_nodes.clear()
	handheld_inventory.clear()
	selected_mirror = null
	hovered_mirror = null
	armed_handheld_idx = -1
	_dragging_mirror = null
	_next_mirror_id = 1
	_chamber_clear_timer = 0.0
	_last_echo_segments.clear()
	beam_renderer.clear_ghosts()

	# Central Temple Flame timer
	flame_max = float(level_data.get("flame_duration", 120.0))
	flame_remaining = flame_max

	# Stone walls
	var wall_tex: Texture2D = load("res://assets/sprites/stone_wall.png") if ResourceLoader.exists("res://assets/sprites/stone_wall.png") else null
	for w_cell in level_data.get("walls", []):
		var cell: Vector2i = w_cell
		wall_cells.append(cell)
		var pos := GameState.cell_to_world(Vector2(cell))
		var half := GameState.TILE_SIZE * 0.46
		wall_rects.append(Rect2(pos - Vector2(half, half), Vector2(half * 2.0, half * 2.0)))
		var sp := Sprite2D.new()
		sp.position = pos
		if wall_tex != null:
			sp.texture = wall_tex
			var s := (GameState.TILE_SIZE - 4.0) / float(wall_tex.get_width())
			sp.scale = Vector2(s, s)
		walls_layer.add_child(sp)

	# Suggested placement pedestals
	for p_cell in level_data.get("pedestals", []):
		pedestal_cells.append(p_cell)

	# Sunbeam emitters
	var emit_tex: Texture2D = load("res://assets/sprites/sun_emitter.png") if ResourceLoader.exists("res://assets/sprites/sun_emitter.png") else null
	for em in level_data.get("emitters", []):
		var pos := GameState.cell_to_world(Vector2(em["cell"]))
		var ang_rad := deg_to_rad(float(em["angle_deg"]))
		emitters_data.append({
			"cell": em["cell"],
			"pos": pos,
			"angle_rad": ang_rad,
			"beam_count": int(em.get("beam_count", 1)),
		})
		var sp := Sprite2D.new()
		sp.position = pos
		sp.rotation = ang_rad
		if emit_tex != null:
			sp.texture = emit_tex
			var s := 68.0 / maxf(float(emit_tex.get_width()), float(emit_tex.get_height()))
			sp.scale = Vector2(s, s)
		props_layer.add_child(sp)

	# Echo Glass panes
	var echo_tex: Texture2D = load("res://assets/sprites/echo_glass.png") if ResourceLoader.exists("res://assets/sprites/echo_glass.png") else null
	for eg in level_data.get("echo_glasses", []):
		var pos := GameState.cell_to_world(Vector2(eg["cell"]))
		var ang_rad := deg_to_rad(float(eg["angle_deg"]))
		echo_glasses_data.append({
			"cell": eg["cell"],
			"pos": pos,
			"angle_rad": ang_rad,
		})
		var sp := Sprite2D.new()
		sp.position = pos
		# Echo glass sprite bar is horizontal; rotate by +PI/2 so its reflective/transmissive plane aligns perpendicular to angle_rad
		sp.rotation = ang_rad + PI * 0.5
		if echo_tex != null:
			sp.texture = echo_tex
			var s := 64.0 / maxf(float(echo_tex.get_width()), float(echo_tex.get_height()))
			sp.scale = Vector2(s, s)
		props_layer.add_child(sp)

	# Fixed rotatable mirrors
	for m in level_data.get("mirrors", []):
		var node := _spawn_mirror(m["type"], m["cell"], float(m["angle_deg"]), bool(m.get("fixed", true)))
		if selected_mirror == null:
			_select_mirror(node)

	# Handheld mirrors available in explorer's tray
	for hh in level_data.get("handheld", []):
		handheld_inventory.append({
			"type": str(hh["type"]),
			"label": str(hh["label"]),
			"placed_mirror": null,
		})

	# Crystal Beacons
	var bid := 1
	for b in level_data.get("beacons", []):
		var b_node: Node2D = BEACON_SCENE.instantiate()
		b_node.position = GameState.cell_to_world(Vector2(b["cell"]))
		b_node.setup(bid, b["cell"], bool(b.get("requires_focus", false)))
		b_node.ignited.connect(_on_beacon_ignited)
		beacons_layer.add_child(b_node)
		beacon_nodes.append(b_node)
		bid += 1

	# Drifting Shadow Wisps
	var wid := 1
	var tracks: Array = []
	for w in level_data.get("wisps", []):
		var start_w := GameState.cell_to_world(w["start_cell"])
		var end_w := GameState.cell_to_world(w["end_cell"])
		var w_node: Node2D = WISP_SCENE.instantiate()
		w_node.setup(wid, start_w, end_w, float(w["speed"]), float(w["phase"]))
		wisps_layer.add_child(w_node)
		wisp_nodes.append(w_node)
		tracks.append({"start": start_w, "end": end_w})
		wid += 1
	beam_renderer.wisp_tracks = tracks

	# Explorer position
	if explorer_sprite != null:
		var ex_cell: Vector2i = level_data.get("explorer_cell", Vector2i(0, 6))
		explorer_sprite.position = GameState.cell_to_world(Vector2(ex_cell))

	# Update HUD copy & tray
	lbl_chamber_title.text = "Chamber %s — %s" % [level_data["roman"], level_data["name"]]
	lbl_chamber_sub.text = str(level_data["subtitle"])
	lbl_hint.text = str(level_data["hint_touch"] if GameState.is_touch_device() else level_data["hint_desktop"])
	_rebuild_handheld_tray()
	_update_optics(0.0)
	_update_hud_counters()
	board_overlay.queue_redraw()


func _spawn_mirror(m_type: String, cell: Vector2i, angle_deg: float, is_fixed: bool) -> Node2D:
	var m_node: Node2D = MIRROR_SCENE.instantiate()
	m_node.position = GameState.cell_to_world(Vector2(cell))
	m_node.setup(_next_mirror_id, m_type, cell, angle_deg, is_fixed)
	_next_mirror_id += 1
	mirrors_layer.add_child(m_node)
	mirror_nodes.append(m_node)
	return m_node


func _rebuild_handheld_tray() -> void:
	for c in tray_box.get_children():
		c.queue_free()
	var touch := GameState.is_touch_device()
	for i in range(handheld_inventory.size()):
		var item: Dictionary = handheld_inventory[i]
		var placed: Node2D = item["placed_mirror"]
		var b := Button.new()
		b.focus_mode = Control.FOCUS_NONE
		if touch:
			b.custom_minimum_size = Vector2(140, 52)
		if placed != null and is_instance_valid(placed):
			b.text = "Recall %s" % item["label"]
		elif armed_handheld_idx == i:
			b.text = "Placing: %s..." % item["label"]
			b.add_theme_color_override("font_color", Color(1.0, 0.90, 0.42))
		else:
			b.text = "Place %s" % item["label"]
		var idx := i
		b.pressed.connect(func() -> void:
			AudioManager.play_sfx("ui_click")
			_on_handheld_tray_clicked(idx)
		)
		tray_box.add_child(b)


func _on_handheld_tray_clicked(idx: int) -> void:
	if idx < 0 or idx >= handheld_inventory.size():
		return
	var item: Dictionary = handheld_inventory[idx]
	var placed: Node2D = item["placed_mirror"]
	if placed != null and is_instance_valid(placed):
		# Recall mirror back to handheld tray
		if selected_mirror == placed:
			selected_mirror = null
		mirror_nodes.erase(placed)
		placed.queue_free()
		item["placed_mirror"] = null
		armed_handheld_idx = idx
		AudioManager.play_sfx("rotate", -6.0, 0.85)
	else:
		armed_handheld_idx = -1 if armed_handheld_idx == idx else idx
	_rebuild_handheld_tray()
	board_overlay.queue_redraw()


func _select_mirror(m: Node2D) -> void:
	if selected_mirror != null and is_instance_valid(selected_mirror):
		selected_mirror.is_selected = false
		selected_mirror.queue_redraw()
	selected_mirror = m
	if selected_mirror != null and is_instance_valid(selected_mirror):
		selected_mirror.is_selected = true
		selected_mirror.queue_redraw()
		beam_renderer.selected_mirror_id = selected_mirror.mirror_id
	else:
		beam_renderer.selected_mirror_id = -1


func _rotate_selected(delta_deg: float) -> void:
	if current_mode != Mode.PLAYING:
		return
	if selected_mirror == null or not is_instance_valid(selected_mirror):
		return
	_snapshot_echo_before_change()
	selected_mirror.rotate_by(delta_deg)
	AudioManager.play_sfx("rotate", -5.0, 1.0 + randf_range(-0.06, 0.06))


func _snapshot_echo_before_change() -> void:
	if not _last_echo_segments.is_empty():
		beam_renderer.add_ghost_snapshot(_last_echo_segments, true)
	elif not beam_renderer.current_segments.is_empty():
		beam_renderer.add_ghost_snapshot(beam_renderer.current_segments, false)


func _is_cell_occupied(cell: Vector2i) -> bool:
	if not GameState.is_cell_in_bounds(cell):
		return true
	if wall_cells.has(cell):
		return true
	for em in emitters_data:
		if em["cell"] == cell:
			return true
	for eg in echo_glasses_data:
		if eg["cell"] == cell:
			return true
	for m in mirror_nodes:
		if is_instance_valid(m) and m.grid_cell == cell:
			return true
	for b in beacon_nodes:
		if is_instance_valid(b) and b.grid_cell == cell:
			return true
	return false


func _find_mirror_at_world(world_pos: Vector2) -> Node2D:
	var best: Node2D = null
	var best_d := 40.0
	for m_var in mirror_nodes:
		var m: Node2D = m_var
		if not is_instance_valid(m):
			continue
		var d: float = m.position.distance_to(world_pos)
		if d < best_d:
			best_d = d
			best = m
	return best


func _unhandled_input(event: InputEvent) -> void:
	if current_mode != Mode.PLAYING:
		if event.is_action_pressed("pause_game") and current_mode == Mode.TITLE:
			_set_mode(Mode.PLAYING)
		return

	if event.is_action_pressed("pause_game"):
		AudioManager.play_sfx("ui_click")
		_set_mode(Mode.TITLE)
		return
	if event.is_action_pressed("restart_level"):
		AudioManager.play_sfx("ui_click")
		_load_chamber(current_level_idx)
		return
	if event.is_action_pressed("rotate_cw"):
		var step := 5.0 if Input.is_key_pressed(KEY_SHIFT) else 15.0
		_rotate_selected(step)
		return
	if event.is_action_pressed("rotate_ccw"):
		var step := 5.0 if Input.is_key_pressed(KEY_SHIFT) else 15.0
		_rotate_selected(-step)
		return

	if event is InputEventMouseMotion:
		var mp: Vector2 = get_global_mouse_position()
		hovered_cell = GameState.world_to_cell(mp)
		var hm := _find_mirror_at_world(mp)
		if hm != hovered_mirror:
			if hovered_mirror != null and is_instance_valid(hovered_mirror):
				hovered_mirror.is_hovered = false
				hovered_mirror.queue_redraw()
			hovered_mirror = hm
			if hovered_mirror != null:
				hovered_mirror.is_hovered = true
				hovered_mirror.queue_redraw()
				beam_renderer.hovered_mirror_id = hovered_mirror.mirror_id
			else:
				beam_renderer.hovered_mirror_id = -1

		if _dragging_mirror != null and is_instance_valid(_dragging_mirror):
			if mp.distance_to(_drag_start_pos) > 14.0:
				if not _did_drag_rotate:
					_snapshot_echo_before_change()
					_did_drag_rotate = true
				var aim_deg := rad_to_deg((mp - _dragging_mirror.position).angle())
				var snapped := snappedf(aim_deg, 5.0)
				if absf(wrapf(snapped - _dragging_mirror.target_angle_deg, -180.0, 180.0)) >= 4.9:
					_dragging_mirror.set_target_angle(snapped)
					AudioManager.play_sfx("rotate", -12.0, 1.15)
		board_overlay.queue_redraw()

	elif event is InputEventMouseButton:
		var mb := event as InputEventMouseButton
		var mp: Vector2 = get_global_mouse_position()
		if mb.button_index == MOUSE_BUTTON_LEFT:
			if mb.pressed:
				var hit_m := _find_mirror_at_world(mp)
				if armed_handheld_idx >= 0 and hit_m == null:
					var cell := GameState.world_to_cell(mp)
					if not _is_cell_occupied(cell):
						_place_armed_handheld_at(cell)
					return
				if hit_m != null:
					_select_mirror(hit_m)
					_dragging_mirror = hit_m
					_drag_start_pos = mp
					_did_drag_rotate = false
			else:
				if _dragging_mirror != null and is_instance_valid(_dragging_mirror):
					if not _did_drag_rotate:
						_snapshot_echo_before_change()
						_dragging_mirror.rotate_by(15.0)
						AudioManager.play_sfx("rotate", -5.0, 1.0 + randf_range(-0.06, 0.06))
				_dragging_mirror = null
				_did_drag_rotate = false
		elif mb.button_index == MOUSE_BUTTON_RIGHT and mb.pressed:
			if armed_handheld_idx >= 0:
				armed_handheld_idx = -1
				_rebuild_handheld_tray()
				board_overlay.queue_redraw()
				return
			var hit_m := _find_mirror_at_world(mp)
			if hit_m != null:
				_select_mirror(hit_m)
				_snapshot_echo_before_change()
				hit_m.rotate_by(-15.0)
				AudioManager.play_sfx("rotate", -5.0, 0.92)


func _place_armed_handheld_at(cell: Vector2i) -> void:
	if armed_handheld_idx < 0 or armed_handheld_idx >= handheld_inventory.size():
		return
	var item: Dictionary = handheld_inventory[armed_handheld_idx]
	var default_ang := 135.0
	if item["type"] == "convex":
		default_ang = 180.0
	var node := _spawn_mirror(item["type"], cell, default_ang, false)
	item["placed_mirror"] = node
	armed_handheld_idx = -1
	_select_mirror(node)
	AudioManager.play_sfx("place", -3.0)
	_rebuild_handheld_tray()
	board_overlay.queue_redraw()


func _process(delta: float) -> void:
	if _echo_snapshot_cooldown > 0.0:
		_echo_snapshot_cooldown = maxf(0.0, _echo_snapshot_cooldown - delta)

	# Keep explorer gently facing the currently selected mirror
	if explorer_sprite != null and selected_mirror != null and is_instance_valid(selected_mirror):
		var target_ang := (selected_mirror.position - explorer_sprite.position).angle()
		explorer_sprite.rotation = lerp_angle(explorer_sprite.rotation, target_ang, minf(1.0, delta * 8.0))

	if current_mode == Mode.PLAYING or current_mode == Mode.TITLE:
		_update_optics(delta)

	if current_mode != Mode.PLAYING:
		return

	# Count ignited beacons
	var lit_count := 0
	for b in beacon_nodes:
		if is_instance_valid(b) and b.is_lit:
			lit_count += 1

	var total_beacons := beacon_nodes.size()
	if total_beacons > 0 and lit_count == total_beacons:
		_chamber_clear_timer += delta
		# Slowly replenish flame as beacons hold steady
		flame_remaining = minf(flame_max, flame_remaining + delta * 18.0)
		if _chamber_clear_timer >= 0.55:
			_on_chamber_cleared()
	else:
		_chamber_clear_timer = 0.0
		# Missing targets slowly dims the central temple flame (slower when some beacons are lit)
		var drain_mult := 1.0 - 0.35 * (float(lit_count) / maxf(1.0, float(total_beacons)))
		flame_remaining = maxf(0.0, flame_remaining - delta * drain_mult)
		if flame_remaining <= 0.0:
			_on_flame_extinguished()

	_update_hud_counters()


func _update_optics(delta: float) -> void:
	var m_list: Array = []
	for m in mirror_nodes:
		if is_instance_valid(m):
			m_list.append({
				"id": m.mirror_id,
				"pos": m.position,
				"angle_rad": m.get_optics_angle_rad(),
				"type": m.mirror_type,
			})

	var b_list: Array = []
	for b in beacon_nodes:
		if is_instance_valid(b):
			b_list.append({
				"id": b.beacon_id,
				"pos": b.position,
				"requires_focus": b.requires_focus,
			})

	var w_list: Array = []
	for w in wisp_nodes:
		if is_instance_valid(w):
			w.is_absorbing = false
			w_list.append({
				"id": w.wisp_id,
				"pos": w.position,
			})

	var board_rect := Rect2(GameState.BOARD_ORIGIN, Vector2(GameState.GRID_COLS, GameState.GRID_ROWS) * GameState.TILE_SIZE)
	var result := OpticsEngine.trace_chamber(
		emitters_data,
		m_list,
		b_list,
		wall_rects,
		echo_glasses_data,
		w_list,
		board_rect
	)

	beam_renderer.current_segments = result["segments"]
	beam_renderer.current_reflections = result["reflections"]
	beam_renderer.current_wisp_hits = result["wisp_hits"]

	var echo_segs: Array = result["echo_segments"]
	if not echo_segs.is_empty():
		_last_echo_segments = echo_segs
		if _echo_snapshot_cooldown <= 0.0:
			beam_renderer.add_ghost_snapshot(echo_segs, true)
			_echo_snapshot_cooldown = 2.4

	# Wisp absorption feedback
	var wh_list: Array = result["wisp_hits"]
	if not wh_list.is_empty():
		for wh in wh_list:
			for w in wisp_nodes:
				if is_instance_valid(w) and w.wisp_id == int(wh["wisp_id"]):
					w.is_absorbing = true
		if current_mode == Mode.PLAYING:
			AudioManager.play_sfx("wisp_absorb", -10.0)

	# Update crystal beacons
	var b_hits: Dictionary = result["beacon_hits"]
	for b in beacon_nodes:
		if not is_instance_valid(b):
			continue
		var rec: Dictionary = b_hits.get(b.beacon_id, {"count": 0, "focused_count": 0})
		b.update_light_state(int(rec["count"]), int(rec["focused_count"]), delta)


func _on_beacon_ignited(_beacon_id: int) -> void:
	if current_mode == Mode.PLAYING:
		AudioManager.play_sfx("beacon_ignite", -3.0)
		flame_remaining = minf(flame_max, flame_remaining + 6.0)


func _update_hud_counters() -> void:
	var lit_count := 0
	for b in beacon_nodes:
		if is_instance_valid(b) and b.is_lit:
			lit_count += 1
	lbl_beacons.text = "Beacons: %d / %d" % [lit_count, beacon_nodes.size()]

	var ratio := clampf(flame_remaining / maxf(1.0, flame_max), 0.0, 1.0)
	bar_flame.value = ratio * 100.0
	lbl_flame_pct.text = "%d%%" % int(ceil(ratio * 100.0))

	if ratio < 0.25:
		bar_flame.modulate = Color(1.0, 0.42, 0.32)
		lbl_flame_pct.add_theme_color_override("font_color", Color(1.0, 0.48, 0.36))
	elif ratio < 0.50:
		bar_flame.modulate = Color(1.0, 0.78, 0.38)
		lbl_flame_pct.add_theme_color_override("font_color", Color(1.0, 0.80, 0.40))
	else:
		bar_flame.modulate = Color(1.0, 0.96, 0.84)
		lbl_flame_pct.add_theme_color_override("font_color", Color(1.0, 0.90, 0.48))


func _on_chamber_cleared() -> void:
	var ratio := clampf(flame_remaining / maxf(1.0, flame_max), 0.0, 1.0)
	GameState.mark_level_completed(current_level_idx, ratio)
	AudioManager.play_sfx("chamber_clear", -2.0)

	var is_last := current_level_idx >= GameState.LEVELS.size() - 1
	if is_last:
		lbl_result_title.text = "TEMPLE AWAKENED!"
		lbl_result_body.text = "Every crystal beacon across all five chambers burns with golden sunlight! The Central Temple Flame is forever restored.\n\nFinal Chamber Flame: %d%%" % int(round(ratio * 100.0))
		btn_result_primary.text = "Play Again"
		btn_result_secondary.text = "Chambers"
	else:
		lbl_result_title.text = "Chamber %s Illuminated!" % level_data["roman"]
		lbl_result_body.text = "All crystal beacons ignited and the Central Temple Flame flares bright (%d%% remaining). Ready for the next chamber?" % int(round(ratio * 100.0))
		btn_result_primary.text = "Next Chamber"
		btn_result_secondary.text = "Replay"
	_set_mode(Mode.VICTORY)


func _on_flame_extinguished() -> void:
	AudioManager.play_sfx("flame_fail", -2.0)
	lbl_result_title.text = "The Temple Flame Faded"
	lbl_result_body.text = "Darkness reclaimed Chamber %s before all crystal beacons were ignited. Relight the brazier and adjust your mirror angles!" % level_data["roman"]
	btn_result_primary.text = "Relight & Retry"
	btn_result_secondary.text = "Chambers"
	_set_mode(Mode.GAME_OVER)


func _on_result_primary() -> void:
	AudioManager.play_sfx("ui_click")
	if current_mode == Mode.VICTORY:
		if current_level_idx < GameState.LEVELS.size() - 1:
			_load_chamber(current_level_idx + 1)
		else:
			_load_chamber(0)
		_set_mode(Mode.PLAYING)
	else:
		_load_chamber(current_level_idx)
		_set_mode(Mode.PLAYING)


func _on_result_secondary() -> void:
	AudioManager.play_sfx("ui_click")
	if current_mode == Mode.VICTORY and current_level_idx < GameState.LEVELS.size() - 1:
		_load_chamber(current_level_idx)
		_set_mode(Mode.PLAYING)
	else:
		_set_mode(Mode.TITLE)


func _draw_board_overlay() -> void:
	var origin := GameState.BOARD_ORIGIN
	var ts := GameState.TILE_SIZE
	var board_size := Vector2(GameState.GRID_COLS * ts, GameState.GRID_ROWS * ts)
	var board_rect := Rect2(origin, board_size)

	# Darkened warm sanctuary frame around the chamber grid
	board_overlay.draw_rect(board_rect, Color(0.06, 0.05, 0.04, 0.36), true)
	board_overlay.draw_rect(board_rect, Color(0.82, 0.64, 0.28, 0.85), false, 3.0)

	# Subtle carved tile grid lines
	for c in range(1, GameState.GRID_COLS):
		var x := origin.x + float(c) * ts
		board_overlay.draw_line(Vector2(x, origin.y), Vector2(x, origin.y + board_size.y), Color(0.75, 0.60, 0.34, 0.14), 1.0)
	for r in range(1, GameState.GRID_ROWS):
		var y := origin.y + float(r) * ts
		board_overlay.draw_line(Vector2(origin.x, y), Vector2(origin.x + board_size.x, y), Color(0.75, 0.60, 0.34, 0.14), 1.0)

	# Suggested inlaid golden floor pedestals for handheld mirror placement
	for p_cell in pedestal_cells:
		var pos := GameState.cell_to_world(Vector2(p_cell))
		var col := Color(1.0, 0.86, 0.40, 0.65) if armed_handheld_idx >= 0 else Color(0.86, 0.70, 0.36, 0.32)
		board_overlay.draw_arc(pos, 26.0, 0.0, TAU, 32, col, 2.2, true)
		board_overlay.draw_arc(pos, 18.0, 0.0, TAU, 24, Color(col.r, col.g, col.b, col.a * 0.6), 1.5, true)

	# Placement hover tile highlight when holding a handheld mirror
	if armed_handheld_idx >= 0 and GameState.is_cell_in_bounds(hovered_cell):
		var valid := not _is_cell_occupied(hovered_cell)
		var cell_rect := Rect2(origin + Vector2(hovered_cell) * ts + Vector2(3, 3), Vector2(ts - 6, ts - 6))
		var hcol := Color(0.98, 0.84, 0.36, 0.30) if valid else Color(0.95, 0.28, 0.24, 0.28)
		var bcol := Color(1.0, 0.90, 0.46, 0.90) if valid else Color(1.0, 0.38, 0.32, 0.85)
		board_overlay.draw_rect(cell_rect, hcol, true)
		board_overlay.draw_rect(cell_rect, bcol, false, 2.0)
