extends Node
## Manages atmospheric temple background music and sound effects with web audio gesture unlock.

var is_muted: bool = false

var _music_player: AudioStreamPlayer
var _sfx_players: Array[AudioStreamPlayer] = []
var _sfx_streams: Dictionary = {}
var _wisp_sfx_cooldown: float = 0.0
var _music_started: bool = false


func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	_music_player = AudioStreamPlayer.new()
	_music_player.autoplay = false
	_music_player.volume_db = -10.0
	if ResourceLoader.exists("res://assets/audio/temple_music.mp3"):
		var music_stream: AudioStream = load("res://assets/audio/temple_music.mp3")
		if music_stream is AudioStreamMP3:
			(music_stream as AudioStreamMP3).loop = true
		_music_player.stream = music_stream
	add_child(_music_player)

	for i in range(6):
		var p := AudioStreamPlayer.new()
		p.autoplay = false
		add_child(p)
		_sfx_players.append(p)

	var sfx_paths := {
		"rotate": "res://assets/audio/sfx_rotate.wav",
		"place": "res://assets/audio/sfx_place.wav",
		"beacon_ignite": "res://assets/audio/sfx_beacon_ignite.wav",
		"wisp_absorb": "res://assets/audio/sfx_wisp_absorb.wav",
		"chamber_clear": "res://assets/audio/sfx_chamber_clear.wav",
		"flame_fail": "res://assets/audio/sfx_flame_fail.wav",
		"ui_click": "res://assets/audio/sfx_ui_click.wav",
	}
	for key in sfx_paths.keys():
		var path: String = sfx_paths[key]
		if ResourceLoader.exists(path):
			_sfx_streams[key] = load(path)

	call_deferred("_deferred_start_music")


func _deferred_start_music() -> void:
	await get_tree().process_frame
	if not is_inside_tree():
		return
	await get_tree().process_frame
	if not is_inside_tree():
		return
	_try_play_music()


func _process(delta: float) -> void:
	if _wisp_sfx_cooldown > 0.0:
		_wisp_sfx_cooldown = maxf(0.0, _wisp_sfx_cooldown - delta)


func _input(event: InputEvent) -> void:
	if event is InputEventMouseButton or event is InputEventScreenTouch or event is InputEventKey:
		if event.is_pressed() and not is_muted and not _music_player.playing:
			_try_play_music()


func _try_play_music() -> void:
	if is_muted or _music_player.stream == null:
		return
	if not _music_player.playing:
		_music_player.play()
		_music_started = true


func set_muted(muted: bool) -> void:
	is_muted = muted
	if is_muted:
		_music_player.stop()
	else:
		_try_play_music()


func toggle_mute() -> bool:
	set_muted(not is_muted)
	return is_muted


func play_sfx(name: String, volume_db: float = -4.0, pitch_scale: float = 1.0) -> void:
	if is_muted:
		return
	if name == "wisp_absorb":
		if _wisp_sfx_cooldown > 0.0:
			return
		_wisp_sfx_cooldown = 0.65
	if not _sfx_streams.has(name):
		return
	var stream: AudioStream = _sfx_streams[name]
	for p in _sfx_players:
		if not p.playing:
			p.stream = stream
			p.volume_db = volume_db
			p.pitch_scale = pitch_scale
			p.play()
			return
	var fallback := _sfx_players[0]
	fallback.stream = stream
	fallback.volume_db = volume_db
	fallback.pitch_scale = pitch_scale
	fallback.play()
