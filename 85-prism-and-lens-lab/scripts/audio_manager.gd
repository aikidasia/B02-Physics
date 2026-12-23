extends Node

var _music_player: AudioStreamPlayer
var _sfx_players: Array[AudioStreamPlayer] = []
var _sfx_streams: Dictionary = {}
var _sfx_cursor: int = 0
var _music_started: bool = false
var is_muted: bool = false

const MUSIC_PATH := "res://assets/audio/lab_music.mp3"
const SFX_PATHS := {
	"place": "res://assets/audio/sfx_place.wav",
	"pickup": "res://assets/audio/sfx_pickup.wav",
	"rotate": "res://assets/audio/sfx_rotate.wav",
	"remove": "res://assets/audio/sfx_remove.wav",
	"click": "res://assets/audio/sfx_click.wav",
	"align": "res://assets/audio/sfx_align.wav",
	"victory": "res://assets/audio/sfx_victory.wav",
}

func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	_music_player = AudioStreamPlayer.new()
	_music_player.name = "MusicPlayer"
	_music_player.autoplay = false
	_music_player.volume_db = -11.0
	add_child(_music_player)

	if ResourceLoader.exists(MUSIC_PATH):
		var stream: AudioStream = load(MUSIC_PATH)
		if stream is AudioStreamMP3:
			(stream as AudioStreamMP3).loop = true
		_music_player.stream = stream

	for key in SFX_PATHS:
		var path: String = SFX_PATHS[key]
		if ResourceLoader.exists(path):
			_sfx_streams[key] = load(path)

	for i in range(6):
		var p := AudioStreamPlayer.new()
		p.name = "SfxPlayer_%d" % i
		p.volume_db = -4.0
		add_child(p)
		_sfx_players.append(p)

	_deferred_start_music()

func _deferred_start_music() -> void:
	await get_tree().process_frame
	if not is_inside_tree():
		return
	await get_tree().process_frame
	if not is_inside_tree():
		return
	if not is_muted and _music_player.stream != null and not _music_player.playing:
		_music_player.play()
		_music_started = true

func _input(event: InputEvent) -> void:
	# Unlock browser WebAudio on first user gesture
	if is_muted or _music_player.stream == null:
		return
	if event is InputEventMouseButton or event is InputEventScreenTouch or event is InputEventKey:
		if not _music_player.playing:
			_music_player.play()
			_music_started = true

func play_sfx(sfx_name: String, pitch_variance: float = 0.04) -> void:
	if is_muted or not _sfx_streams.has(sfx_name):
		return
	var p: AudioStreamPlayer = _sfx_players[_sfx_cursor]
	_sfx_cursor = (_sfx_cursor + 1) % _sfx_players.size()
	p.stream = _sfx_streams[sfx_name]
	p.pitch_scale = randf_range(1.0 - pitch_variance, 1.0 + pitch_variance)
	p.play()

func set_muted(muted_val: bool) -> void:
	is_muted = muted_val
	if is_muted:
		_music_player.stop()
	else:
		if _music_player.stream != null and not _music_player.playing:
			_music_player.play()
