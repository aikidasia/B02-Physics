extends Node

## Global game state, optical color-mixing math, cue library, audio manager, and persistence.

signal mute_changed(is_muted: bool)

const SAVE_KEY_PROGRESS := "stage_light_spectra_progress"
const SAVE_KEY_RECORDS := "stage_light_spectra_records"

# Barn door modes: which zone indices (0=Left, 1=Center, 2=Right) a spotlight reaches
const BARN_MODES := {
	"WIDE": [0, 1, 2],
	"LEFT": [0],
	"CENTER": [1],
	"RIGHT": [2],
	"L+C": [0, 1],
	"C+R": [1, 2],
}

const BARN_ORDER_2ZONE := ["WIDE", "LEFT", "RIGHT"]
const BARN_ORDER_3ZONE := ["WIDE", "LEFT", "CENTER", "RIGHT", "L+C", "C+R"]

# Filter multipliers: Cyan absorbs Red, Magenta absorbs Green, Yellow absorbs Blue
const FILTER_MULTIPLIERS := {
	"C": Vector3(0.0, 1.0, 1.0),
	"M": Vector3(1.0, 0.0, 1.0),
	"Y": Vector3(1.0, 1.0, 0.0),
}

const FILTER_DISPLAY_COLORS := {
	"C": Color(0.15, 0.92, 0.98, 1.0),
	"M": Color(0.98, 0.18, 0.85, 1.0),
	"Y": Color(0.98, 0.90, 0.15, 1.0),
}

const FILTER_NAMES := {
	"C": "Cyan (-R)",
	"M": "Magenta (-G)",
	"Y": "Yellow (-B)",
}

var mode: String = "show" # "show" or "rehearsal"
var selected_cue_index: int = 0
var highest_cue_unlocked: int = 0
var completed_cues: Array = []
var best_show_score: int = 0
var best_rehearsal_score: int = 0
var muted: bool = false

var _bgm_player: AudioStreamPlayer
var _sfx_players: Dictionary = {}
var _bgm_started: bool = false
var _unsub_auto_save: Callable

var cues: Array[Dictionary] = []


func _ready() -> void:
	_build_cue_library()
	_setup_audio()
	_load_saved_data()
	_start_auto_save()
	# Defer BGM startup two frames to avoid boot hitches
	_deferred_start_bgm()


func _exit_tree() -> void:
	if _unsub_auto_save.is_valid():
		_unsub_auto_save.call()


func _input(event: InputEvent) -> void:
	# Unlock browser audio on first user gesture
	if not muted and is_instance_valid(_bgm_player) and not _bgm_player.playing:
		if event is InputEventMouseButton or event is InputEventScreenTouch or event is InputEventKey:
			if event.is_pressed():
				_bgm_player.play()
				_bgm_started = true


func _deferred_start_bgm() -> void:
	await get_tree().process_frame
	if not is_inside_tree():
		return
	await get_tree().process_frame
	if not is_inside_tree():
		return
	if not muted and is_instance_valid(_bgm_player) and not _bgm_player.playing:
		_bgm_player.play()
		_bgm_started = true


func _setup_audio() -> void:
	_bgm_player = AudioStreamPlayer.new()
	_bgm_player.name = "BGMPlayer"
	_bgm_player.autoplay = false
	_bgm_player.volume_db = -10.0
	var bgm_stream: AudioStream = load("res://assets/audio/theater_bgm.mp3")
	if bgm_stream is AudioStreamMP3:
		(bgm_stream as AudioStreamMP3).loop = true
	_bgm_player.stream = bgm_stream
	add_child(_bgm_player)

	var sfx_map := {
		"fader": "res://assets/audio/sfx_fader.wav",
		"filter_snap": "res://assets/audio/sfx_filter_snap.wav",
		"barn_door": "res://assets/audio/sfx_barn_door.wav",
		"cue_success": "res://assets/audio/sfx_cue_success.wav",
		"malfunction": "res://assets/audio/sfx_malfunction.wav",
		"button": "res://assets/audio/sfx_button.wav",
		"curtain_open": "res://assets/audio/sfx_curtain_open.wav",
	}
	for key in sfx_map.keys():
		var p := AudioStreamPlayer.new()
		p.name = "SFX_" + str(key)
		p.autoplay = false
		p.stream = load(sfx_map[key])
		p.volume_db = -4.0 if key != "fader" else -11.0
		add_child(p)
		_sfx_players[key] = p


func play_sfx(sfx_name: String) -> void:
	if muted:
		return
	if _sfx_players.has(sfx_name):
		var p: AudioStreamPlayer = _sfx_players[sfx_name]
		if is_instance_valid(p) and p.is_inside_tree():
			p.stop()
			p.play()


func set_muted(value: bool) -> void:
	muted = value
	if is_instance_valid(_bgm_player):
		if muted:
			_bgm_player.stop()
		elif not _bgm_player.playing:
			_bgm_player.play()
	mute_changed.emit(muted)
	save_progress()


func toggle_mute() -> void:
	set_muted(not muted)


# --- Optical Color Physics ---

func apply_filters(light_rgb: Vector3, filters: Array) -> Vector3:
	var out := light_rgb
	for f in filters:
		var code := str(f)
		if FILTER_MULTIPLIERS.has(code):
			var mult: Vector3 = FILTER_MULTIPLIERS[code]
			out = Vector3(out.x * mult.x, out.y * mult.y, out.z * mult.z)
	return out


func combine_additive(beams: Array) -> Vector3:
	var total := Vector3.ZERO
	for b in beams:
		if b is Vector3:
			total += b
	return Vector3(clampf(total.x, 0.0, 1.0), clampf(total.y, 0.0, 1.0), clampf(total.z, 0.0, 1.0))


func quantize_rgb(c: Vector3) -> Vector3i:
	return Vector3i(
		1 if c.x >= 0.65 else 0,
		1 if c.y >= 0.65 else 0,
		1 if c.z >= 0.65 else 0
	)


func rgb_matches(actual: Vector3, target: Vector3i) -> bool:
	return quantize_rgb(actual) == target


func rgb_to_color(rgb: Vector3i) -> Color:
	# Vibrant stage colors for swatches & scrims
	if rgb == Vector3i(0, 0, 0):
		return Color(0.08, 0.08, 0.11, 1.0)
	return Color(
		0.96 if rgb.x > 0 else 0.06,
		0.96 if rgb.y > 0 else 0.06,
		0.98 if rgb.z > 0 else 0.08,
		1.0
	)


func color_name(rgb: Vector3i) -> String:
	if rgb == Vector3i(0, 0, 0):
		return "DARKNESS"
	if rgb == Vector3i(1, 0, 0):
		return "RED"
	if rgb == Vector3i(0, 1, 0):
		return "GREEN"
	if rgb == Vector3i(0, 0, 1):
		return "BLUE"
	if rgb == Vector3i(1, 1, 0):
		return "YELLOW"
	if rgb == Vector3i(0, 1, 1):
		return "CYAN"
	if rgb == Vector3i(1, 0, 1):
		return "MAGENTA"
	if rgb == Vector3i(1, 1, 1):
		return "WHITE"
	return "MIXED"


func barn_reaches_zone(barn_mode: String, zone_idx: int, zone_count: int) -> bool:
	if zone_count <= 1:
		return true
	if zone_count == 2:
		# 2 zones use indices 0 (Left) and 1 (Right)
		if barn_mode == "WIDE":
			return true
		if barn_mode == "LEFT":
			return zone_idx == 0
		if barn_mode == "RIGHT":
			return zone_idx == 1
		return false
	# 3 zones: 0=Left, 1=Center, 2=Right
	if BARN_MODES.has(barn_mode):
		var list: Array = BARN_MODES[barn_mode]
		return list.has(zone_idx)
	return true


# --- Cue Library (12 Progressive Cues across 3 Acts) ---

func _make_lamp(label: String, base_rgb: Vector3, initial_dimmer: float = 0.0, locked: bool = false, allow_filters: bool = false, allow_barn: bool = false, initial_barn: String = "WIDE") -> Dictionary:
	return {
		"label": label,
		"base_rgb": base_rgb,
		"initial_dimmer": initial_dimmer,
		"locked": locked,
		"allow_filters": allow_filters,
		"allow_barn": allow_barn,
		"initial_barn": initial_barn,
	}


func _build_cue_library() -> void:
	cues = [
		# --- ACT I: ADDITIVE RGB LIGHT MIXING ---
		{
			"id": 1,
			"act": "ACT I • ADDITIVE RGB",
			"title": "Golden Overture",
			"hint": "Slide Red and Green dimmer faders to 100%. Overlapping R + G light adds up to YELLOW!",
			"zones": [Vector3i(1, 1, 0)],
			"zone_names": ["CENTER SCRIM"],
			"lamps": [
				_make_lamp("RED", Vector3(1, 0, 0), 0.0, false, false, false),
				_make_lamp("GREEN", Vector3(0, 1, 0), 0.0, false, false, false),
				_make_lamp("BLUE", Vector3(0, 0, 1), 0.0, false, false, false),
			],
		},
		{
			"id": 2,
			"act": "ACT I • ADDITIVE RGB",
			"title": "Moonlit Lagoon",
			"hint": "Combine Green + Blue spotlights to wash the backdrop in cool CYAN.",
			"zones": [Vector3i(0, 1, 1)],
			"zone_names": ["CENTER SCRIM"],
			"lamps": [
				_make_lamp("RED", Vector3(1, 0, 0), 0.0, false, false, false),
				_make_lamp("GREEN", Vector3(0, 1, 0), 0.0, false, false, false),
				_make_lamp("BLUE", Vector3(0, 0, 1), 0.0, false, false, false),
			],
		},
		{
			"id": 3,
			"act": "ACT I • ADDITIVE RGB",
			"title": "Velvet Spotlight",
			"hint": "Blend Red + Blue spotlights to cast a dramatic theatrical MAGENTA.",
			"zones": [Vector3i(1, 0, 1)],
			"zone_names": ["CENTER SCRIM"],
			"lamps": [
				_make_lamp("RED", Vector3(1, 0, 0), 0.0, false, false, false),
				_make_lamp("GREEN", Vector3(0, 1, 0), 0.0, false, false, false),
				_make_lamp("BLUE", Vector3(0, 0, 1), 0.0, false, false, false),
			],
		},
		{
			"id": 4,
			"act": "ACT I • ADDITIVE RGB",
			"title": "Grand Finale White",
			"hint": "Raise all three RGB spotlights together! Red + Green + Blue light combines into pure WHITE.",
			"zones": [Vector3i(1, 1, 1)],
			"zone_names": ["CENTER SCRIM"],
			"lamps": [
				_make_lamp("RED", Vector3(1, 0, 0), 0.0, false, false, false),
				_make_lamp("GREEN", Vector3(0, 1, 0), 0.0, false, false, false),
				_make_lamp("BLUE", Vector3(0, 0, 1), 0.0, false, false, false),
			],
		},

		# --- ACT II: SUBTRACTIVE CMY GLASS FILTERS ---
		{
			"id": 5,
			"act": "ACT II • CMY FILTERS",
			"title": "Amber Gel Test",
			"hint": "Lamp 2 is a full-spectrum WHITE beam. Snap a Yellow (Y) filter to absorb Blue and leave YELLOW!",
			"zones": [Vector3i(1, 1, 0)],
			"zone_names": ["CENTER SCRIM"],
			"lamps": [
				_make_lamp("RED", Vector3(1, 0, 0), 0.0, true, false, false),
				_make_lamp("WHITE", Vector3(1, 1, 1), 1.0, false, true, false),
				_make_lamp("BLUE", Vector3(0, 0, 1), 0.0, true, false, false),
			],
		},
		{
			"id": 6,
			"act": "ACT II • CMY FILTERS",
			"title": "Emerald Curtain",
			"hint": "Stack TWO filters on the White lamp: Cyan absorbs Red, Yellow absorbs Blue—only GREEN passes!",
			"zones": [Vector3i(0, 1, 0)],
			"zone_names": ["CENTER SCRIM"],
			"lamps": [
				_make_lamp("RED", Vector3(1, 0, 0), 0.0, true, false, false),
				_make_lamp("WHITE", Vector3(1, 1, 1), 1.0, false, true, false),
				_make_lamp("BLUE", Vector3(0, 0, 1), 0.0, true, false, false),
			],
		},
		{
			"id": 7,
			"act": "ACT II • CMY FILTERS",
			"title": "Total Blackout!",
			"hint": "The Green spotlight is JAMMED ON! Slide a Magenta (M) filter across it to absorb Green into DARKNESS.",
			"zones": [Vector3i(0, 0, 0)],
			"zone_names": ["CENTER SCRIM"],
			"lamps": [
				_make_lamp("RED", Vector3(1, 0, 0), 0.0, true, false, false),
				_make_lamp("GREEN [JAM]", Vector3(0, 1, 0), 1.0, true, true, false),
				_make_lamp("BLUE", Vector3(0, 0, 1), 0.0, true, false, false),
			],
		},
		{
			"id": 8,
			"act": "ACT II • CMY FILTERS",
			"title": "Crimson Absorption",
			"hint": "Blue is jammed ON—block it with a Yellow filter! Then filter the White lamp with M + Y to leave RED.",
			"zones": [Vector3i(1, 0, 0)],
			"zone_names": ["CENTER SCRIM"],
			"lamps": [
				_make_lamp("WHITE", Vector3(1, 1, 1), 1.0, false, true, false),
				_make_lamp("GREEN", Vector3(0, 1, 0), 0.0, false, true, false),
				_make_lamp("BLUE [JAM]", Vector3(0, 0, 1), 1.0, true, true, false),
			],
		},

		# --- ACT III: MOTORIZED BARN DOORS & MULTI-ZONE CUES ---
		{
			"id": 9,
			"act": "ACT III • BARN DOORS",
			"title": "Split Horizon",
			"hint": "Use Motorized Barn Doors to slice Red to LEFT and Blue to RIGHT without color bleed!",
			"zones": [Vector3i(1, 0, 0), Vector3i(0, 0, 1)],
			"zone_names": ["LEFT SCRIM", "RIGHT SCRIM"],
			"lamps": [
				_make_lamp("RED", Vector3(1, 0, 0), 1.0, false, false, true, "WIDE"),
				_make_lamp("GREEN", Vector3(0, 1, 0), 0.0, false, false, true, "WIDE"),
				_make_lamp("BLUE", Vector3(0, 0, 1), 1.0, false, false, true, "WIDE"),
			],
		},
		{
			"id": 10,
			"act": "ACT III • BARN DOORS",
			"title": "Sunset & Sea",
			"hint": "Keep Green WIDE across both zones, slice Red to LEFT (Yellow), and slice Blue to RIGHT (Cyan)!",
			"zones": [Vector3i(1, 1, 0), Vector3i(0, 1, 1)],
			"zone_names": ["LEFT SCRIM", "RIGHT SCRIM"],
			"lamps": [
				_make_lamp("RED", Vector3(1, 0, 0), 0.0, false, false, true, "WIDE"),
				_make_lamp("GREEN", Vector3(0, 1, 0), 0.0, false, false, true, "WIDE"),
				_make_lamp("BLUE", Vector3(0, 0, 1), 0.0, false, false, true, "WIDE"),
			],
		},
		{
			"id": 11,
			"act": "ACT III • BARN DOORS",
			"title": "Three-Act Triptych",
			"hint": "Slice Red to L+C, and slice both Green and Blue to C+R so Center mixes all three into WHITE!",
			"zones": [Vector3i(1, 0, 0), Vector3i(1, 1, 1), Vector3i(0, 1, 1)],
			"zone_names": ["LEFT", "CENTER", "RIGHT"],
			"lamps": [
				_make_lamp("RED", Vector3(1, 0, 0), 0.0, false, false, true, "WIDE"),
				_make_lamp("GREEN", Vector3(0, 1, 0), 0.0, false, false, true, "WIDE"),
				_make_lamp("BLUE", Vector3(0, 0, 1), 0.0, false, false, true, "WIDE"),
			],
		},
		{
			"id": 12,
			"act": "ACT III • GRAND FINALE",
			"title": "Phantom Opera Finale",
			"hint": "Master cue! Filter White with M on LEFT, slice Green to CENTER, and block the jammed Blue with Y!",
			"zones": [Vector3i(1, 0, 1), Vector3i(0, 1, 0), Vector3i(0, 0, 0)],
			"zone_names": ["LEFT", "CENTER", "RIGHT"],
			"lamps": [
				_make_lamp("WHITE", Vector3(1, 1, 1), 1.0, false, true, true, "WIDE"),
				_make_lamp("GREEN", Vector3(0, 1, 0), 0.0, false, true, true, "WIDE"),
				_make_lamp("BLUE [JAM]", Vector3(0, 0, 1), 1.0, true, true, true, "WIDE"),
			],
		},
	]


func generate_rehearsal_cue(round_num: int) -> Dictionary:
	# Fast-paced curated Flash Rehearsal challenges scaling with round_num
	var pool: Array[Dictionary] = [
		{
			"id": 100 + round_num,
			"act": "FLASH REHEARSAL",
			"title": "Flash Cue #" + str(round_num) + ": Additive Mix",
			"hint": "Rapid additive RGB cue! Match the backdrop color before the clock runs out.",
			"zones": [Vector3i(1, 1, 0)],
			"zone_names": ["STAGE SCRIM"],
			"lamps": [
				_make_lamp("RED", Vector3(1, 0, 0), 0.0, false, false, false),
				_make_lamp("GREEN", Vector3(0, 1, 0), 0.0, false, false, false),
				_make_lamp("BLUE", Vector3(0, 0, 1), 0.0, false, false, false),
			],
		},
		{
			"id": 100 + round_num,
			"act": "FLASH REHEARSAL",
			"title": "Flash Cue #" + str(round_num) + ": Cool Cyan",
			"hint": "Mix Green + Blue light quickly!",
			"zones": [Vector3i(0, 1, 1)],
			"zone_names": ["STAGE SCRIM"],
			"lamps": [
				_make_lamp("RED", Vector3(1, 0, 0), 0.0, false, false, false),
				_make_lamp("GREEN", Vector3(0, 1, 0), 0.0, false, false, false),
				_make_lamp("BLUE", Vector3(0, 0, 1), 0.0, false, false, false),
			],
		},
		{
			"id": 100 + round_num,
			"act": "FLASH REHEARSAL",
			"title": "Flash Cue #" + str(round_num) + ": Magenta Gel",
			"hint": "Filter the White lamp with Magenta (M) to subtract Green!",
			"zones": [Vector3i(1, 0, 1)],
			"zone_names": ["STAGE SCRIM"],
			"lamps": [
				_make_lamp("RED", Vector3(1, 0, 0), 0.0, true, false, false),
				_make_lamp("WHITE", Vector3(1, 1, 1), 1.0, false, true, false),
				_make_lamp("BLUE", Vector3(0, 0, 1), 0.0, true, false, false),
			],
		},
		{
			"id": 100 + round_num,
			"act": "FLASH REHEARSAL",
			"title": "Flash Cue #" + str(round_num) + ": Jammed Red!",
			"hint": "Red lamp is jammed ON! Block it with a Cyan (C) filter for total DARKNESS.",
			"zones": [Vector3i(0, 0, 0)],
			"zone_names": ["STAGE SCRIM"],
			"lamps": [
				_make_lamp("RED [JAM]", Vector3(1, 0, 0), 1.0, true, true, false),
				_make_lamp("GREEN", Vector3(0, 1, 0), 0.0, false, true, false),
				_make_lamp("BLUE", Vector3(0, 0, 1), 0.0, false, true, false),
			],
		},
		{
			"id": 100 + round_num,
			"act": "FLASH REHEARSAL",
			"title": "Flash Cue #" + str(round_num) + ": Split Stage",
			"hint": "Barn doors! Put MAGENTA on Left and GREEN on Right.",
			"zones": [Vector3i(1, 0, 1), Vector3i(0, 1, 0)],
			"zone_names": ["LEFT SCRIM", "RIGHT SCRIM"],
			"lamps": [
				_make_lamp("RED", Vector3(1, 0, 0), 0.0, false, false, true, "WIDE"),
				_make_lamp("GREEN", Vector3(0, 1, 0), 0.0, false, false, true, "WIDE"),
				_make_lamp("BLUE", Vector3(0, 0, 1), 0.0, false, false, true, "WIDE"),
			],
		},
		{
			"id": 100 + round_num,
			"act": "FLASH REHEARSAL",
			"title": "Flash Cue #" + str(round_num) + ": Pure Blue Gel",
			"hint": "Stack Cyan + Magenta filters on the White beam to leave pure BLUE!",
			"zones": [Vector3i(0, 0, 1)],
			"zone_names": ["STAGE SCRIM"],
			"lamps": [
				_make_lamp("RED", Vector3(1, 0, 0), 0.0, true, false, false),
				_make_lamp("WHITE", Vector3(1, 1, 1), 1.0, false, true, false),
				_make_lamp("BLUE", Vector3(0, 0, 1), 0.0, true, false, false),
			],
		},
	]
	var idx: int = (round_num - 1) % pool.size()
	return pool[idx]


# --- Persistence via PillowfortStorage ---

func mark_cue_completed(cue_idx: int, score_gain: int) -> void:
	if not completed_cues.has(cue_idx):
		completed_cues.append(cue_idx)
	if cue_idx + 1 > highest_cue_unlocked and cue_idx + 1 < cues.size():
		highest_cue_unlocked = cue_idx + 1
	best_show_score = maxi(best_show_score, score_gain)
	save_progress()


func record_rehearsal_score(score_val: int) -> void:
	if score_val > best_rehearsal_score:
		best_rehearsal_score = score_val
		save_progress()


func _finite_int(val: Variant, fallback: int) -> int:
	if val is int or val is float:
		var f := float(val)
		if not is_nan(f) and not is_inf(f):
			return int(f)
	return fallback


func _load_saved_data() -> void:
	if not is_instance_valid(PillowfortStorage):
		return
	var res_prog: Dictionary = await PillowfortStorage.get_value(SAVE_KEY_PROGRESS, null)
	if res_prog.get("ok", false) and res_prog.get("data") is Dictionary:
		var d: Dictionary = res_prog["data"]
		highest_cue_unlocked = clampi(_finite_int(d.get("highest_cue_unlocked"), 0), 0, maxi(0, cues.size() - 1))
		if d.get("completed_cues") is Array:
			completed_cues = (d["completed_cues"] as Array).duplicate()
		muted = bool(d.get("muted", false))
	var res_rec: Dictionary = await PillowfortStorage.get_value(SAVE_KEY_RECORDS, null)
	if res_rec.get("ok", false) and res_rec.get("data") is Dictionary:
		var r: Dictionary = res_rec["data"]
		best_show_score = maxi(0, _finite_int(r.get("best_show_score"), 0))
		best_rehearsal_score = maxi(0, _finite_int(r.get("best_rehearsal_score"), 0))


func save_progress() -> void:
	if not is_instance_valid(PillowfortStorage):
		return
	PillowfortStorage.set_value(SAVE_KEY_PROGRESS, {
		"schemaVersion": 1,
		"highest_cue_unlocked": highest_cue_unlocked,
		"completed_cues": completed_cues,
		"muted": muted,
	})
	PillowfortStorage.set_value(SAVE_KEY_RECORDS, {
		"schemaVersion": 1,
		"best_show_score": best_show_score,
		"best_rehearsal_score": best_rehearsal_score,
	})


func _start_auto_save() -> void:
	if not is_instance_valid(PillowfortStorage):
		return
	_unsub_auto_save = PillowfortStorage.on_auto_save(func(_reason: String) -> Dictionary:
		return {
			SAVE_KEY_PROGRESS: {
				"schemaVersion": 1,
				"highest_cue_unlocked": highest_cue_unlocked,
				"completed_cues": completed_cues,
				"muted": muted,
			},
			SAVE_KEY_RECORDS: {
				"schemaVersion": 1,
				"best_show_score": best_show_score,
				"best_rehearsal_score": best_rehearsal_score,
			},
		}
	, {"intervalMs": 15000})
