class_name DistrictController
extends Node2D
## Core isometric town grid, copper wire drawing, circuit simulation, fog/owls, burnouts, and win state.

@export var district_number: int = 1
@export var district_title: String = "District 1: Maple Lane"
@export var district_summary: String = "Parallel branches give every building full 12V golden light!"
@export var grid_size: Vector2i = Vector2i(8, 8)
@export var source_voltage: float = 12.0
@export var max_current: float = 16.0
@export var enable_burnouts: bool = false
@export var burnout_interval: float = 18.0
@export var enable_fog: bool = false
@export var fog_interval: float = 14.0

var grid_origin: Vector2 = Vector2(640.0, 175.0)
var edges: Dictionary = {}  # edge_key -> true
var powered_edges: Dictionary = {}  # edge_key -> float (0..1)
var bus_tiles: Dictionary = {}  # Vector2i -> true

var battery_node: BuildingNode
var battery_cell: Vector2i = Vector2i(1, 1)
var buildings_by_cell: Dictionary = {}  # Vector2i -> BuildingNode
var trees_by_cell: Dictionary = {}  # Vector2i -> TreeProp
var owls_by_cell: Dictionary = {}  # Vector2i -> OwlNPC
var parrot_node: ParrotNPC
var electrician: Electrician
var hud: GameHUD

var breaker_tripped: bool = false
var snip_mode: bool = false
var district_won: bool = false
var _win_hold_timer: float = 0.0

var _dragging: bool = false
var _drag_last_cell: Vector2i = Vector2i(-99, -99)
var _hover_cell: Vector2i = Vector2i(-99, -99)
var _pulse_time: float = 0.0

var _burnout_timer: float = 12.0
var _fog_timer: float = 6.0
var _fog_active: bool = false
var _fog_alpha: float = 0.0
var _stuck_timer: float = 0.0
var _hint_index: int = 0

var _grid_drawer: Node2D
var _fog_drawer: Node2D
var _bg_sprite: Sprite2D
var _breaker_sparks: CPUParticles2D

const OWL_SCENE_PATH := "res://scenes/owl_npc.tscn"


func _ready() -> void:
	GameState.current_district = district_number
	_update_grid_origin()
	get_viewport().size_changed.connect(_update_grid_origin)

	_setup_background()
	_setup_draw_layers()
	_register_scene_entities()
	_setup_hud()

	_burnout_timer = burnout_interval * 0.75
	_fog_timer = 5.0
	_recompute_circuit(false)

	# Welcome hint from the Mayor's Parrot
	await get_tree().process_frame
	if not is_inside_tree():
		return
	_show_opening_hint()


func _update_grid_origin() -> void:
	var vp := get_viewport_rect().size
	var total_h: float = float(grid_size.x + grid_size.y) * (IsoMath.TILE_H * 0.5)
	grid_origin = Vector2(vp.x * 0.5, (vp.y - total_h) * 0.5 + 20.0)
	if _bg_sprite != null and _bg_sprite.texture != null:
		var tsz := _bg_sprite.texture.get_size()
		var sx := vp.x / maxf(tsz.x, 1.0)
		var sy := vp.y / maxf(tsz.y, 1.0)
		var sc := maxf(sx, sy)
		_bg_sprite.scale = Vector2(sc, sc)
		_bg_sprite.position = vp * 0.5
	_reposition_entities()


func _setup_background() -> void:
	_bg_sprite = Sprite2D.new()
	if ResourceLoader.exists("res://assets/backgrounds/twilight_sky.png"):
		_bg_sprite.texture = load("res://assets/backgrounds/twilight_sky.png")
	_bg_sprite.z_index = -100
	add_child(_bg_sprite)
	_update_grid_origin()


func _setup_draw_layers() -> void:
	_grid_drawer = Node2D.new()
	_grid_drawer.z_index = -10
	_grid_drawer.draw.connect(_draw_grid_and_wires)
	add_child(_grid_drawer)

	_fog_drawer = Node2D.new()
	_fog_drawer.z_index = 40
	_fog_drawer.draw.connect(_draw_fog_overlay)
	add_child(_fog_drawer)

	_breaker_sparks = CPUParticles2D.new()
	_breaker_sparks.emitting = false
	_breaker_sparks.one_shot = true
	_breaker_sparks.explosiveness = 0.85
	_breaker_sparks.amount = 24
	_breaker_sparks.lifetime = 0.55
	_breaker_sparks.spread = 180.0
	_breaker_sparks.initial_velocity_min = 60.0
	_breaker_sparks.initial_velocity_max = 150.0
	_breaker_sparks.gravity = Vector2(0.0, 220.0)
	_breaker_sparks.scale_amount_min = 3.0
	_breaker_sparks.scale_amount_max = 6.0
	_breaker_sparks.color = Color(1.0, 0.55, 0.25, 1.0)
	_breaker_sparks.z_index = 35
	add_child(_breaker_sparks)


func _register_scene_entities() -> void:
	buildings_by_cell.clear()
	trees_by_cell.clear()
	for child in get_children():
		if child is BuildingNode:
			var bn := child as BuildingNode
			if bn.kind == "battery":
				battery_node = bn
				battery_cell = bn.grid_cell
			else:
				buildings_by_cell[bn.grid_cell] = bn
		elif child is TreeProp:
			var tp := child as TreeProp
			trees_by_cell[tp.grid_cell] = tp
		elif child is ParrotNPC:
			parrot_node = child as ParrotNPC
		elif child is Electrician:
			electrician = child as Electrician

	if electrician != null:
		electrician.grid_origin = grid_origin
		electrician.grid_size = grid_size
		var start_cell := battery_cell + Vector2i(0, 1)
		if not _is_in_bounds(start_cell):
			start_cell = battery_cell
		electrician.snap_to_cell(start_cell)

	_reposition_entities()


func _reposition_entities() -> void:
	if battery_node != null:
		battery_node.position = IsoMath.grid_to_world(Vector2(battery_node.grid_cell), grid_origin)
		battery_node.z_index = battery_node.grid_cell.x + battery_node.grid_cell.y + 4
	for cell in buildings_by_cell.keys():
		var bn: BuildingNode = buildings_by_cell[cell]
		bn.position = IsoMath.grid_to_world(Vector2(cell), grid_origin)
		bn.z_index = cell.x + cell.y + 4
	for cell in trees_by_cell.keys():
		var tp: TreeProp = trees_by_cell[cell]
		tp.position = IsoMath.grid_to_world(Vector2(cell), grid_origin)
		tp.z_index = cell.x + cell.y + 4
	for cell in owls_by_cell.keys():
		var owl: OwlNPC = owls_by_cell[cell]
		if is_instance_valid(owl):
			owl.position = IsoMath.grid_to_world(Vector2(cell), grid_origin)
			owl.z_index = cell.x + cell.y + 5
	if parrot_node != null:
		parrot_node.position = IsoMath.grid_to_world(Vector2(parrot_node.grid_cell), grid_origin)
		parrot_node.z_index = parrot_node.grid_cell.x + parrot_node.grid_cell.y + 5
	if electrician != null:
		var ec := electrician.get_grid_cell()
		electrician.grid_origin = grid_origin
		electrician.z_index = ec.x + ec.y + 6


func _setup_hud() -> void:
	for child in get_children():
		if child is GameHUD:
			hud = child as GameHUD
			break
	if hud == null:
		var hud_scene: PackedScene = load("res://scenes/hud.tscn")
		if hud_scene != null:
			hud = hud_scene.instantiate() as GameHUD
			add_child(hud)
	if hud != null:
		hud.tool_mode_changed.connect(func(sm: bool) -> void: snip_mode = sm)
		hud.hint_requested.connect(_give_parrot_hint)
		hud.clear_wires_requested.connect(_clear_all_wires)
		hud.menu_requested.connect(func() -> void:
			get_tree().change_scene_to_file("res://scenes/title_screen.tscn")
		)
		hud.next_district_requested.connect(func() -> void:
			var nxt := mini(3, district_number + 1)
			get_tree().change_scene_to_file(GameState.get_district_scene_path(nxt))
		)
		hud.replay_requested.connect(func() -> void:
			get_tree().reload_current_scene()
		)


func _show_opening_hint() -> void:
	if hud == null:
		return
	match district_number:
		1:
			hud.show_parrot_hint("Squawk! Drag copper wire from the 12V Battery down the street and branch in PARALLEL to each building so they all shine at 12V!")
		2:
			hud.show_parrot_hint("Squawk! Old bulbs can burn out here! Keep the Town Hospital on its own PARALLEL branch so a shop burnout never dims the clinic!")
		3:
			hud.show_parrot_hint("Squawk! Watch the 22A gauge! Wire the Hospital & Shops in parallel (12V), and pair two Streetlights in SERIES (6V each) to save current!")


func _process(delta: float) -> void:
	_pulse_time += delta
	if electrician != null:
		var ec := electrician.get_grid_cell()
		electrician.z_index = ec.x + ec.y + 6

	if not district_won:
		_stuck_timer += delta
		if _stuck_timer > 32.0:
			_stuck_timer = 0.0
			_give_parrot_hint()

		if enable_burnouts and not breaker_tripped:
			_burnout_timer -= delta
			if _burnout_timer <= 0.0:
				_burnout_timer = burnout_interval
				_trigger_random_burnout()

		if enable_fog:
			_fog_timer -= delta
			if _fog_timer <= 0.0:
				_fog_active = not _fog_active
				_fog_timer = fog_interval if _fog_active else (fog_interval * 0.85)
				if _fog_active:
					_on_fog_arrived()
				elif hud != null:
					hud.show_alert("The twilight fog is lifting!", 3.0, false)

		var target_fog := 1.0 if _fog_active else 0.0
		_fog_alpha = move_toward(_fog_alpha, target_fog, delta * 0.6)

		if _check_all_bright():
			_win_hold_timer += delta
			if _win_hold_timer >= 0.75:
				_complete_district()
		else:
			_win_hold_timer = 0.0

	if _grid_drawer != null:
		_grid_drawer.queue_redraw()
	if _fog_drawer != null:
		_fog_drawer.queue_redraw()


func _unhandled_input(event: InputEvent) -> void:
	if district_won:
		return

	if event.is_action_pressed("hint"):
		_give_parrot_hint()
		return
	if event.is_action_pressed("clear_wires"):
		_clear_all_wires()
		return
	if event.is_action_pressed("interact"):
		_interact_nearby()
		return

	if event is InputEventMouseMotion:
		var mm := event as InputEventMouseMotion
		var cell := IsoMath.world_to_grid(mm.position, grid_origin)
		_hover_cell = cell if _is_in_bounds(cell) else Vector2i(-99, -99)
		if _dragging and _is_in_bounds(cell):
			_handle_drag_to(cell)
	elif event is InputEventMouseButton:
		var mb := event as InputEventMouseButton
		var cell := IsoMath.world_to_grid(mb.position, grid_origin)
		if mb.button_index == MOUSE_BUTTON_RIGHT and mb.pressed:
			if _is_in_bounds(cell):
				_snip_at_cell(cell)
		elif mb.button_index == MOUSE_BUTTON_LEFT:
			if mb.pressed:
				if _is_in_bounds(cell):
					_on_left_press(cell)
			else:
				_dragging = false
				_drag_last_cell = Vector2i(-99, -99)
	elif event is InputEventScreenTouch:
		var st := event as InputEventScreenTouch
		var cell := IsoMath.world_to_grid(st.position, grid_origin)
		if st.pressed:
			if _is_in_bounds(cell):
				_on_left_press(cell)
		else:
			_dragging = false
			_drag_last_cell = Vector2i(-99, -99)
	elif event is InputEventScreenDrag:
		var sd := event as InputEventScreenDrag
		var cell := IsoMath.world_to_grid(sd.position, grid_origin)
		if _dragging and _is_in_bounds(cell):
			_handle_drag_to(cell)


func _on_left_press(cell: Vector2i) -> void:
	_stuck_timer = 0.0

	# Click on Mayor's Parrot -> squawk hint
	if parrot_node != null and cell == parrot_node.grid_cell:
		_give_parrot_hint()
		return

	# Click on Sleepy Owl -> walk over or shoo if nearby
	if owls_by_cell.has(cell):
		var owl: OwlNPC = owls_by_cell[cell]
		if is_instance_valid(owl) and not owl.is_shooed:
			if _electrician_near(cell, 2.2):
				_shoo_owl(cell)
			else:
				if electrician != null:
					electrician.set_walk_target(IsoMath.grid_to_world(Vector2(cell), grid_origin))
				if hud != null:
					hud.show_alert("Walk closer to gently shoo the sleepy owl (press E or click)!", 3.2, false)
			return

	# Click on Tripped Battery Bank -> flip breaker if nearby, else sprint over!
	if cell == battery_cell and breaker_tripped:
		if _electrician_near(battery_cell, 2.2):
			_flip_breaker()
		else:
			if electrician != null:
				electrician.set_walk_target(IsoMath.grid_to_world(Vector2(battery_cell + Vector2i(0, 1)), grid_origin))
			if hud != null:
				hud.show_alert("Sprinting to the Battery Bank! Click or press E once there to flip the breaker!", 3.2, true)
		return

	# Click on Burned-out building -> replace bulb if nearby
	if buildings_by_cell.has(cell):
		var bn: BuildingNode = buildings_by_cell[cell]
		if bn.burned_out:
			if _electrician_near(cell, 2.3):
				_replace_bulb(bn)
			else:
				if electrician != null:
					electrician.set_walk_target(IsoMath.grid_to_world(Vector2(cell), grid_origin))
				if hud != null:
					hud.show_alert("Walking over to replace the burned-out bulb! Press E or click again.", 3.0, false)
			return

	if snip_mode:
		_snip_at_cell(cell)
		return

	if _is_tile_wireable(cell):
		_dragging = true
		_drag_last_cell = cell
		if electrician != null:
			electrician.set_walk_target(IsoMath.grid_to_world(Vector2(cell), grid_origin))


func _handle_drag_to(cell: Vector2i) -> void:
	if cell == _drag_last_cell:
		return
	if not _is_tile_wireable(cell):
		if owls_by_cell.has(cell) and hud != null:
			hud.show_alert("A sleepy owl is blocking that street! Route around or shoo it!", 3.0, false)
		return

	# Support fast mouse drags by stepping orthogonally toward cell if within Manhattan dist <= 3
	var cur := _drag_last_cell
	var steps := 0
	var changed := false
	while cur != cell and steps < 4:
		steps += 1
		var dx := cell.x - cur.x
		var dy := cell.y - cur.y
		var nxt := cur
		if absi(dx) >= absi(dy):
			nxt.x += signi(dx)
		else:
			nxt.y += signi(dy)
		if not _is_tile_wireable(nxt):
			break
		var ek := IsoMath.edge_key(cur, nxt)
		if snip_mode:
			if edges.has(ek):
				edges.erase(ek)
				changed = true
				AudioManager.play_sfx("wire_snip")
		else:
			if not edges.has(ek):
				edges[ek] = true
				changed = true
				AudioManager.play_sfx("wire_place")
		cur = nxt

	_drag_last_cell = cur
	if electrician != null:
		electrician.set_walk_target(IsoMath.grid_to_world(Vector2(cur), grid_origin))
	if changed:
		_stuck_timer = 0.0
		_recompute_circuit(true)


func _snip_at_cell(cell: Vector2i) -> void:
	var removed := false
	for d in CircuitSolver.DIRS:
		var nb: Vector2i = cell + d
		var ek := IsoMath.edge_key(cell, nb)
		if edges.has(ek):
			edges.erase(ek)
			removed = true
	if removed:
		AudioManager.play_sfx("wire_snip")
		_recompute_circuit(true)


func _clear_all_wires() -> void:
	if edges.is_empty():
		return
	edges.clear()
	AudioManager.play_sfx("wire_snip")
	_recompute_circuit(false)


func _interact_nearby() -> void:
	if electrician == null:
		return
	# 1. Breaker reset if tripped & near battery
	if breaker_tripped and _electrician_near(battery_cell, 2.5):
		_flip_breaker()
		return
	# 2. Shoo nearest owl within reach
	for cell in owls_by_cell.keys():
		var owl: OwlNPC = owls_by_cell[cell]
		if is_instance_valid(owl) and not owl.is_shooed and _electrician_near(cell, 2.4):
			_shoo_owl(cell)
			return
	# 3. Replace burned-out bulb within reach
	for cell in buildings_by_cell.keys():
		var bn: BuildingNode = buildings_by_cell[cell]
		if bn.burned_out and _electrician_near(cell, 2.5):
			_replace_bulb(bn)
			return
	# 4. Ask Mayor's Parrot if near
	if parrot_node != null and _electrician_near(parrot_node.grid_cell, 2.5):
		_give_parrot_hint()
		return


func _flip_breaker() -> void:
	breaker_tripped = false
	if battery_node != null:
		battery_node.set_breaker_tripped(false)
	AudioManager.play_sfx("breaker_flip")
	if hud != null:
		hud.show_alert("Main breaker restored! Power is back online.", 3.0, false)
	_recompute_circuit(true)


func _replace_bulb(bn: BuildingNode) -> void:
	bn.set_burned_out(false)
	AudioManager.play_sfx("bulb_lit")
	if hud != null:
		hud.show_alert("Replaced bulb at %s!" % bn.display_name, 2.8, false)
	_recompute_circuit(true)


func _shoo_owl(cell: Vector2i) -> void:
	if not owls_by_cell.has(cell):
		return
	var owl: OwlNPC = owls_by_cell[cell]
	owls_by_cell.erase(cell)
	if is_instance_valid(owl):
		owl.shoo_away()
	AudioManager.play_sfx("owl_hoot")
	if hud != null:
		hud.show_alert("Hoo-hoo! The sleepy owl fluttered away — street is clear!", 3.0, false)


func _recompute_circuit(play_audio: bool) -> void:
	var specs: Dictionary = {}
	for cell in buildings_by_cell.keys():
		var bn: BuildingNode = buildings_by_cell[cell]
		specs[cell] = bn.get_spec_dict()

	var result := CircuitSolver.solve(
		battery_cell, source_voltage, max_current, breaker_tripped, edges, specs
	)

	if bool(result["overloaded"]) and not breaker_tripped:
		breaker_tripped = true
		if battery_node != null:
			battery_node.set_breaker_tripped(true)
			_breaker_sparks.position = battery_node.position + Vector2(0.0, -48.0)
			_breaker_sparks.restart()
			_breaker_sparks.emitting = true
		if play_audio:
			AudioManager.play_sfx("breaker_trip")
		if hud != null:
			hud.show_alert(
				"FUSE BLOWN (%.1fA > %.0fA)! Snip excess parallel load, then walk to Battery & press E!" % [float(result["total_current"]), max_current],
				6.5,
				true
			)
		# Re-solve with breaker tripped
		result = CircuitSolver.solve(
			battery_cell, source_voltage, max_current, true, edges, specs
		)

	bus_tiles = result["bus_tiles"]
	powered_edges = result["powered_edges"]
	var b_results: Dictionary = result["building_results"]

	var lit_count := 0
	var any_newly_bright := false
	for cell in buildings_by_cell.keys():
		var bn: BuildingNode = buildings_by_cell[cell]
		var bres: Dictionary = b_results.get(cell, {})
		var newly_bright := bn.apply_circuit_result(bres)
		if newly_bright:
			any_newly_bright = true
		if bn.is_bright and not bn.burned_out:
			lit_count += 1

	if any_newly_bright and play_audio:
		AudioManager.play_sfx("bulb_lit")

	if hud != null:
		hud.set_district_header(district_title, lit_count, buildings_by_cell.size())
		hud.set_current_gauge(float(result["total_current"]), max_current, breaker_tripped)


func _trigger_random_burnout() -> void:
	var candidates: Array[BuildingNode] = []
	for cell in buildings_by_cell.keys():
		var bn: BuildingNode = buildings_by_cell[cell]
		if bn.can_burn_out and not bn.is_critical and not bn.burned_out and bn.is_powered:
			candidates.append(bn)
	if candidates.is_empty():
		return
	var target: BuildingNode = candidates[randi() % candidates.size()]
	target.set_burned_out(true)
	AudioManager.play_sfx("bulb_burnout")
	_recompute_circuit(false)
	if hud != null:
		hud.show_alert(
			"POP! Bulb burned out at %s! Parallel branches stay lit — walk over & press E to replace it!" % target.display_name,
			5.5,
			true
		)


func _on_fog_arrived() -> void:
	AudioManager.play_sfx("owl_hoot")
	if hud != null:
		hud.show_alert("Rolling twilight fog! Sleepy owls have landed on the streets!", 4.5, false)
	if owls_by_cell.size() >= 2:
		return
	var open_cells: Array[Vector2i] = []
	for gx in range(grid_size.x):
		for gy in range(grid_size.y):
			var c := Vector2i(gx, gy)
			if c == battery_cell or buildings_by_cell.has(c) or trees_by_cell.has(c) or owls_by_cell.has(c):
				continue
			if parrot_node != null and c == parrot_node.grid_cell:
				continue
			if electrician != null and c == electrician.get_grid_cell():
				continue
			# Don't land on already-wired cells so we don't break finished work unfairly
			var has_wire := false
			for d in CircuitSolver.DIRS:
				if edges.has(IsoMath.edge_key(c, c + d)):
					has_wire = true
					break
			if not has_wire:
				open_cells.append(c)
	if open_cells.is_empty():
		return
	var chosen: Vector2i = open_cells[randi() % open_cells.size()]
	var owl_scene: PackedScene = load(OWL_SCENE_PATH)
	if owl_scene != null:
		var owl := owl_scene.instantiate() as OwlNPC
		owl.grid_cell = chosen
		owl.position = IsoMath.grid_to_world(Vector2(chosen), grid_origin)
		owl.z_index = chosen.x + chosen.y + 5
		add_child(owl)
		owls_by_cell[chosen] = owl


func _give_parrot_hint() -> void:
	if parrot_node != null:
		parrot_node.squawk_hop()
	AudioManager.play_sfx("parrot_squawk")
	if hud == null:
		return

	if breaker_tripped:
		hud.show_parrot_hint("Squawk! Too much current tripped the fuse! Right-click (or use Snip Mode) to trim a branch, then walk to the Battery Bank and press E!")
		return

	var has_dim_series := false
	var has_burned := false
	for cell in buildings_by_cell.keys():
		var bn: BuildingNode = buildings_by_cell[cell]
		if bn.burned_out:
			has_burned = true
		if bn.is_powered and not bn.is_bright and bn.topology == "series":
			has_dim_series = true

	if has_burned:
		hud.show_parrot_hint("Squawk! Walk up to the burned-out building and press E (or click it) to swap in a fresh bulb! Notice how parallel branches stayed brightly lit!")
		return
	if has_dim_series:
		hud.show_parrot_hint("Squawk! Wiring buildings one-through-another puts them in SERIES, splitting the 12V! Run a copper bus along the empty street tiles and branch off to each building in PARALLEL!")
		return
	if not owls_by_cell.is_empty():
		hud.show_parrot_hint("Squawk! A sleepy owl is napping in the fog! Walk next to it and press E (or click it) to gently shoo it away, or wire around it!")
		return

	var hints: Array[String] = []
	match district_number:
		1:
			hints = [
				"Drag copper wire from the 12V Battery along empty cobblestone streets, then branch separately to each Shop and Streetlight!",
				"Parallel branches each get the full 12V — no dimming!",
			]
		2:
			hints = [
				"Give the Town Hospital its own direct parallel branch from the street bus so a shop burnout can never cut its power!",
				"Every Shop and Streetlight also needs full 12V, and total current stays safely under 20A in parallel!",
			]
		3:
			hints = [
				"22A is tight! Keep the Hospital (6A) and both Shops (4A each) on parallel 12V branches (= 14A total).",
				"Streetlights only need 6V! Wire two Streetlights in SERIES (through one lamppost to the next) — each pair uses just 1.5A instead of 6A!",
			]
	if not hints.is_empty():
		hud.show_parrot_hint(hints[_hint_index % hints.size()])
		_hint_index += 1


func _check_all_bright() -> bool:
	if breaker_tripped or buildings_by_cell.is_empty():
		return false
	for cell in buildings_by_cell.keys():
		var bn: BuildingNode = buildings_by_cell[cell]
		if bn.burned_out or not bn.is_bright:
			return false
	return true


func _complete_district() -> void:
	if district_won:
		return
	district_won = true
	AudioManager.play_sfx("district_complete")
	if electrician != null:
		electrician.celebrate_sparks(true)
	GameState.mark_district_complete(district_number)
	if hud != null:
		hud.show_victory(district_number, district_title, district_summary)


func _is_in_bounds(c: Vector2i) -> bool:
	return c.x >= 0 and c.y >= 0 and c.x < grid_size.x and c.y < grid_size.y


func _is_tile_wireable(c: Vector2i) -> bool:
	if not _is_in_bounds(c):
		return false
	if trees_by_cell.has(c):
		return false
	if owls_by_cell.has(c):
		return false
	if parrot_node != null and c == parrot_node.grid_cell:
		return false
	return true


func _electrician_near(cell: Vector2i, max_tiles: float) -> bool:
	if electrician == null:
		return true
	var ec := IsoMath.world_to_grid_float(electrician.position, grid_origin)
	return ec.distance_to(Vector2(cell)) <= max_tiles


func _draw_grid_and_wires() -> void:
	# 1. Draw isometric town cobblestone & grass tiles
	for gx in range(grid_size.x):
		for gy in range(grid_size.y):
			var c := Vector2i(gx, gy)
			var center := IsoMath.grid_to_world(Vector2(c), grid_origin)
			var poly := IsoMath.tile_diamond(center, 1.5)

			var fill_col := Color(0.16, 0.19, 0.28, 0.94)
			if (gx + gy) % 2 == 0:
				fill_col = Color(0.18, 0.21, 0.31, 0.94)
			if c == battery_cell:
				fill_col = Color(0.28, 0.24, 0.20, 0.96)
			elif buildings_by_cell.has(c):
				var bn: BuildingNode = buildings_by_cell[c]
				if bn.is_bright and not bn.burned_out:
					fill_col = Color(0.38, 0.31, 0.20, 0.96)
				else:
					fill_col = Color(0.21, 0.23, 0.33, 0.96)
			elif trees_by_cell.has(c):
				fill_col = Color(0.14, 0.22, 0.22, 0.95)
			elif bus_tiles.has(c) and not breaker_tripped:
				fill_col = Color(0.23, 0.23, 0.30, 0.95)

			# Subtle 3D stone slab rim on bottom edges
			var slab_poly := PackedVector2Array([
				poly[1], poly[2], poly[3],
				poly[3] + Vector2(0.0, 9.0),
				poly[2] + Vector2(0.0, 9.0),
				poly[1] + Vector2(0.0, 9.0),
			])
			_grid_drawer.draw_colored_polygon(slab_poly, Color(0.09, 0.10, 0.16, 0.95))
			_grid_drawer.draw_colored_polygon(poly, fill_col)

			var border_col := Color(0.30, 0.35, 0.48, 0.55)
			if c == _hover_cell and _is_tile_wireable(c):
				border_col = Color(1.0, 0.84, 0.42, 0.95) if not snip_mode else Color(1.0, 0.45, 0.38, 0.95)
			var outline := PackedVector2Array([poly[0], poly[1], poly[2], poly[3], poly[0]])
			_grid_drawer.draw_polyline(outline, border_col, 2.0 if c == _hover_cell else 1.2, true)

	# 2. Draw laid copper wires + animated golden energy pulses
	var pulse_t := fmod(_pulse_time * 1.4, 1.0)
	for ek in edges.keys():
		var parts: PackedStringArray = str(ek).split("|")
		if parts.size() != 2:
			continue
		var p0s := parts[0].split(",")
		var p1s := parts[1].split(",")
		var c0 := Vector2i(int(p0s[0]), int(p0s[1]))
		var c1 := Vector2i(int(p1s[0]), int(p1s[1]))
		var w0 := IsoMath.grid_to_world(Vector2(c0), grid_origin)
		var w1 := IsoMath.grid_to_world(Vector2(c1), grid_origin)

		var live_ratio: float = float(powered_edges.get(ek, 0.0))
		# Outer warm glow if energized
		if live_ratio > 0.05 and not breaker_tripped:
			var glow_col := Color(1.0, 0.80, 0.28, 0.38 * live_ratio) if live_ratio > 0.7 else Color(0.95, 0.55, 0.20, 0.28)
			_grid_drawer.draw_line(w0, w1, glow_col, 11.0, true)

		# Copper wire core
		var wire_col := Color(0.55, 0.38, 0.26, 0.95)
		if live_ratio > 0.7 and not breaker_tripped:
			wire_col = Color(0.98, 0.74, 0.32, 1.0)
		elif live_ratio > 0.05 and not breaker_tripped:
			wire_col = Color(0.86, 0.52, 0.24, 1.0)
		_grid_drawer.draw_line(w0, w1, Color(0.18, 0.11, 0.08, 0.9), 7.5, true)
		_grid_drawer.draw_line(w0, w1, wire_col, 4.5, true)

		# Flowing golden energy spark bead along energized copper wires
		if live_ratio > 0.05 and not breaker_tripped:
			var bead_pos := w0.lerp(w1, pulse_t)
			_grid_drawer.draw_circle(bead_pos, 3.6 if live_ratio > 0.7 else 2.6, Color(1.0, 0.95, 0.65, 0.95))

	# Draw copper junction rivets on wired tiles
	var wired_nodes: Dictionary = {}
	for ek in edges.keys():
		var parts: PackedStringArray = str(ek).split("|")
		if parts.size() != 2:
			continue
		for p in parts:
			var xy := p.split(",")
			wired_nodes[Vector2i(int(xy[0]), int(xy[1]))] = true
	for nc in wired_nodes.keys():
		var wp := IsoMath.grid_to_world(Vector2(nc), grid_origin)
		var is_live := bus_tiles.has(nc) and not breaker_tripped
		_grid_drawer.draw_circle(wp, 5.5, Color(0.22, 0.14, 0.10, 0.95))
		_grid_drawer.draw_circle(wp, 3.8, Color(1.0, 0.82, 0.38, 1.0) if is_live else Color(0.68, 0.45, 0.28, 1.0))


func _draw_fog_overlay() -> void:
	if _fog_alpha <= 0.01:
		return
	var vp := get_viewport_rect().size
	# Soft drifting twilight mist ribbons across the town
	_fog_drawer.draw_rect(Rect2(Vector2.ZERO, vp), Color(0.14, 0.19, 0.28, 0.38 * _fog_alpha), true)
	for i in range(6):
		var y_pos := 130.0 + float(i) * 95.0
		var x_shift := fmod(_pulse_time * (22.0 + float(i) * 7.0) + float(i) * 240.0, vp.x + 500.0) - 250.0
		_fog_drawer.draw_circle(Vector2(x_shift, y_pos), 145.0, Color(0.55, 0.64, 0.78, 0.14 * _fog_alpha))
		_fog_drawer.draw_circle(Vector2(x_shift + 180.0, y_pos + 20.0), 115.0, Color(0.48, 0.58, 0.72, 0.12 * _fog_alpha))
