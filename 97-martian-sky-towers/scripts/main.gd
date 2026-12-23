extends Node2D

## Martian Sky Towers — Main Game Controller
## Coordinates the magnetic crane gantry, modular pod dropping & stacking,
## live Center-of-Mass stability & tipping collapse, seismic tremors, ballast pods,
## Martian wind, celebratory architectural flare fireworks, and audio.

const POD_SCENE: PackedScene = preload("res://scenes/pod_module.tscn")

const PAD_CENTER_X: float = 640.0
const PAD_Y: float = 610.0
const PAD_WIDTH: float = 520.0
const PAD_LEFT: float = PAD_CENTER_X - PAD_WIDTH * 0.5
const PAD_RIGHT: float = PAD_CENTER_X + PAD_WIDTH * 0.5

const CRANE_MIN_X: float = 250.0
const CRANE_MAX_X: float = 1030.0
const CRANE_SPEED: float = 420.0
const CRANE_CLEARANCE_Y: float = 240.0
const DROP_GRAVITY: float = 1480.0

enum Phase { TITLE, PLAYING, COLLAPSING, GAME_OVER }

@onready var camera: Camera2D = $Camera2D
@onready var sky_sprite: Sprite2D = $ParallaxBg/SkyLayer/SkySprite
@onready var midground_sprite: Sprite2D = $ParallaxBg/MidLayer/MidgroundSprite
@onready var launchpad_sprite: Sprite2D = $Launchpad/Sprite2D
@onready var gantry_beam: Node2D = $CraneSystem/GantryBeam
@onready var crane_trolley: Node2D = $CraneSystem/CraneTrolley
@onready var crane_sprite: Sprite2D = $CraneSystem/CraneTrolley/Sprite2D
@onready var cable_line: Line2D = $CraneSystem/CraneTrolley/CableLine
@onready var pods_container: Node2D = $PodsContainer
@onready var overlay: BlueprintOverlay = $BlueprintOverlay
@onready var hud: GameHUD = $HUD

# Audio players
var _music_player: AudioStreamPlayer
var _sfx_players: Dictionary = {}
var _audio_unlocked: bool = false

# Game state
var _phase: Phase = Phase.TITLE
var _placed_pods: Array[PodModule] = []
var _held_pod: PodModule = null
var _falling_pod: PodModule = null
var _falling_vel_y: float = 0.0
var _falling_target: Dictionary = {}

var _crane_x: float = PAD_CENTER_X
var _crane_y: float = 120.0
var _target_cam_y: float = 360.0
var _sway_time: float = 0.0
var _wind_strength: float = 0.25
var _wind_target: float = 0.25
var _wind_timer: float = 4.0

var _coins: int = GameState.STARTING_COINS
var _next_milestone_idx: int = 0
var _tremors_survived: int = 0
var _pods_since_tremor: int = 0
var _ballast_loaded: bool = false
var _pod_bag: Array[String] = []

# Seismic Tremor System
var _seismic_state: String = "calm" # "calm", "warning", "active"
var _seismic_timer: float = 18.0
var _seismic_dir: int = 1
var _seismic_magnitude: float = 2.6
var _seismic_peak_accel: float = 0.14
var _seismic_current_accel: float = 0.0
var _seismic_elapsed: float = 0.0
var _seismic_duration: float = 2.4
var _seismic_shake_offset: Vector2 = Vector2.ZERO
var _dust_rumble_accum: float = 0.0

# Pointer drag tracking (mouse & touch)
var _dragging_crane: bool = false
var _drag_moved: bool = false
var _drag_start_pos: Vector2 = Vector2.ZERO

# Collapse state
var _collapse_timer: float = 0.0
var _collapse_reason: String = ""
var _stability: Dictionary = {}


func _ready() -> void:
	_setup_visuals()
	_setup_audio()
	_connect_hud()
	_reset_world_for_preview()
	_start_music_deferred()


func _setup_visuals() -> void:
	# Scale launchpad sprite to match exact PAD_WIDTH
	var pad_tex: Texture2D = load("res://assets/sprites/launchpad.png")
	if pad_tex != null:
		launchpad_sprite.texture = pad_tex
		var ts: Vector2 = pad_tex.get_size()
		var sc: float = (PAD_WIDTH + 60.0) / maxf(1.0, ts.x)
		launchpad_sprite.scale = Vector2(sc, sc)
		launchpad_sprite.position = Vector2(PAD_CENTER_X, PAD_Y + ts.y * sc * 0.48)

	# Scale crane trolley sprite
	var crane_tex: Texture2D = load("res://assets/sprites/crane_trolley.png")
	if crane_tex != null:
		crane_sprite.texture = crane_tex
		var cs: Vector2 = crane_tex.get_size()
		var c_sc: float = 96.0 / maxf(1.0, cs.x)
		crane_sprite.scale = Vector2(c_sc, c_sc)
		crane_sprite.position = Vector2(0.0, 26.0)

	# Configure overlay geometry
	overlay.pad_y = PAD_Y
	overlay.pad_left = PAD_LEFT
	overlay.pad_right = PAD_RIGHT


func _setup_audio() -> void:
	_music_player = AudioStreamPlayer.new()
	_music_player.stream = load("res://assets/audio/mars_theme.mp3")
	_music_player.volume_db = -10.0
	_music_player.autoplay = false
	_music_player.finished.connect(func():
		if is_inside_tree() and not GameState.muted:
			_music_player.play()
	)
	add_child(_music_player)

	var sfx_map: Dictionary = {
		"release": "res://assets/audio/mag_release.wav",
		"land": "res://assets/audio/pod_land.wav",
		"tremor": "res://assets/audio/tremor_rumble.wav",
		"coin": "res://assets/audio/coin_chime.wav",
		"crash": "res://assets/audio/tip_crash.wav",
		"flare": "res://assets/audio/flare_firework.wav",
		"flip": "res://assets/audio/pod_flip.wav",
		"click": "res://assets/audio/ui_click.wav",
		"ballast": "res://assets/audio/ballast_load.wav",
	}
	for k in sfx_map.keys():
		var p := AudioStreamPlayer.new()
		p.stream = load(str(sfx_map[k]))
		p.volume_db = -4.0 if k != "tremor" else -2.0
		p.autoplay = false
		add_child(p)
		_sfx_players[k] = p


func _start_music_deferred() -> void:
	await get_tree().process_frame
	if not is_inside_tree():
		return
	await get_tree().process_frame
	if not is_inside_tree():
		return
	if not GameState.muted and not _music_player.playing:
		_music_player.play()


func _play_sfx(key: String) -> void:
	if GameState.muted:
		return
	if _sfx_players.has(key):
		var p: AudioStreamPlayer = _sfx_players[key]
		if is_instance_valid(p) and p.is_inside_tree():
			p.play()


func _connect_hud() -> void:
	hud.start_game_pressed.connect(func():
		_play_sfx("click")
		_start_new_run()
	)
	hud.restart_game_pressed.connect(func():
		_play_sfx("click")
		get_tree().paused = false
		_start_new_run()
	)
	hud.drop_button_pressed.connect(func():
		if _phase == Phase.PLAYING:
			_drop_held_pod()
	)
	hud.flip_button_pressed.connect(func():
		if _phase == Phase.PLAYING:
			_flip_held_pod()
	)
	hud.ballast_button_pressed.connect(func():
		if _phase == Phase.PLAYING:
			_purchase_ballast_pod()
	)
	hud.mute_toggled.connect(func(is_muted: bool):
		if is_muted:
			_music_player.stop()
		elif not _music_player.playing:
			_music_player.play()
	)
	hud.pause_toggled.connect(_toggle_pause)


func _toggle_pause() -> void:
	if _phase != Phase.PLAYING:
		return
	_play_sfx("click")
	var paused: bool = not get_tree().paused
	get_tree().paused = paused
	hud.show_pause(paused)


func _reset_world_for_preview() -> void:
	_clear_pods()
	_crane_x = PAD_CENTER_X
	_crane_y = 140.0
	_target_cam_y = 360.0
	camera.position = Vector2(PAD_CENTER_X, _target_cam_y)
	_stability = TowerPhysics.evaluate_stability([], PAD_Y, PAD_LEFT, PAD_RIGHT, 0.0)
	overlay.stability = _stability
	overlay.placed_pods = []
	overlay.has_preview = false


func _clear_pods() -> void:
	for p in _placed_pods:
		if is_instance_valid(p):
			p.queue_free()
	_placed_pods.clear()
	if is_instance_valid(_held_pod):
		_held_pod.queue_free()
	_held_pod = null
	if is_instance_valid(_falling_pod):
		_falling_pod.queue_free()
	_falling_pod = null


func _start_new_run() -> void:
	_clear_pods()
	_phase = Phase.PLAYING
	_coins = GameState.STARTING_COINS
	_next_milestone_idx = 0
	_tremors_survived = 0
	_pods_since_tremor = 0
	_ballast_loaded = false
	_pod_bag.clear()

	_crane_x = PAD_CENTER_X
	_crane_y = 140.0
	_target_cam_y = 360.0
	camera.position = Vector2(PAD_CENTER_X, _target_cam_y)

	_seismic_state = "calm"
	_seismic_timer = 19.0
	_seismic_current_accel = 0.0
	_seismic_shake_offset = Vector2.ZERO
	_wind_strength = 0.18
	_wind_target = 0.22

	_stability = TowerPhysics.evaluate_stability([], PAD_Y, PAD_LEFT, PAD_RIGHT, 0.0)
	hud.show_playing()
	hud.update_seismic_sensor("calm", 0.0, 1, 0.0)
	_spawn_next_held_pod("cargo_wide")
	_sync_hud()


func _next_pod_id() -> String:
	if _placed_pods.is_empty():
		return "cargo_wide"
	if _placed_pods.size() == 1:
		return "hab_dome"
	if _pod_bag.is_empty():
		_pod_bag = GameState.STANDARD_DECK.duplicate()
		_pod_bag.shuffle()
	return str(_pod_bag.pop_back())


func _spawn_next_held_pod(forced_id: String = "") -> void:
	if is_instance_valid(_held_pod):
		_held_pod.queue_free()
	var pid: String = forced_id if forced_id != "" else _next_pod_id()
	var p: PodModule = POD_SCENE.instantiate()
	var rand_flip: bool = bool(GameState.get_pod_def(pid).get("asymmetric", false)) and randf() < 0.5
	p.setup(pid, rand_flip)
	pods_container.add_child(p)
	_held_pod = p
	_ballast_loaded = (pid == "ballast")
	_update_held_pod_transform()
	_sync_hud()


func _flip_held_pod() -> void:
	if not is_instance_valid(_held_pod) or is_instance_valid(_falling_pod):
		return
	if not bool(_held_pod.pod_def.get("asymmetric", false)):
		return
	_held_pod.set_flipped(not _held_pod.flipped)
	_play_sfx("flip")
	_sync_hud()


func _purchase_ballast_pod() -> void:
	if _phase != Phase.PLAYING or is_instance_valid(_falling_pod):
		return
	if _ballast_loaded or _coins < GameState.BALLAST_COST:
		return
	_coins -= GameState.BALLAST_COST
	_play_sfx("ballast")
	_spawn_next_held_pod("ballast")
	overlay.spawn_floating_text(Vector2(_crane_x, _crane_y + 40.0), "HEAVY BALLAST LOADED!", Color(0.20, 0.96, 1.0))
	_sync_hud()


func _drop_held_pod() -> void:
	if _phase != Phase.PLAYING or not is_instance_valid(_held_pod) or is_instance_valid(_falling_pod):
		return
	_falling_pod = _held_pod
	_held_pod = null
	_ballast_loaded = false
	_falling_vel_y = 90.0
	_falling_pod.rotation = 0.0

	_falling_target = TowerPhysics.find_landing_result(
		_falling_pod.position.x,
		_falling_pod.pod_def,
		_falling_pod.flipped,
		_placed_pods,
		PAD_Y,
		PAD_LEFT,
		PAD_RIGHT
	)
	_play_sfx("release")


func _input(event: InputEvent) -> void:
	# Unlock browser WebAudio on first user gesture
	if not _audio_unlocked and (event is InputEventKey or event is InputEventMouseButton or event is InputEventScreenTouch):
		if event.is_pressed():
			_audio_unlocked = true
			if not GameState.muted and not _music_player.playing:
				_music_player.play()

	if _phase == Phase.TITLE and (event.is_action_pressed("ui_accept") or event.is_action_pressed("drop_pod")):
		_play_sfx("click")
		_start_new_run()
		return
	elif _phase == Phase.GAME_OVER and (event.is_action_pressed("ui_accept") or event.is_action_pressed("drop_pod")):
		get_tree().paused = false
		_play_sfx("click")
		_start_new_run()
		return

	if event.is_action_pressed("pause"):
		_toggle_pause()
	elif event.is_action_pressed("restart") and (_phase == Phase.PLAYING or _phase == Phase.GAME_OVER):
		get_tree().paused = false
		_play_sfx("click")
		_start_new_run()


func _unhandled_input(event: InputEvent) -> void:
	if _phase != Phase.PLAYING or get_tree().paused:
		return

	if event.is_action_pressed("drop_pod"):
		_drop_held_pod()
	elif event.is_action_pressed("flip_pod"):
		_flip_held_pod()
	elif event.is_action_pressed("deploy_ballast"):
		_purchase_ballast_pod()

	# Direct mouse & touch crane control
	if event is InputEventMouseButton and event.button_index == MOUSE_BUTTON_LEFT:
		if event.pressed:
			_dragging_crane = true
			_drag_moved = false
			_drag_start_pos = event.position
			_move_crane_to_screen_x(event.position.x)
		else:
			if _dragging_crane and not _drag_moved:
				_drop_held_pod()
			_dragging_crane = false
	elif event is InputEventMouseMotion and _dragging_crane:
		if event.position.distance_to(_drag_start_pos) > 10.0:
			_drag_moved = true
		_move_crane_to_screen_x(event.position.x)
	elif event is InputEventScreenTouch:
		if event.pressed:
			_dragging_crane = true
			_drag_moved = false
			_drag_start_pos = event.position
			_move_crane_to_screen_x(event.position.x)
		else:
			if _dragging_crane and not _drag_moved:
				_drop_held_pod()
			_dragging_crane = false
	elif event is InputEventScreenDrag:
		if event.position.distance_to(_drag_start_pos) > 12.0:
			_drag_moved = true
		_move_crane_to_screen_x(event.position.x)


func _move_crane_to_screen_x(screen_x: float) -> void:
	var inv: Transform2D = get_canvas_transform().affine_inverse()
	var world_pt: Vector2 = inv * Vector2(screen_x, 0.0)
	_crane_x = clampf(world_pt.x, CRANE_MIN_X, CRANE_MAX_X)


func _process(delta: float) -> void:
	_sway_time += delta
	_update_wind(delta)

	if _phase == Phase.PLAYING:
		_update_crane_movement(delta)
		_update_falling_pod(delta)
		_update_seismic_system(delta)
		_update_preview_overlay()
	elif _phase == Phase.COLLAPSING:
		_collapse_timer -= delta
		if _collapse_timer <= 0.0:
			_phase = Phase.GAME_OVER
			var h_m: float = float(_stability.get("height_m", 0.0))
			GameState.record_run_stats(h_m, _placed_pods.size(), _tremors_survived)
			hud.show_game_over(_collapse_reason, h_m, _placed_pods.size(), _tremors_survived)

	_update_camera_and_gantry(delta)

	overlay.wind_strength = _wind_strength
	overlay.placed_pods = _placed_pods
	overlay.stability = _stability


func _update_wind(delta: float) -> void:
	_wind_timer -= delta
	if _wind_timer <= 0.0:
		_wind_timer = randf_range(5.0, 9.5)
		var height_factor: float = clampf(float(_stability.get("height_m", 0.0)) / 70.0, 0.0, 1.0)
		var max_w: float = 0.35 + height_factor * 0.55
		_wind_target = randf_range(-max_w, max_w)
	_wind_strength = lerpf(_wind_strength, _wind_target, delta * 0.85)


func _update_crane_movement(delta: float) -> void:
	var axis: float = Input.get_axis("move_left", "move_right")
	if absf(axis) > 0.05:
		_crane_x = clampf(_crane_x + axis * CRANE_SPEED * delta, CRANE_MIN_X, CRANE_MAX_X)

	# Smoothly raise gantry above tower peak
	var top_y: float = float(_stability.get("tower_top_y", PAD_Y))
	var desired_crane_y: float = minf(140.0, top_y - CRANE_CLEARANCE_Y)
	_crane_y = lerpf(_crane_y, desired_crane_y, delta * 4.5)
	_target_cam_y = minf(360.0, top_y - 40.0)

	_update_held_pod_transform()


func _update_held_pod_transform() -> void:
	crane_trolley.position = Vector2(_crane_x, _crane_y)
	gantry_beam.position = Vector2(PAD_CENTER_X, _crane_y - 12.0)

	if is_instance_valid(_held_pod):
		# Gentle Martian wind pendulum sway on the suspended pod
		var sway_amp: float = 4.0 + absf(_wind_strength) * 16.0
		var sway_x: float = sin(_sway_time * 2.6) * sway_amp + _wind_strength * 10.0
		var pod_h: float = float(_held_pod.pod_def["height"])
		var cable_len: float = 64.0
		_held_pod.position = Vector2(_crane_x + sway_x, _crane_y + cable_len + pod_h)
		_held_pod.rotation = clampf(sway_x * 0.0022, -0.06, 0.06)
		cable_line.points = PackedVector2Array([
			Vector2(0.0, 38.0),
			Vector2(sway_x, cable_len + 6.0),
		])
		cable_line.visible = true
	else:
		cable_line.visible = false


func _update_falling_pod(delta: float) -> void:
	if not is_instance_valid(_falling_pod):
		return
	_falling_vel_y += DROP_GRAVITY * delta
	_falling_pod.position.y += _falling_vel_y * delta

	var valid: bool = bool(_falling_target.get("valid", false))
	var land_y: float = float(_falling_target.get("land_y", PAD_Y))

	if valid and _falling_pod.position.y >= land_y:
		_falling_pod.position.y = land_y
		_on_pod_landed(_falling_pod, _falling_target)
		_falling_pod = null
	elif not valid and _falling_pod.position.y > PAD_Y + 110.0:
		# Missed the launchpad completely!
		_play_sfx("crash")
		overlay.spawn_dust_burst(Vector2(_falling_pod.position.x, PAD_Y + 20.0), 22, 90.0, 1.2)
		_falling_pod.queue_free()
		_falling_pod = null
		overlay.spawn_floating_text(Vector2(_crane_x, PAD_Y - 50.0), "MISSED LAUNCHPAD!", Color(1.0, 0.35, 0.25))
		_spawn_next_held_pod()


func _on_pod_landed(pod: PodModule, target: Dictionary) -> void:
	pod.on_pad = bool(target.get("on_pad", false))
	pod.support_left = float(target.get("support_left", PAD_LEFT))
	pod.support_right = float(target.get("support_right", PAD_RIGHT))
	pod.play_land_squash()
	_placed_pods.append(pod)
	_pods_since_tremor += 1

	_play_sfx("land")
	overlay.spawn_dust_burst(Vector2(pod.position.x, pod.position.y), 14, float(pod.pod_def["width"]) * 0.45, 0.9)

	# Evaluate stability immediately after landing
	_stability = TowerPhysics.evaluate_stability(_placed_pods, PAD_Y, PAD_LEFT, PAD_RIGHT, _seismic_current_accel)
	if not bool(_stability.get("stable", true)):
		_trigger_tower_collapse(_stability)
		return

	# Award clean-placement coins (extra reward for keeping CoM well centered!)
	var margin: float = float(_stability.get("margin_ratio", 0.5))
	var placement_coins: int = 8 if margin >= 0.55 else 5
	_coins += placement_coins
	if margin >= 0.65:
		overlay.spawn_floating_text(pod.position + Vector2(0.0, -float(pod.pod_def["height"]) - 12.0), "+%d COINS • BALANCED!" % placement_coins, Color(0.28, 0.98, 0.72))

	# Check height milestones & launch architectural flare fireworks!
	var height_m: float = float(_stability.get("height_m", 0.0))
	GameState.record_run_stats(height_m, _placed_pods.size(), 0)
	_check_milestones(height_m)

	# Trigger seismic tremor warning sooner if player has stacked 3+ pods since last tremor
	if _seismic_state == "calm" and _placed_pods.size() >= 3 and _pods_since_tremor >= 3:
		_seismic_timer = minf(_seismic_timer, 3.0)

	_spawn_next_held_pod()
	_sync_hud()


func _check_milestones(height_m: float) -> void:
	while _next_milestone_idx < GameState.MILESTONES.size():
		var ms: Dictionary = GameState.MILESTONES[_next_milestone_idx]
		if height_m >= float(ms["height_m"]):
			var reward: int = int(ms["reward"])
			var title: String = str(ms["title"])
			var col: Color = ms["color"]
			_coins += reward
			_next_milestone_idx += 1
			_play_sfx("flare")
			_play_sfx("coin")
			overlay.spawn_fireworks_salvo(float(_stability.get("tower_top_y", PAD_Y - 120.0)), col)
			overlay.spawn_floating_text(Vector2(PAD_CENTER_X, float(_stability.get("tower_top_y", PAD_Y - 120.0)) - 40.0), "%s REACHED! +%d COINS" % [title, reward], col)
		else:
			break


func _update_seismic_system(delta: float) -> void:
	if _placed_pods.size() < 2:
		overlay.seismic_warning_active = false
		overlay.seismic_active = false
		return

	if _seismic_state == "calm":
		_seismic_current_accel = 0.0
		_seismic_shake_offset = Vector2.ZERO
		overlay.seismic_warning_active = false
		overlay.seismic_active = false
		_seismic_timer -= delta
		if _seismic_timer <= 0.0:
			# Begin 6.0-second Advanced Plumb Sensor warning
			_seismic_state = "warning"
			_seismic_timer = 6.0
			_seismic_dir = 1 if randf() < 0.5 else -1
			var scale_up: float = minf(1.8, float(_tremors_survived) * 0.28)
			_seismic_magnitude = snappedf(2.4 + scale_up + randf_range(0.0, 0.5), 0.1)
			_seismic_peak_accel = float(_seismic_dir) * (0.11 + scale_up * 0.065)
			overlay.seismic_warning_active = true
			overlay.seismic_predicted_accel = _seismic_peak_accel
			hud.update_seismic_sensor("warning", _seismic_timer, _seismic_dir, _seismic_magnitude)
	elif _seismic_state == "warning":
		_seismic_timer -= delta
		overlay.seismic_warning_active = true
		overlay.seismic_predicted_accel = _seismic_peak_accel
		hud.update_seismic_sensor("warning", maxf(0.0, _seismic_timer), _seismic_dir, _seismic_magnitude)
		if _seismic_timer <= 0.0:
			_seismic_state = "active"
			_seismic_elapsed = 0.0
			_play_sfx("tremor")
			overlay.seismic_active = true
			hud.update_seismic_sensor("active", 0.0, _seismic_dir, _seismic_magnitude)
	elif _seismic_state == "active":
		_seismic_elapsed += delta
		var progress: float = clampf(_seismic_elapsed / _seismic_duration, 0.0, 1.0)
		var env: float = sin(progress * PI)
		var osc: float = 0.65 + 0.35 * sin(_seismic_elapsed * 18.0)
		_seismic_current_accel = _seismic_peak_accel * env * osc
		overlay.seismic_current_accel = _seismic_current_accel

		# Subtle Martian ground rumble shake + dust puffs
		var shake_px: float = (4.5 + _seismic_magnitude * 1.4) * env
		_seismic_shake_offset = Vector2(randf_range(-shake_px, shake_px), randf_range(-shake_px * 0.45, shake_px * 0.45))
		_dust_rumble_accum += delta
		if _dust_rumble_accum >= 0.14:
			_dust_rumble_accum = 0.0
			overlay.spawn_dust_burst(Vector2(randf_range(PAD_LEFT, PAD_RIGHT), PAD_Y + 4.0), 5, 45.0, 0.65)

		# Continuously check stability under live seismic acceleration!
		_stability = TowerPhysics.evaluate_stability(_placed_pods, PAD_Y, PAD_LEFT, PAD_RIGHT, _seismic_current_accel)
		_sync_hud()
		if not bool(_stability.get("stable", true)):
			_trigger_tower_collapse(_stability)
			return

		if _seismic_elapsed >= _seismic_duration:
			# Tremor survived! Award Structural Integrity Repair Coins!
			_seismic_state = "calm"
			_seismic_current_accel = 0.0
			_seismic_shake_offset = Vector2.ZERO
			_seismic_timer = randf_range(16.0, 22.0)
			_pods_since_tremor = 0
			_tremors_survived += 1
			var bonus: int = 25 + int(_seismic_magnitude * 6.0)
			_coins += bonus
			overlay.seismic_warning_active = false
			overlay.seismic_active = false
			_stability = TowerPhysics.evaluate_stability(_placed_pods, PAD_Y, PAD_LEFT, PAD_RIGHT, 0.0)
			_play_sfx("coin")
			overlay.spawn_floating_text(Vector2(PAD_CENTER_X, float(_stability.get("tower_top_y", PAD_Y - 100.0)) - 25.0), "TREMOR SURVIVED! +%d COINS" % bonus, Color(1.0, 0.88, 0.25))
			hud.update_seismic_sensor("calm", 0.0, 1, 0.0)
			_sync_hud()


func _update_preview_overlay() -> void:
	if not is_instance_valid(_held_pod) or is_instance_valid(_falling_pod):
		overlay.has_preview = false
		return

	var drop_x: float = _held_pod.position.x
	var res: Dictionary = TowerPhysics.find_landing_result(
		drop_x,
		_held_pod.pod_def,
		_held_pod.flipped,
		_placed_pods,
		PAD_Y,
		PAD_LEFT,
		PAD_RIGHT
	)
	overlay.has_preview = true
	overlay.preview_drop_x = drop_x
	overlay.preview_land_y = float(res.get("land_y", PAD_Y))
	overlay.preview_valid = bool(res.get("valid", false))

	if overlay.preview_valid:
		var hyp_pods: Array = []
		for p in _placed_pods:
			hyp_pods.append(p)
		hyp_pods.append({
			"position": Vector2(drop_x, overlay.preview_land_y),
			"pod_def": _held_pod.pod_def,
			"flipped": _held_pod.flipped,
			"on_pad": bool(res.get("on_pad", false)),
			"support_left": float(res.get("support_left", PAD_LEFT)),
			"support_right": float(res.get("support_right", PAD_RIGHT)),
		})
		overlay.preview_stability = TowerPhysics.evaluate_stability(hyp_pods, PAD_Y, PAD_LEFT, PAD_RIGHT, _seismic_current_accel)
	else:
		overlay.preview_stability = {}


func _trigger_tower_collapse(stab: Dictionary) -> void:
	_phase = Phase.COLLAPSING
	_collapse_timer = 1.65
	_collapse_reason = str(stab.get("reason", "Center of Mass crossed outside the base of support."))
	_seismic_shake_offset = Vector2.ZERO
	overlay.has_preview = false
	overlay.seismic_warning_active = false
	overlay.seismic_active = false

	var tip_dir: float = float(stab.get("tip_direction", 1))
	if tip_dir == 0.0:
		tip_dir = 1.0
	var pivot: Vector2 = stab.get("pivot_point", Vector2(PAD_CENTER_X, PAD_Y))
	var start_idx: int = maxi(0, int(stab.get("unstable_from_index", 0)))

	_play_sfx("crash")
	overlay.spawn_dust_burst(pivot, 28, 120.0, 1.35)

	for i in range(start_idx, _placed_pods.size()):
		var p: PodModule = _placed_pods[i]
		if not is_instance_valid(p):
			continue
		p.collapsing = true
		var height_above: float = maxf(20.0, pivot.y - p.position.y)
		var lever: float = height_above / 120.0
		p.fall_velocity = Vector2(tip_dir * (110.0 + lever * 175.0 + randf_range(0.0, 45.0)), -40.0 - randf_range(0.0, 50.0))
		p.angular_velocity = tip_dir * (1.2 + lever * 1.4 + randf_range(-0.3, 0.3))


func _update_camera_and_gantry(delta: float) -> void:
	var smooth_y: float = lerpf(camera.position.y, _target_cam_y, delta * 3.8)
	camera.position = Vector2(PAD_CENTER_X, smooth_y) + _seismic_shake_offset


func _sync_hud() -> void:
	var height_m: float = float(_stability.get("height_m", 0.0))
	var margin: float = float(_stability.get("margin_ratio", 1.0))
	var ms_h: float = 150.0
	var ms_t: String = "ENDLESS SKY"
	if _next_milestone_idx < GameState.MILESTONES.size():
		ms_h = float(GameState.MILESTONES[_next_milestone_idx]["height_m"])
		ms_t = str(GameState.MILESTONES[_next_milestone_idx]["title"])
	var active_def: Dictionary = _held_pod.pod_def if is_instance_valid(_held_pod) else GameState.get_pod_def("cargo_wide")
	var active_flip: bool = _held_pod.flipped if is_instance_valid(_held_pod) else false
	hud.update_telemetry(height_m, ms_h, ms_t, margin, _coins, _wind_strength, active_def, active_flip, _ballast_loaded)
