extends Node2D

enum GameState {
	TITLE,
	PLAYING,
	SHATTERING,
	LEVEL_COMPLETE,
	HARDENED,
	VICTORY,
}

var state: GameState = GameState.TITLE
var current_level_idx: int = 0
var current_level: Dictionary = {}

var string_length: float = 0.70
var tension: float = 100.0
var driving_freq: float = 110.0
var is_driving: bool = false
var stethoscope_on: bool = false

var cool_time_left: float = 65.0
var cool_time_total: float = 65.0
var fracture_progress: float = 0.0
var _audio_unlocked: bool = false
var _last_res_info: Dictionary = {}

@onready var instrument: Node2D = $Workbench/Instrument
@onready var glass_lock: Node2D = $Workbench/GlassLock
@onready var hud: CanvasLayer = $HUD
@onready var overlay_layer: CanvasLayer = $OverlayLayer
@onready var overlay_margin: MarginContainer = $OverlayLayer/OverlayMargin

# Title modal
@onready var title_panel: PanelContainer = $OverlayLayer/OverlayMargin/CenterBox/TitlePanel
@onready var title_heading: Label = $OverlayLayer/OverlayMargin/CenterBox/TitlePanel/VBox/TitleHeading
@onready var title_sub: Label = $OverlayLayer/OverlayMargin/CenterBox/TitlePanel/VBox/TitleSub
@onready var title_desc: Label = $OverlayLayer/OverlayMargin/CenterBox/TitlePanel/VBox/TitleDesc
@onready var level_pills: HBoxContainer = $OverlayLayer/OverlayMargin/CenterBox/TitlePanel/VBox/LevelPills
@onready var start_btn: Button = $OverlayLayer/OverlayMargin/CenterBox/TitlePanel/VBox/StartBtn

# Result modal (Level Complete / Hardened / Victory)
@onready var result_panel: PanelContainer = $OverlayLayer/OverlayMargin/CenterBox/ResultPanel
@onready var result_heading: Label = $OverlayLayer/OverlayMargin/CenterBox/ResultPanel/VBox/ResultHeading
@onready var result_body: Label = $OverlayLayer/OverlayMargin/CenterBox/ResultPanel/VBox/ResultBody
@onready var result_formula: Label = $OverlayLayer/OverlayMargin/CenterBox/ResultPanel/VBox/ResultFormula
@onready var result_primary_btn: Button = $OverlayLayer/OverlayMargin/CenterBox/ResultPanel/VBox/BtnRow/PrimaryBtn
@onready var result_secondary_btn: Button = $OverlayLayer/OverlayMargin/CenterBox/ResultPanel/VBox/BtnRow/SecondaryBtn

# Hint banner on workbench
@onready var hint_label: Label = $HUD/RootMargin/MainVBox/HintBanner/HintLabel

# Audio players
@onready var music_player: AudioStreamPlayer = $Audio/MusicPlayer
@onready var pluck_player: AudioStreamPlayer = $Audio/PluckPlayer
@onready var hum_player: AudioStreamPlayer = $Audio/HumPlayer
@onready var buzz_player: AudioStreamPlayer = $Audio/BuzzPlayer
@onready var sfx_player: AudioStreamPlayer = $Audio/SfxPlayer

var _sfx_stethoscope: AudioStream
var _sfx_crack: AudioStream
var _sfx_shatter: AudioStream
var _sfx_click: AudioStream
var _sfx_win: AudioStream


func _ready() -> void:
	overlay_margin.theme = GameData.ui_theme
	_style_overlays()
	_setup_audio()
	_connect_signals()
	_load_level_data(0)
	_show_title_overlay()

	# Defer music start by 2 frames to avoid opening-frame decode hitch
	await get_tree().process_frame
	if not is_inside_tree():
		return
	await get_tree().process_frame
	if not is_inside_tree():
		return
	if not GameData.muted and not music_player.playing:
		music_player.play()


func _exit_tree() -> void:
	Engine.time_scale = 1.0


func _style_overlays() -> void:
	var is_touch: bool = DisplayServer.is_touchscreen_available()
	title_heading.add_theme_font_override("font", GameData.font_display)
	title_heading.add_theme_font_size_override("font_size", 42 if is_touch else 38)
	title_heading.add_theme_color_override("font_color", Color(1.0, 0.88, 0.54))

	title_sub.add_theme_font_override("font", GameData.font_mono)
	title_sub.add_theme_font_size_override("font_size", 18 if is_touch else 15)
	title_sub.add_theme_color_override("font_color", Color(0.72, 0.94, 0.98))

	title_desc.add_theme_font_size_override("font_size", 18 if is_touch else 16)

	result_heading.add_theme_font_override("font", GameData.font_display)
	result_heading.add_theme_font_size_override("font_size", 36 if is_touch else 32)
	result_heading.add_theme_color_override("font_color", Color(1.0, 0.88, 0.54))

	result_formula.add_theme_font_override("font", GameData.font_mono)
	result_formula.add_theme_font_size_override("font_size", 18 if is_touch else 16)
	result_formula.add_theme_color_override("font_color", Color(0.55, 0.96, 1.0))

	hint_label.add_theme_font_override("font", GameData.font_body)
	hint_label.add_theme_font_size_override("font_size", 17 if is_touch else 15)
	hint_label.add_theme_color_override("font_color", Color(1.0, 0.95, 0.82))
	hint_label.add_theme_constant_override("outline_size", 3)
	hint_label.add_theme_color_override("font_outline_color", Color(0.10, 0.05, 0.02, 0.90))

	if is_touch:
		start_btn.custom_minimum_size = Vector2(260, 68)
		result_primary_btn.custom_minimum_size = Vector2(200, 64)
		result_secondary_btn.custom_minimum_size = Vector2(180, 64)


func _setup_audio() -> void:
	_sfx_stethoscope = load("res://assets/audio/stethoscope_click.wav")
	_sfx_crack = load("res://assets/audio/glass_crack.wav")
	_sfx_shatter = load("res://assets/audio/glass_shatter.wav")
	_sfx_click = load("res://assets/audio/ui_click.wav")
	_sfx_win = load("res://assets/audio/level_win.wav")

	var bgm: AudioStream = load("res://assets/audio/workshop_ambience.mp3")
	if bgm is AudioStreamMP3:
		(bgm as AudioStreamMP3).loop = true
	music_player.stream = bgm
	music_player.volume_db = -10.0

	pluck_player.stream = load("res://assets/audio/pluck_base.wav")
	pluck_player.volume_db = -4.0

	var hum_wav: AudioStream = load("res://assets/audio/resonant_hum.wav")
	if hum_wav is AudioStreamWAV:
		var w: AudioStreamWAV = hum_wav.duplicate()
		w.loop_mode = AudioStreamWAV.LOOP_FORWARD
		w.loop_begin = 0
		w.loop_end = int(w.data.size() / 2)
		hum_player.stream = w
	hum_player.volume_db = -60.0

	var buzz_wav: AudioStream = load("res://assets/audio/buzz_flat.wav")
	if buzz_wav is AudioStreamWAV:
		var bw: AudioStreamWAV = buzz_wav.duplicate()
		bw.loop_mode = AudioStreamWAV.LOOP_FORWARD
		bw.loop_begin = 0
		bw.loop_end = int(bw.data.size() / 2)
		buzz_player.stream = bw
	buzz_player.volume_db = -60.0

	_apply_mute_state()


func _connect_signals() -> void:
	hud.length_changed.connect(_on_length_changed)
	hud.tension_changed.connect(_on_tension_changed)
	hud.freq_changed.connect(_on_freq_changed)
	hud.pluck_pressed.connect(_on_pluck_pressed)
	hud.stethoscope_toggled.connect(_on_stethoscope_toggled)
	hud.mute_toggled.connect(_on_mute_toggled)
	hud.restart_pressed.connect(_on_restart_pressed)

	instrument.length_dragged.connect(_on_length_changed)
	instrument.string_plucked_direct.connect(_on_pluck_pressed)

	glass_lock.crack_stage_reached.connect(_on_glass_crack)

	start_btn.pressed.connect(func() -> void:
		_play_sfx(_sfx_click, -6.0)
		_start_level(current_level_idx)
	)
	result_primary_btn.pressed.connect(_on_result_primary)
	result_secondary_btn.pressed.connect(_on_result_secondary)


func _rebuild_level_pills() -> void:
	for child in level_pills.get_children():
		child.queue_free()
	for i in range(GameData.levels.size()):
		var btn := Button.new()
		var done: bool = GameData.completed_levels.has(i)
		btn.text = "Lock %d%s" % [i + 1, " ★" if done else ""]
		btn.focus_mode = Control.FOCUS_NONE
		btn.custom_minimum_size = Vector2(96, 40)
		var idx: int = i
		if i == current_level_idx:
			btn.modulate = Color(1.2, 1.08, 0.72, 1.0)
		btn.pressed.connect(func() -> void:
			_play_sfx(_sfx_click, -6.0)
			current_level_idx = idx
			_load_level_data(idx)
			_rebuild_level_pills()
		)
		level_pills.add_child(btn)


func _show_title_overlay() -> void:
	state = GameState.TITLE
	is_driving = false
	_stop_continuous_audio()
	overlay_layer.visible = true
	title_panel.visible = true
	result_panel.visible = false
	hud.visible = false
	_rebuild_level_pills()


func _load_level_data(idx: int) -> void:
	current_level_idx = clampi(idx, 0, GameData.levels.size() - 1)
	current_level = GameData.get_level(current_level_idx)
	string_length = float(current_level["start_length"])
	tension = float(current_level["start_tension"])
	driving_freq = float(current_level["start_freq"])
	cool_time_total = float(current_level["cool_time"])
	cool_time_left = cool_time_total
	fracture_progress = 0.0
	is_driving = false
	glass_lock.reset_lock()
	hud.setup_level(current_level)
	hint_label.text = str(current_level["hint"])
	hud.sync_controls(string_length, tension, driving_freq, is_driving, stethoscope_on, GameData.muted)


func _start_level(idx: int) -> void:
	Engine.time_scale = 1.0
	_load_level_data(idx)
	state = GameState.PLAYING
	overlay_layer.visible = false
	title_panel.visible = false
	result_panel.visible = false
	hud.visible = true
	_sync_all()


func _input(event: InputEvent) -> void:
	# Unlock WebAudio / iOS audio on first player gesture
	if not _audio_unlocked and (
		event is InputEventKey
		or event is InputEventMouseButton
		or event is InputEventScreenTouch
	):
		_audio_unlocked = true
		if not GameData.muted and not music_player.playing:
			music_player.play()

	if state != GameState.PLAYING:
		return

	if event.is_action_pressed("pluck"):
		_on_pluck_pressed()
		get_viewport().set_input_as_handled()
	elif event.is_action_pressed("toggle_stethoscope"):
		_on_stethoscope_toggled(not stethoscope_on)
		get_viewport().set_input_as_handled()
	elif event.is_action_pressed("reset_level"):
		_on_restart_pressed()
		get_viewport().set_input_as_handled()


func _process(delta: float) -> void:
	if state == GameState.PLAYING:
		_handle_keyboard_tuning(delta)

	_last_res_info = GameData.evaluate_resonance(driving_freq, string_length, tension)
	var r: float = float(_last_res_info["resonance"])
	var dom_n: int = int(_last_res_info["dominant_n"])
	var target_n: int = int(current_level.get("target_n", 1))
	var target_freq: float = float(current_level.get("target_freq", 157.0))
	var freq_tol: float = float(current_level.get("freq_tolerance", 10.0))

	var lock_aligned: bool = (
		is_driving
		and r >= 0.80
		and dom_n == target_n
		and absf(driving_freq - target_freq) <= freq_tol
	)

	if state == GameState.PLAYING:
		cool_time_left = maxf(0.0, cool_time_left - delta)
		if lock_aligned:
			var charge_rate: float = 0.62 if stethoscope_on else 0.56
			fracture_progress = minf(1.0, fracture_progress + delta * charge_rate)
			if fracture_progress >= 1.0:
				_trigger_lock_shatter()
		else:
			fracture_progress = maxf(0.0, fracture_progress - delta * 0.28)

		if cool_time_left <= 0.0 and state == GameState.PLAYING:
			_trigger_lock_hardened()

	var cool_ratio: float = clampf(cool_time_left / maxf(cool_time_total, 1.0), 0.0, 1.0)
	instrument.set_state(
		string_length,
		tension,
		driving_freq,
		r,
		dom_n,
		is_driving,
		stethoscope_on,
		target_n,
		lock_aligned
	)
	glass_lock.update_lock(fracture_progress, cool_ratio, stethoscope_on, delta)

	if state == GameState.PLAYING:
		hud.update_live_readout(
			_last_res_info,
			driving_freq,
			is_driving,
			lock_aligned,
			cool_time_left,
			cool_time_total,
			target_n
		)
		_update_continuous_audio(r, lock_aligned, delta)
	else:
		_stop_continuous_audio()


func _handle_keyboard_tuning(delta: float) -> void:
	var changed: bool = false
	if Input.is_key_pressed(KEY_A) or Input.is_key_pressed(KEY_LEFT):
		string_length = clampf(string_length - 0.22 * delta, GameData.MIN_LENGTH, GameData.MAX_LENGTH)
		changed = true
	if Input.is_key_pressed(KEY_D) or Input.is_key_pressed(KEY_RIGHT):
		string_length = clampf(string_length + 0.22 * delta, GameData.MIN_LENGTH, GameData.MAX_LENGTH)
		changed = true
	if Input.is_key_pressed(KEY_W) or Input.is_key_pressed(KEY_UP):
		tension = clampf(tension + 48.0 * delta, GameData.MIN_TENSION, GameData.MAX_TENSION)
		changed = true
	if Input.is_key_pressed(KEY_S) or Input.is_key_pressed(KEY_DOWN):
		tension = clampf(tension - 48.0 * delta, GameData.MIN_TENSION, GameData.MAX_TENSION)
		changed = true
	if Input.is_key_pressed(KEY_Q):
		driving_freq = clampf(driving_freq - 110.0 * delta, GameData.MIN_FREQ, GameData.MAX_FREQ)
		changed = true
	if Input.is_key_pressed(KEY_E):
		driving_freq = clampf(driving_freq + 110.0 * delta, GameData.MIN_FREQ, GameData.MAX_FREQ)
		changed = true
	if changed:
		_sync_all()


func _update_continuous_audio(resonance: float, lock_aligned: bool, delta: float) -> void:
	if GameData.muted or not is_driving:
		_stop_continuous_audio()
		return

	if not hum_player.playing:
		hum_player.play()
	if not buzz_player.playing:
		buzz_player.play()

	var pitch: float = clampf(driving_freq / GameData.BASE_AUDIO_FREQ, 0.35, 3.0)
	hum_player.pitch_scale = pitch
	buzz_player.pitch_scale = clampf(0.75 + 0.35 * pitch, 0.6, 1.8)

	var steth_boost: float = 4.0 if stethoscope_on else 0.0
	var target_hum_db: float = lerpf(-38.0, -5.0 + steth_boost, pow(resonance, 1.3))
	if lock_aligned:
		target_hum_db += 2.5
	var target_buzz_db: float = lerpf(-13.0 + steth_boost * 0.5, -48.0, clampf(resonance * 1.4, 0.0, 1.0))

	hum_player.volume_db = lerpf(hum_player.volume_db, target_hum_db, minf(1.0, delta * 12.0))
	buzz_player.volume_db = lerpf(buzz_player.volume_db, target_buzz_db, minf(1.0, delta * 12.0))


func _stop_continuous_audio() -> void:
	if hum_player != null and hum_player.playing:
		hum_player.stop()
	if buzz_player != null and buzz_player.playing:
		buzz_player.stop()


func _play_sfx(stream: AudioStream, vol_db: float = -4.0, pitch: float = 1.0) -> void:
	if GameData.muted or stream == null or sfx_player == null:
		return
	sfx_player.stream = stream
	sfx_player.volume_db = vol_db
	sfx_player.pitch_scale = pitch
	sfx_player.play()


func _apply_mute_state() -> void:
	if music_player != null:
		if GameData.muted:
			music_player.stop()
		elif not music_player.playing:
			music_player.play()
	if GameData.muted:
		_stop_continuous_audio()


func _sync_all() -> void:
	hud.sync_controls(string_length, tension, driving_freq, is_driving, stethoscope_on, GameData.muted)


func _on_length_changed(val: float) -> void:
	string_length = clampf(val, GameData.MIN_LENGTH, GameData.MAX_LENGTH)
	_sync_all()


func _on_tension_changed(val: float) -> void:
	tension = clampf(val, GameData.MIN_TENSION, GameData.MAX_TENSION)
	_sync_all()


func _on_freq_changed(val: float) -> void:
	driving_freq = clampf(val, GameData.MIN_FREQ, GameData.MAX_FREQ)
	_sync_all()


func _on_pluck_pressed() -> void:
	if state != GameState.PLAYING:
		return
	is_driving = not is_driving
	instrument.trigger_pluck_impulse()
	if is_driving and not GameData.muted:
		pluck_player.pitch_scale = clampf(driving_freq / GameData.BASE_AUDIO_FREQ, 0.35, 3.0)
		pluck_player.play()
	_sync_all()


func _on_stethoscope_toggled(active: bool) -> void:
	stethoscope_on = active
	_play_sfx(_sfx_stethoscope, -5.0, 1.08 if active else 0.92)
	_sync_all()


func _on_mute_toggled() -> void:
	GameData.muted = not GameData.muted
	GameData.save_progress()
	_apply_mute_state()
	_sync_all()


func _on_restart_pressed() -> void:
	_play_sfx(_sfx_click, -6.0)
	_start_level(current_level_idx)


func _on_glass_crack(stage: int) -> void:
	_play_sfx(_sfx_crack, -2.0, 1.0 + 0.14 * float(stage))


func _trigger_lock_shatter() -> void:
	if state != GameState.PLAYING:
		return
	state = GameState.SHATTERING
	is_driving = false
	_stop_continuous_audio()
	glass_lock.trigger_shatter()
	_play_sfx(_sfx_shatter, 0.0, 0.88)
	GameData.mark_level_complete(current_level_idx)

	# Dramatic slow-motion crystal shard burst (ignore_time_scale = true)
	Engine.time_scale = 0.25
	await get_tree().create_timer(0.70, true, false, true).timeout
	if not is_inside_tree():
		return
	Engine.time_scale = 1.0
	await get_tree().create_timer(0.55).timeout
	if not is_inside_tree():
		return

	_play_sfx(_sfx_win, -3.0)
	_show_level_complete_overlay()


func _trigger_lock_hardened() -> void:
	state = GameState.HARDENED
	is_driving = false
	_stop_continuous_audio()
	glass_lock.mark_hardened()
	_play_sfx(_sfx_crack, -4.0, 0.65)

	overlay_layer.visible = true
	title_panel.visible = false
	result_panel.visible = true
	result_heading.text = "Glass Lock Hardened"
	result_body.text = "The crystal cooled before resonance could fracture it.\nReheat the glass and align the standing-wave loops in time!"
	var tn: int = int(current_level["target_n"])
	var tf: int = int(round(float(current_level["target_freq"])))
	result_formula.text = "Target: n = %d  ·  f%d = %d Hz" % [tn, tn, tf]
	result_primary_btn.text = "REHEAT & RETRY"
	result_secondary_btn.text = "WORKSHOP MENU"


func _show_level_complete_overlay() -> void:
	overlay_layer.visible = true
	title_panel.visible = false
	result_panel.visible = true

	var tn: int = int(current_level["target_n"])
	var v: float = GameData.compute_wave_speed(tension)
	var fn_actual: float = GameData.compute_harmonic_freq(tn, string_length, tension)
	result_formula.text = "f%d = (%d × %d m/s) / (2 × %.2f m) = %d Hz" % [
		tn, tn, int(round(v)), string_length, int(round(fn_actual))
	]

	if current_level_idx + 1 >= GameData.levels.size():
		state = GameState.VICTORY
		result_heading.text = "Workshop Mastered!"
		result_body.text = "Every resonant crystal lock has shattered in pure harmonic symmetry.\nYou have mastered standing waves, nodes, and acoustic superposition!"
		result_primary_btn.text = "PLAY AGAIN"
		result_secondary_btn.text = "WORKSHOP MENU"
	else:
		state = GameState.LEVEL_COMPLETE
		result_heading.text = "Crystal Lock Shattered!"
		if tn == 1:
			result_body.text = "Constructive interference aligned the fundamental standing-wave loop with %.1fs to spare." % cool_time_left
		else:
			result_body.text = "Constructive interference aligned all %d harmonic loops with %.1fs to spare." % [tn, cool_time_left]
		result_primary_btn.text = "NEXT LOCK"
		result_secondary_btn.text = "REPLAY LOCK"


func _on_result_primary() -> void:
	_play_sfx(_sfx_click, -6.0)
	if state == GameState.LEVEL_COMPLETE:
		_start_level(current_level_idx + 1)
	elif state == GameState.VICTORY:
		_start_level(0)
	else:
		_start_level(current_level_idx)


func _on_result_secondary() -> void:
	_play_sfx(_sfx_click, -6.0)
	if state == GameState.LEVEL_COMPLETE:
		_start_level(current_level_idx)
	else:
		_show_title_overlay()
