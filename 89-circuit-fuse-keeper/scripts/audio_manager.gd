extends Node

## AudioManager autoload: handles chill lab BGM (unlocked on first input),
## gentle electrical hum, and crisp lab SFX.

var _bgm_player: AudioStreamPlayer
var _hum_player: AudioStreamPlayer
var _sfx_players: Array[AudioStreamPlayer] = []
var _sfx_streams: Dictionary = {}
var _muted: bool = false
var _bgm_started: bool = false

func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS

	_bgm_player = AudioStreamPlayer.new()
	_bgm_player.volume_db = -14.0
	_bgm_player.autoplay = false
	add_child(_bgm_player)

	_hum_player = AudioStreamPlayer.new()
	_hum_player.volume_db = -40.0
	_hum_player.autoplay = false
	add_child(_hum_player)

	for _i in range(8):
		var p := AudioStreamPlayer.new()
		p.volume_db = -6.0
		add_child(p)
		_sfx_players.append(p)

	if ResourceLoader.exists("res://assets/audio/bgm_lab.mp3"):
		var bgm: AudioStream = load("res://assets/audio/bgm_lab.mp3")
		if bgm is AudioStreamMP3:
			(bgm as AudioStreamMP3).loop = true
		_bgm_player.stream = bgm

	if ResourceLoader.exists("res://assets/audio/sfx_hum.wav"):
		var hum: AudioStream = load("res://assets/audio/sfx_hum.wav")
		if hum is AudioStreamWAV:
			(hum as AudioStreamWAV).loop_mode = AudioStreamWAV.LOOP_FORWARD
			(hum as AudioStreamWAV).loop_end = int(22050)
		_hum_player.stream = hum

	var sfx_map := {
		"snap": "res://assets/audio/sfx_snap.wav",
		"remove": "res://assets/audio/sfx_remove.wav",
		"switch": "res://assets/audio/sfx_switch.wav",
		"fuse_pop": "res://assets/audio/sfx_fuse_pop.wav",
		"smoke_hiss": "res://assets/audio/sfx_smoke_hiss.wav",
		"probe_beep": "res://assets/audio/sfx_probe_beep.wav",
		"level_clear": "res://assets/audio/sfx_level_clear.wav",
	}
	for key in sfx_map.keys():
		var path: String = sfx_map[key]
		if ResourceLoader.exists(path):
			_sfx_streams[key] = load(path)

	# Defer BGM startup by two process frames to avoid boot stutter
	_start_bgm_deferred()

func _start_bgm_deferred() -> void:
	await get_tree().process_frame
	if not is_inside_tree():
		return
	await get_tree().process_frame
	if not is_inside_tree():
		return
	_try_start_bgm()

func _input(event: InputEvent) -> void:
	if event is InputEventMouseButton or event is InputEventScreenTouch or event is InputEventKey:
		if event.is_pressed():
			_try_start_bgm()

func _try_start_bgm() -> void:
	if _muted:
		return
	if _bgm_player != null and _bgm_player.stream != null and not _bgm_player.playing:
		_bgm_player.play()
		_bgm_started = true

func play_sfx(sfx_name: String, pitch_scale: float = 1.0, vol_db: float = -5.0) -> void:
	if _muted:
		return
	var stream: AudioStream = _sfx_streams.get(sfx_name, null)
	if stream == null:
		return
	for p in _sfx_players:
		if not p.playing:
			p.stream = stream
			p.pitch_scale = pitch_scale
			p.volume_db = vol_db
			p.play()
			return
	_sfx_players[0].stream = stream
	_sfx_players[0].pitch_scale = pitch_scale
	_sfx_players[0].volume_db = vol_db
	_sfx_players[0].play()

func set_hum_intensity(norm: float) -> void:
	if _muted or _hum_player == null or _hum_player.stream == null:
		if _hum_player != null and _hum_player.playing:
			_hum_player.stop()
		return
	if norm <= 0.02:
		if _hum_player.playing:
			_hum_player.stop()
		return
	if not _hum_player.playing:
		_hum_player.play()
	_hum_player.volume_db = lerpf(-32.0, -16.0, clampf(norm, 0.0, 1.0))
	_hum_player.pitch_scale = lerpf(0.92, 1.25, clampf(norm, 0.0, 1.0))

func set_muted(val: bool) -> void:
	_muted = val
	if _muted:
		if _bgm_player != null:
			_bgm_player.stop()
		if _hum_player != null:
			_hum_player.stop()
	else:
		_try_start_bgm()

func is_muted() -> bool:
	return _muted
