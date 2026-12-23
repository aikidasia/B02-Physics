extends Node
## Manages cozy twilight background music and crisp circuit sound effects.

var _bgm_player: AudioStreamPlayer
var _sfx_players: Array[AudioStreamPlayer] = []
var _sfx_cache: Dictionary = {}
var _muted: bool = false
var _music_started: bool = false

const BGM_PATH := "res://assets/audio/cozy_twilight_theme.mp3"
const SFX_PATHS := {
	"wire_place": "res://assets/audio/wire_place.wav",
	"wire_snip": "res://assets/audio/wire_snip.wav",
	"bulb_lit": "res://assets/audio/bulb_lit.wav",
	"bulb_burnout": "res://assets/audio/bulb_burnout.wav",
	"breaker_trip": "res://assets/audio/breaker_trip.wav",
	"breaker_flip": "res://assets/audio/breaker_flip.wav",
	"parrot_squawk": "res://assets/audio/parrot_squawk.wav",
	"owl_hoot": "res://assets/audio/owl_hoot.wav",
	"district_complete": "res://assets/audio/district_complete.wav",
	"ui_click": "res://assets/audio/ui_click.wav",
}


func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	_bgm_player = AudioStreamPlayer.new()
	_bgm_player.volume_db = -10.0
	_bgm_player.autoplay = false
	add_child(_bgm_player)
	_bgm_player.finished.connect(_on_bgm_finished)

	for i in range(6):
		var sp := AudioStreamPlayer.new()
		sp.volume_db = -4.0
		add_child(sp)
		_sfx_players.append(sp)

	if ResourceLoader.exists(BGM_PATH):
		var stream: AudioStream = load(BGM_PATH)
		if stream is AudioStreamMP3:
			(stream as AudioStreamMP3).loop = true
		_bgm_player.stream = stream

	for key in SFX_PATHS.keys():
		var p: String = SFX_PATHS[key]
		if ResourceLoader.exists(p):
			_sfx_cache[key] = load(p)

	_deferred_start_bgm()


func _deferred_start_bgm() -> void:
	await get_tree().process_frame
	if not is_inside_tree():
		return
	await get_tree().process_frame
	if not is_inside_tree():
		return
	ensure_bgm_playing()


func _input(event: InputEvent) -> void:
	if event is InputEventMouseButton or event is InputEventScreenTouch or event is InputEventKey:
		if event.is_pressed():
			ensure_bgm_playing()


func ensure_bgm_playing() -> void:
	if _muted:
		return
	if _bgm_player != null and _bgm_player.stream != null and not _bgm_player.playing:
		_bgm_player.play()
		_music_started = true


func _on_bgm_finished() -> void:
	if not _muted and _bgm_player != null and _bgm_player.stream != null:
		_bgm_player.play()


func set_muted(value: bool) -> void:
	_muted = value
	if _bgm_player != null:
		_bgm_player.volume_db = -80.0 if _muted else -10.0
		if _muted and _bgm_player.playing:
			_bgm_player.stop()
		elif not _muted and _music_started:
			ensure_bgm_playing()


func is_muted() -> bool:
	return _muted


func play_sfx(sfx_name: String, pitch_jitter: float = 0.05) -> void:
	if _muted or not _sfx_cache.has(sfx_name):
		return
	var stream: AudioStream = _sfx_cache[sfx_name]
	for sp in _sfx_players:
		if not sp.playing:
			sp.stream = stream
			sp.pitch_scale = randf_range(1.0 - pitch_jitter, 1.0 + pitch_jitter)
			sp.volume_db = -4.0 if sfx_name != "ui_click" else -7.0
			sp.play()
			return
	var fallback := _sfx_players[0]
	fallback.stream = stream
	fallback.pitch_scale = 1.0
	fallback.play()
