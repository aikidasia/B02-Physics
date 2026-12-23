extends Node

## Global progression state persisted via PillowfortStorage.

const SAVE_KEY := "circuit_fuse_keeper_v1"

var current_level_index: int = 0
var unlocked_max_index: int = 0
var cleared_levels: Dictionary = {} # level_id (str) -> true
var total_fuses_blown: int = 0
var muted: bool = false
var _loaded := false
var _unsub_auto_save: Callable

func _ready() -> void:
	_hydrate()
	_unsub_auto_save = PillowfortStorage.on_auto_save(func(_reason: String) -> Dictionary:
		return {
			SAVE_KEY: _serialize()
		}
	, {"intervalMs": 15000})

func _exit_tree() -> void:
	if _unsub_auto_save.is_valid():
		_unsub_auto_save.call()

func _serialize() -> Dictionary:
	return {
		"schemaVersion": 1,
		"current_level_index": current_level_index,
		"unlocked_max_index": unlocked_max_index,
		"cleared_levels": cleared_levels.duplicate(),
		"total_fuses_blown": total_fuses_blown,
		"muted": muted,
	}

func _hydrate() -> void:
	if _loaded:
		return
	_loaded = true
	var res: Dictionary = await PillowfortStorage.get_value(SAVE_KEY, null)
	if not is_inside_tree():
		return
	if res.get("ok", false) and res.get("data") is Dictionary:
		var raw: Dictionary = res["data"]
		var levels_count := CircuitSolver.get_levels().size()
		current_level_index = clampi(int(raw.get("current_level_index", 0)), 0, levels_count - 1)
		unlocked_max_index = clampi(int(raw.get("unlocked_max_index", 0)), 0, levels_count - 1)
		if raw.get("cleared_levels") is Dictionary:
			cleared_levels = raw["cleared_levels"].duplicate()
		total_fuses_blown = maxi(0, int(raw.get("total_fuses_blown", 0)))
		muted = bool(raw.get("muted", false))
		AudioManager.set_muted(muted)

func mark_level_cleared(level_idx: int) -> void:
	var levels := CircuitSolver.get_levels()
	if level_idx < 0 or level_idx >= levels.size():
		return
	var lvl: Dictionary = levels[level_idx]
	cleared_levels[str(lvl["id"])] = true
	if level_idx + 1 < levels.size():
		unlocked_max_index = maxi(unlocked_max_index, level_idx + 1)
	save_now()

func record_fuse_blown() -> void:
	total_fuses_blown += 1
	save_now()

func save_now() -> void:
	PillowfortStorage.set_value(SAVE_KEY, _serialize())

func is_level_cleared(level_idx: int) -> bool:
	var levels := CircuitSolver.get_levels()
	if level_idx < 0 or level_idx >= levels.size():
		return false
	return bool(cleared_levels.get(str(levels[level_idx]["id"]), false))

func get_cleared_count() -> int:
	return cleared_levels.size()
