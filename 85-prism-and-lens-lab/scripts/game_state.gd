extends Node

signal progress_changed

const SAVE_KEY := "prism_lens_lab_progress_v1"

const MATERIAL_PRESETS: Array[Dictionary] = [
	{"name": "Crown Glass", "n": 1.52, "dispersion": 0.04, "tint": Color(0.72, 0.92, 1.0, 1.0)},
	{"name": "Flint Glass", "n": 1.65, "dispersion": 0.08, "tint": Color(0.62, 0.85, 1.0, 1.0)},
	{"name": "Diamond", "n": 2.42, "dispersion": 0.16, "tint": Color(0.88, 0.96, 1.0, 1.0)},
]

var current_level_index: int = 0
var is_sandbox: bool = false
var completed_levels: Array[int] = []
var show_normals: bool = true
var show_formulas: bool = false
var muted: bool = false

# 5 curated physics levels covering:
# 1) Eyeglasses (converging lens correcting farsighted blurred rays onto retina)
# 2) Telescope (focusing distant parallel starlight onto an eyepiece sensor)
# 3) Refraction & Glass Block (Snell's Law lateral shift around a baffle)
# 4) Total Internal Reflection / Fiber-Optic Conduit (guiding light through curved glass pipe)
# 5) Prism Dispersion & Color Filter (splitting white light into rainbow & hitting color sensors)
var levels: Array[Dictionary] = [
	{
		"id": 0,
		"title": "1. Custom Eyeglasses",
		"subtitle": "Converging Lens & Focus",
		"objective": "Place a Convex Lens in front of the farsighted eye to focus the blurred rays sharply onto the retina.",
		"tip": "Farsighted eyes focus behind the retina! Slide the Convex Lens left or right until all rays pinch to a crisp point on the orange retina.",
		"formula_hint": "Thin Lens: 1/f = 1/do + 1/di  (Convex f > 0 converges light)",
		"fixed": [
			{
				"type": "emitter",
				"pos": Vector2(180, 350),
				"rot_deg": 0.0,
				"beam_mode": "diverging",
				"beam_color": "white",
				"beam_spread_deg": 10.0,
				"ray_count": 5,
			},
			{
				"type": "eye_retina",
				"pos": Vector2(980, 350),
				"rot_deg": 0.0,
				"target_color": "any",
				"require_sharp_focus": true,
				"focus_tolerance": 22.0,
				"min_hits": 4,
			},
		],
		"palette": [
			{"type": "convex_lens", "count": 2, "n": 1.52, "focal_length": 220.0, "label": "Convex Lens"},
			{"type": "concave_lens", "count": 1, "n": 1.52, "focal_length": -220.0, "label": "Concave Lens"},
		],
	},
	{
		"id": 1,
		"title": "2. Starlight Telescope",
		"subtitle": "Focusing Parallel Rays",
		"objective": "Focus the wide parallel beam of starlight down into the narrow eyepiece sensor on the right.",
		"tip": "Parallel rays passing through a Convex Lens converge at its focal point (f = 240 px). Place the lens one focal length left of the sensor!",
		"formula_hint": "Parallel rays (do = ∞) focus at distance di = f from a convex lens.",
		"fixed": [
			{
				"type": "emitter",
				"pos": Vector2(160, 350),
				"rot_deg": 0.0,
				"beam_mode": "parallel",
				"beam_color": "white",
				"beam_width": 110.0,
				"ray_count": 5,
			},
			{
				"type": "baffle",
				"pos": Vector2(880, 215),
				"rot_deg": 0.0,
				"scale_y": 0.72,
			},
			{
				"type": "baffle",
				"pos": Vector2(880, 485),
				"rot_deg": 0.0,
				"scale_y": 0.72,
			},
			{
				"type": "sensor",
				"pos": Vector2(1010, 350),
				"rot_deg": 0.0,
				"target_color": "any",
				"require_sharp_focus": true,
				"focus_tolerance": 24.0,
				"min_hits": 4,
			},
		],
		"palette": [
			{"type": "convex_lens", "count": 2, "n": 1.52, "focal_length": 240.0, "label": "Convex Lens"},
			{"type": "concave_lens", "count": 1, "n": 1.52, "focal_length": -200.0, "label": "Concave Lens"},
		],
	},
	{
		"id": 2,
		"title": "3. Snell's Law Detour",
		"subtitle": "Refraction Through Glass",
		"objective": "An iron baffle blocks the direct path! Tilt a high-index Glass Block to shift the beam upward onto the sensor.",
		"tip": "Light bends toward the normal entering higher-n glass (n₁ sin θ₁ = n₂ sin θ₂). Rotate the Flint Glass Block (~35°–45°) to step the beam over the baffle!",
		"formula_hint": "Snell's Law: n₁ sin θ₁ = n₂ sin θ₂  (Higher n bends light more!)",
		"fixed": [
			{
				"type": "emitter",
				"pos": Vector2(170, 415),
				"rot_deg": 0.0,
				"beam_mode": "laser",
				"beam_color": "white",
				"beam_width": 20.0,
				"ray_count": 3,
			},
			{
				"type": "baffle",
				"pos": Vector2(730, 435),
				"rot_deg": 0.0,
				"scale_y": 0.78,
			},
			{
				"type": "sensor",
				"pos": Vector2(1020, 325),
				"rot_deg": 0.0,
				"target_color": "any",
				"require_sharp_focus": false,
				"min_hits": 2,
			},
		],
		"palette": [
			{"type": "glass_block", "count": 2, "n": 1.65, "label": "Flint Glass (n=1.65)"},
			{"type": "glass_block", "count": 1, "n": 2.42, "label": "Diamond Block (n=2.42)"},
		],
	},
	{
		"id": 3,
		"title": "4. Fiber-Optic Conduit",
		"subtitle": "Total Internal Reflection",
		"objective": "Place the curved Fiber-Optic Pipe to trap the laser via Total Internal Reflection and guide it around the iron walls!",
		"tip": "When light inside glass (n=1.65) hits air at θ > 37.3°, it reflects 100% internally! Align the left opening of the Fiber Pipe with the emitter.",
		"formula_hint": "Critical Angle: sin θc = n₂ / n₁  (For n=1.65 → air, θc = 37.3°)",
		"fixed": [
			{
				"type": "emitter",
				"pos": Vector2(190, 420),
				"rot_deg": 0.0,
				"beam_mode": "laser",
				"beam_color": "white",
				"beam_width": 16.0,
				"ray_count": 3,
			},
			{
				"type": "baffle",
				"pos": Vector2(620, 465),
				"rot_deg": 0.0,
				"scale_y": 0.65,
			},
			{
				"type": "baffle",
				"pos": Vector2(620, 210),
				"rot_deg": 0.0,
				"scale_y": 0.55,
			},
			{
				"type": "sensor",
				"pos": Vector2(1020, 325),
				"rot_deg": 0.0,
				"target_color": "any",
				"require_sharp_focus": false,
				"min_hits": 2,
			},
		],
		"palette": [
			{"type": "fiber_pipe", "count": 2, "n": 1.65, "label": "Fiber Pipe (n=1.65)"},
			{"type": "glass_block", "count": 1, "n": 1.65, "label": "Flint Glass (n=1.65)"},
		],
	},
	{
		"id": 4,
		"title": "5. Rainbow Prism Lab",
		"subtitle": "Dispersion & Color Sensors",
		"objective": "Split the white light with a Prism so the Red beam hits the upper Red Sensor and the Blue beam hits the lower Blue Sensor!",
		"tip": "Shorter wavelengths (Blue/Violet) have a slightly higher refractive index than Red, so they bend more sharply downward through the upright prism!",
		"formula_hint": "Dispersion: n(violet) > n(red) → Prism splits white light into a rainbow!",
		"fixed": [
			{
				"type": "emitter",
				"pos": Vector2(160, 215),
				"rot_deg": 0.0,
				"beam_mode": "laser",
				"beam_color": "white",
				"beam_width": 14.0,
				"ray_count": 3,
			},
			{
				"type": "sensor",
				"pos": Vector2(990, 445),
				"rot_deg": 0.0,
				"target_color": "red",
				"require_sharp_focus": false,
				"min_hits": 1,
			},
			{
				"type": "sensor",
				"pos": Vector2(845, 505),
				"rot_deg": 0.0,
				"target_color": "blue",
				"require_sharp_focus": false,
				"min_hits": 1,
			},
		],
		"palette": [
			{"type": "prism", "count": 1, "n": 1.52, "label": "Crown Prism (n=1.52)"},
			{"type": "color_filter", "count": 1, "filter_color": "red", "label": "Red Filter"},
			{"type": "color_filter", "count": 1, "filter_color": "blue", "label": "Blue Filter"},
			{"type": "convex_lens", "count": 1, "n": 1.52, "focal_length": 220.0, "label": "Convex Lens"},
		],
	},
]

const SANDBOX_PALETTE: Array[Dictionary] = [
	{"type": "emitter", "count": 99, "beam_mode": "parallel", "beam_color": "white", "beam_width": 84.0, "ray_count": 5, "label": "Parallel Lamp"},
	{"type": "convex_lens", "count": 99, "n": 1.52, "focal_length": 220.0, "label": "Convex Lens"},
	{"type": "concave_lens", "count": 99, "n": 1.52, "focal_length": -220.0, "label": "Concave Lens"},
	{"type": "glass_block", "count": 99, "n": 1.65, "label": "Glass Block"},
	{"type": "prism", "count": 99, "n": 1.52, "label": "Dispersion Prism"},
	{"type": "fiber_pipe", "count": 99, "n": 1.65, "label": "Fiber Pipe"},
	{"type": "color_filter", "count": 99, "filter_color": "red", "label": "Red Filter"},
	{"type": "color_filter", "count": 99, "filter_color": "green", "label": "Green Filter"},
	{"type": "color_filter", "count": 99, "filter_color": "blue", "label": "Blue Filter"},
	{"type": "baffle", "count": 99, "scale_y": 0.72, "label": "Iron Baffle"},
]

func _ready() -> void:
	_load_progress()

func _load_progress() -> void:
	if not has_node("/root/PillowfortStorage"):
		return
	var res: Dictionary = await PillowfortStorage.get_value(SAVE_KEY, null)
	if not is_inside_tree():
		return
	if res.get("ok", false) and res.get("data") is Dictionary:
		var raw: Dictionary = res["data"]
		var comp: Variant = raw.get("completed_levels", [])
		if comp is Array:
			completed_levels.clear()
			for item in comp:
				var idx := int(item)
				if idx >= 0 and idx < levels.size() and not completed_levels.has(idx):
					completed_levels.append(idx)
		show_normals = bool(raw.get("show_normals", true))
		progress_changed.emit()

func mark_level_completed(level_idx: int) -> void:
	if not completed_levels.has(level_idx):
		completed_levels.append(level_idx)
		completed_levels.sort()
		progress_changed.emit()
		_save_progress()

func _save_progress() -> void:
	if not has_node("/root/PillowfortStorage"):
		return
	PillowfortStorage.set_value(SAVE_KEY, {
		"schemaVersion": 1,
		"completed_levels": completed_levels.duplicate(),
		"show_normals": show_normals,
	})

func get_current_level() -> Dictionary:
	var idx := clampi(current_level_index, 0, levels.size() - 1)
	return levels[idx]
