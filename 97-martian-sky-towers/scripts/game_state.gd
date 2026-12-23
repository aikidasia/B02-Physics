extends Node

## Global catalog of modular Martian pods, milestones, and persistent player records.

const PIXELS_PER_METER: float = 12.0
const BALLAST_COST: int = 40
const STARTING_COINS: int = 20

const MILESTONES: Array[Dictionary] = [
	{"height_m": 20.0, "title": "OUTPOST TIER", "reward": 20, "color": Color(0.25, 0.92, 0.65)},
	{"height_m": 40.0, "title": "RELAY SPIRE", "reward": 30, "color": Color(0.28, 0.78, 1.0)},
	{"height_m": 65.0, "title": "SKY HABITAT", "reward": 45, "color": Color(1.0, 0.78, 0.22)},
	{"height_m": 95.0, "title": "OLYMPUS CITADEL", "reward": 65, "color": Color(1.0, 0.42, 0.25)},
	{"height_m": 130.0, "title": "ORBITAL ANCHOR", "reward": 100, "color": Color(0.82, 0.45, 1.0)},
]

## Each pod definition uses world-pixel dimensions aligned with its orthographic sprite.
## `com_offset` is relative to the pod's bottom-center anchor:
##   x: negative = heavier on left, positive = heavier on right (flipped when pod is mirrored).
##   y: negative = distance upward from bottom edge.
## `roof_segments` lists flat top surfaces in local coords relative to bottom-center:
##   [{"x_min": float, "x_max": float, "height": float}]
const POD_CATALOG: Dictionary = {
	"cargo_wide": {
		"id": "cargo_wide",
		"name": "Wide Cargo Container",
		"short_tag": "BALANCED • WIDE BASE",
		"texture": "res://assets/sprites/pod_cargo_wide.png",
		"width": 176.0,
		"height": 76.0,
		"mass": 5.2,
		"com_offset": Vector2(0.0, -38.0),
		"asymmetric": false,
		"is_ballast": false,
		"accent_color": Color(0.96, 0.44, 0.14),
		"roof_segments": [
			{"x_min": -88.0, "x_max": 88.0, "height": 76.0},
		],
	},
	"hab_dome": {
		"id": "hab_dome",
		"name": "Crew Habitat Pod",
		"short_tag": "BALANCED • MEDIUM",
		"texture": "res://assets/sprites/pod_hab_dome.png",
		"width": 148.0,
		"height": 68.0,
		"mass": 4.2,
		"com_offset": Vector2(4.0, -34.0),
		"asymmetric": false,
		"is_ballast": false,
		"accent_color": Color(0.25, 0.58, 0.96),
		"roof_segments": [
			{"x_min": -74.0, "x_max": 74.0, "height": 68.0},
		],
	},
	"offset_heavy": {
		"id": "offset_heavy",
		"name": "Offset Reactor Pod",
		"short_tag": "HEAVY CORE SIDE • ASYMMETRIC",
		"texture": "res://assets/sprites/pod_offset_heavy.png",
		"width": 168.0,
		"height": 84.0,
		"mass": 6.8,
		"com_offset": Vector2(-38.0, -42.0),
		"asymmetric": true,
		"is_ballast": false,
		"accent_color": Color(0.95, 0.78, 0.16),
		"roof_segments": [
			{"x_min": -84.0, "x_max": 84.0, "height": 84.0},
		],
	},
	"l_module": {
		"id": "l_module",
		"name": "L-Lab Airlock Module",
		"short_tag": "L-SHAPE • TALL SIDE HEAVY",
		"texture": "res://assets/sprites/pod_l_module.png",
		"width": 164.0,
		"height": 122.0,
		"mass": 5.8,
		"com_offset": Vector2(-34.0, -56.0),
		"asymmetric": true,
		"is_ballast": false,
		"accent_color": Color(0.88, 0.62, 0.28),
		"roof_segments": [
			{"x_min": -82.0, "x_max": -6.0, "height": 114.0},
			{"x_min": -6.0, "x_max": 82.0, "height": 42.0},
		],
	},
	"solar_wing": {
		"id": "solar_wing",
		"name": "Solar-Wing Habitat",
		"short_tag": "LIGHTWEIGHT • CABIN HEAVY",
		"texture": "res://assets/sprites/pod_solar_wing.png",
		"width": 196.0,
		"height": 42.0,
		"mass": 2.6,
		"com_offset": Vector2(-42.0, -21.0),
		"asymmetric": true,
		"is_ballast": false,
		"accent_color": Color(0.18, 0.78, 0.84),
		"roof_segments": [
			{"x_min": -98.0, "x_max": 98.0, "height": 42.0},
		],
	},
	"ballast": {
		"id": "ballast",
		"name": "Heavy Tungsten Ballast",
		"short_tag": "15.0t ANCHOR • LOWERS CoM",
		"texture": "res://assets/sprites/pod_ballast.png",
		"width": 192.0,
		"height": 92.0,
		"mass": 15.0,
		"com_offset": Vector2(0.0, -42.0),
		"asymmetric": false,
		"is_ballast": true,
		"accent_color": Color(0.18, 0.92, 0.98),
		"roof_segments": [
			{"x_min": -96.0, "x_max": 96.0, "height": 92.0},
		],
	},
}

const STANDARD_DECK: Array[String] = [
	"cargo_wide",
	"hab_dome",
	"offset_heavy",
	"l_module",
	"solar_wing",
]

var best_height_m: float = 0.0
var best_pods: int = 0
var total_tremors_survived: int = 0
var muted: bool = false
var _records_loaded: bool = false


func _ready() -> void:
	_load_records()


func _finite_float(val: Variant, fallback: float) -> float:
	if val is int or val is float:
		var f: float = float(val)
		if not is_nan(f) and not is_inf(f):
			return f
	return fallback


func _load_records() -> void:
	if _records_loaded:
		return
	_records_loaded = true
	var res: Dictionary = await PillowfortStorage.get_value("mars_records_v1", null)
	if not is_inside_tree():
		return
	if res.get("ok", false) and res.get("data") is Dictionary:
		var d: Dictionary = res["data"]
		best_height_m = maxf(0.0, _finite_float(d.get("best_height_m"), 0.0))
		best_pods = maxi(0, int(_finite_float(d.get("best_pods"), 0.0)))
		total_tremors_survived = maxi(0, int(_finite_float(d.get("total_tremors_survived"), 0.0)))


func record_run_stats(height_m: float, pods_count: int, tremors_survived: int) -> void:
	var changed: bool = false
	if height_m > best_height_m:
		best_height_m = snappedf(height_m, 0.1)
		changed = true
	if pods_count > best_pods:
		best_pods = pods_count
		changed = true
	if tremors_survived > 0:
		total_tremors_survived += tremors_survived
		changed = true
	if changed:
		PillowfortStorage.set_value("mars_records_v1", {
			"best_height_m": best_height_m,
			"best_pods": best_pods,
			"total_tremors_survived": total_tremors_survived,
		})


func get_pod_def(pod_id: String) -> Dictionary:
	if POD_CATALOG.has(pod_id):
		return POD_CATALOG[pod_id]
	return POD_CATALOG["cargo_wide"]


func get_roof_segments(pod_def: Dictionary, flipped: bool) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	var raw_segs: Array = pod_def.get("roof_segments", [])
	for s in raw_segs:
		var x0: float = float(s["x_min"])
		var x1: float = float(s["x_max"])
		var h: float = float(s["height"])
		if flipped:
			out.append({"x_min": -x1, "x_max": -x0, "height": h})
		else:
			out.append({"x_min": x0, "x_max": x1, "height": h})
	return out


func get_com_offset(pod_def: Dictionary, flipped: bool) -> Vector2:
	var c: Vector2 = pod_def.get("com_offset", Vector2(0.0, -32.0))
	return Vector2(-c.x if flipped else c.x, c.y)


func make_font(ttf_path: String) -> FontVariation:
	var fv := FontVariation.new()
	fv.base_font = load(ttf_path)
	fv.fallbacks = [
		load("res://assets/fonts/NotoSansSymbols2-Regular.ttf"),
		load("res://assets/fonts/NotoEmoji-Regular.ttf"),
	]
	return fv
