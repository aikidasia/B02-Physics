extends Node

var is_muted: bool = false
var _bgm_player: AudioStreamPlayer
var _sfx_players: Array[AudioStreamPlayer] = []
var _sfx_streams: Dictionary = {}
var _bgm_started: bool = false

const SFX_FILES := {
	"charge_pos": "res://assets/audio/charge_pos.wav",
	"charge_neg": "res://assets/audio/charge_neg.wav",
	"charge_clear": "res://assets/audio/charge_clear.wav",
	"spark_launch": "res://assets/audio/spark_launch.wav",
	"wall_hit": "res://assets/audio/wall_hit.wav",
	"ground_drain": "res://assets/audio/ground_drain.wav",
	"goal_solve": "res://assets/audio/goal_solve.wav",
	"ui_click": "res://assets/audio/ui_click.wav",
}

func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	_bgm_player = AudioStreamPlayer.new()
	_bgm_player.volume_db = -12.0
	_bgm_player.autoplay = false
	if ResourceLoader.exists("res://assets/audio/bgm_synthwave.mp3"):
		var bgm: AudioStream = load("res://assets/audio/bgm_synthwave.mp3")
		if bgm is AudioStreamMP3:
			(bgm as AudioStreamMP3).loop = true
		_bgm_player.stream = bgm
	add_child(_bgm_player)

	for i in range(6):
		var p := AudioStreamPlayer.new()
		p.volume_db = -5.0
		p.autoplay = false
		add_child(p)
		_sfx_players.append(p)

	for key in SFX_FILES:
		var path: String = SFX_FILES[key]
		if ResourceLoader.exists(path):
			_sfx_streams[key] = load(path)

	_deferred_start_bgm()

func _deferred_start_bgm() -> void:
	await get_tree().process_frame
	if not is_inside_tree():
		return
	await get_tree().process_frame
	if not is_inside_tree():
		return
	_ensure_bgm_playing()

func _input(event: InputEvent) -> void:
	if event is InputEventMouseButton or event is InputEventScreenTouch or event is InputEventKey:
		if event.is_pressed():
			_ensure_bgm_playing()

func _ensure_bgm_playing() -> void:
	if is_muted or _bgm_player == null or _bgm_player.stream == null:
		return
	if not _bgm_player.playing:
		_bgm_player.play()
		_bgm_started = true

func toggle_mute() -> bool:
	is_muted = not is_muted
	if is_muted:
		if _bgm_player != null and _bgm_player.playing:
			_bgm_player.stop()
	else:
		_ensure_bgm_playing()
	return is_muted

func play_sfx(sfx_name: String, pitch_jitter: float = 0.04) -> void:
	if is_muted:
		return
	if not _sfx_streams.has(sfx_name):
		return
	var stream: AudioStream = _sfx_streams[sfx_name]
	if stream == null:
		return
	for p in _sfx_players:
		if not p.playing:
			p.stream = stream
			p.pitch_scale = randf_range(1.0 - pitch_jitter, 1.0 + pitch_jitter)
			p.play()
			return
	# Fallback reuse first player
	var first := _sfx_players[0]
	first.stream = stream
	first.pitch_scale = randf_range(1.0 - pitch_jitter, 1.0 + pitch_jitter)
	first.play()
