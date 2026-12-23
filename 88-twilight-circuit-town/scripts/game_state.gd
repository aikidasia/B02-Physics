extends Node
## Global state & persistent progression for Twilight Circuit Town.

const SAVE_KEY := "twilight_circuit_progress_v1"

const DEFAULT_SAVE := {
	"schemaVersion": 1,
	"unlockedDistrict": 1,
	"completedDistricts": [],
	"muted": false,
}

var current_district: int = 1
var unlocked_district: int = 1
var completed_districts: Array[int] = []
var muted: bool = false
var _loaded: bool = false
var _unsub_auto_save: Callable


func _ready() -> void:
	_hydrate_save()
	_unsub_auto_save = PillowfortStorage.on_auto_save(func(_reason: String) -> Dictionary:
		return {
			SAVE_KEY: _serialize(),
		}
	, {"intervalMs": 15000})


func _exit_tree() -> void:
	if _unsub_auto_save.is_valid():
		_unsub_auto_save.call()


func _hydrate_save() -> void:
	var res: Dictionary = await PillowfortStorage.get_value(SAVE_KEY, null)
	if not is_inside_tree():
		return
	var data: Dictionary = DEFAULT_SAVE.duplicate(true)
	if res.get("ok", false) and res.get("data") is Dictionary:
		var raw: Dictionary = res["data"]
		var u_val: Variant = raw.get("unlockedDistrict", 1)
		if u_val is int or u_val is float:
			var uf: float = float(u_val)
			if not is_nan(uf) and not is_inf(uf):
				data["unlockedDistrict"] = clampi(int(uf), 1, 3)
		if raw.get("completedDistricts") is Array:
			var clean_completed: Array[int] = []
			for item in raw["completedDistricts"]:
				if item is int or item is float:
					var ci: int = int(item)
					if ci >= 1 and ci <= 3 and not clean_completed.has(ci):
						clean_completed.append(ci)
			data["completedDistricts"] = clean_completed
		data["muted"] = bool(raw.get("muted", false))
	unlocked_district = int(data["unlockedDistrict"])
	completed_districts.clear()
	for d in data["completedDistricts"]:
		completed_districts.append(int(d))
	muted = bool(data["muted"])
	_loaded = true
	if AudioManager != null:
		AudioManager.set_muted(muted)


func _serialize() -> Dictionary:
	return {
		"schemaVersion": 1,
		"unlockedDistrict": unlocked_district,
		"completedDistricts": completed_districts.duplicate(),
		"muted": muted,
	}


func mark_district_complete(district_idx: int) -> void:
	if not completed_districts.has(district_idx):
		completed_districts.append(district_idx)
	if district_idx + 1 <= 3 and unlocked_district < district_idx + 1:
		unlocked_district = district_idx + 1
	PillowfortStorage.set_value(SAVE_KEY, _serialize())


func set_muted(value: bool) -> void:
	muted = value
	if AudioManager != null:
		AudioManager.set_muted(muted)
	PillowfortStorage.set_value(SAVE_KEY, _serialize())


func get_district_scene_path(district_idx: int) -> String:
	match district_idx:
		1:
			return "res://scenes/district_1.tscn"
		2:
			return "res://scenes/district_2.tscn"
		3:
			return "res://scenes/district_3.tscn"
		_:
			return "res://scenes/district_1.tscn"
