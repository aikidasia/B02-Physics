class_name ResistorSlot
extends Node2D

## Interactive breadboard resistor slot. Renders a crisp tie-point socket when
## empty, or the raster tan ceramic resistor body with authentic EIA 4-band
## color codes, subtle thermal glow, fatigue drift indicator, and overload state.

const SLOT_SIZE := Vector2(142.0, 52.0)

var stage_index: int = 0
var branch_index: int = 0
var slot_label: String = "R1"

var placed: bool = false
var item_id: String = ""
var nominal_ohms: float = 0.0
var is_jumper: bool = false
var locked: bool = false

# Dynamic thermal & fatigue state
var drift: float = 0.0          # fractional upward drift (0.0 to 0.25)
var temperature: float = 25.0   # °C (25 ambient, 130 trip)
var thermal_tripped: bool = false
var cooldown_timer: float = 0.0
var last_power: float = 0.0
var last_current: float = 0.0
var last_voltage: float = 0.0
var max_power_w: float = 0.25

var hovered: bool = false
var probe_highlighted: bool = false
var _resistor_tex: Texture2D
var _pulse_time: float = 0.0

func _ready() -> void:
	if ResourceLoader.exists("res://assets/sprites/resistor_body.png"):
		_resistor_tex = load("res://assets/sprites/resistor_body.png")

func _process(delta: float) -> void:
	_pulse_time += delta
	if hovered or probe_highlighted or temperature > 42.0 or thermal_tripped:
		queue_redraw()

func set_component(p_id: String, p_ohms: float, p_is_jumper: bool, p_locked: bool = false, p_initial_drift: float = 0.0) -> void:
	placed = true
	item_id = p_id
	nominal_ohms = p_ohms
	is_jumper = p_is_jumper
	locked = p_locked
	drift = p_initial_drift
	temperature = 25.0
	thermal_tripped = false
	cooldown_timer = 0.0
	queue_redraw()

func clear_component() -> void:
	if locked:
		return
	placed = false
	item_id = ""
	nominal_ohms = 0.0
	is_jumper = false
	drift = 0.0
	temperature = 25.0
	thermal_tripped = false
	cooldown_timer = 0.0
	last_power = 0.0
	last_current = 0.0
	last_voltage = 0.0
	queue_redraw()

func get_effective_ohms() -> float:
	if not placed:
		return -1.0
	if is_jumper:
		return 0.0
	return nominal_ohms * (1.0 + drift)

func get_solver_dict() -> Dictionary:
	return {
		"placed": placed,
		"ohms": nominal_ohms,
		"drift": drift,
		"is_jumper": is_jumper,
		"thermal_tripped": thermal_tripped,
	}

func contains_world_point(world_pt: Vector2) -> bool:
	var local_pt := to_local(world_pt)
	var half := SLOT_SIZE * 0.54
	return absf(local_pt.x) <= half.x and absf(local_pt.y) <= half.y

func get_left_terminal_global() -> Vector2:
	return to_global(Vector2(-SLOT_SIZE.x * 0.5, 0.0))

func get_right_terminal_global() -> Vector2:
	return to_global(Vector2(SLOT_SIZE.x * 0.5, 0.0))

func _draw() -> void:
	var half := SLOT_SIZE * 0.5
	var rect := Rect2(-half, SLOT_SIZE)

	# Tie-point terminal sockets on left & right
	var term_left := Vector2(-half.x, 0.0)
	var term_right := Vector2(half.x, 0.0)

	# Slot outline / drop zone
	var border_col := Color(0.28, 0.34, 0.40, 0.55)
	var fill_col := Color(0.84, 0.82, 0.75, 0.42)
	if probe_highlighted:
		border_col = Color(0.25, 0.90, 1.0, 0.95)
		fill_col = Color(0.18, 0.65, 0.80, 0.25)
	elif hovered:
		border_col = Color(0.98, 0.76, 0.22, 0.95)
		fill_col = Color(0.98, 0.84, 0.42, 0.22)
	elif thermal_tripped:
		border_col = Color(0.98, 0.26, 0.22, 0.95)
		fill_col = Color(0.90, 0.18, 0.14, 0.22)

	draw_rect(rect, fill_col, true)
	draw_rect(rect, border_col, false, 2.0)

	# Brass/dark socket holes at terminals
	for t_pos in [term_left, term_right]:
		draw_circle(t_pos, 6.5, Color(0.16, 0.18, 0.20))
		draw_circle(t_pos, 3.8, Color(0.75, 0.66, 0.42) if placed else Color(0.08, 0.09, 0.10))

	var font := LabUITheme.get_mono_bold_font()

	if not placed:
		# Empty slot hint
		var txt := "+ PLACE" if hovered else slot_label
		var txt_col := Color(0.16, 0.24, 0.32, 0.92) if hovered else Color(0.32, 0.36, 0.40, 0.75)
		draw_string(font, Vector2(-half.x + 8.0, 5.0), txt, HORIZONTAL_ALIGNMENT_CENTER, SLOT_SIZE.x - 16.0, 13, txt_col)
		return

	# Subtle warm thermal glow behind resistor when heating up
	var heat_norm := clampf((temperature - 45.0) / 85.0, 0.0, 1.0)
	if heat_norm > 0.02 and not is_jumper:
		var pulse := 0.85 + 0.15 * sin(_pulse_time * 8.0)
		var glow_col := Color(1.0, lerpf(0.55, 0.18, heat_norm), 0.08, heat_norm * 0.48 * pulse)
		draw_circle(Vector2.ZERO, 34.0 + heat_norm * 14.0, glow_col)
		draw_circle(Vector2.ZERO, 22.0 + heat_norm * 8.0, Color(1.0, 0.42, 0.12, heat_norm * 0.42 * pulse))

	if is_jumper:
		# Insulated cyan-blue jumper wire
		draw_line(term_left, term_right, Color(0.08, 0.14, 0.18), 8.5, true)
		draw_line(term_left, term_right, Color(0.20, 0.78, 0.94), 5.0, true)
		draw_line(term_left + Vector2(6, -1.5), term_right + Vector2(-6, -1.5), Color(0.70, 0.95, 1.0, 0.65), 1.5, true)
	else:
		# Draw raster blank resistor sprite
		if _resistor_tex != null:
			var draw_w := SLOT_SIZE.x - 6.0
			var draw_h := draw_w * (float(_resistor_tex.get_height()) / float(_resistor_tex.get_width()))
			var spr_rect := Rect2(-draw_w * 0.5, -draw_h * 0.5, draw_w, draw_h)
			var mod := Color.WHITE
			if thermal_tripped:
				mod = Color(0.55, 0.48, 0.46, 1.0)
			elif heat_norm > 0.05:
				mod = Color(1.0, lerpf(1.0, 0.72, heat_norm), lerpf(1.0, 0.56, heat_norm), 1.0)
			draw_texture_rect(_resistor_tex, spr_rect, false, mod)

		# Authentic 4-band EIA color stripes aligned on the tan ceramic body
		var bands := CircuitSolver.get_resistor_bands(nominal_ohms)
		var band_xs := [-20.0, -9.0, 2.0, 17.0]
		var band_h := 16.0
		for i in range(4):
			var bx: float = band_xs[i]
			var bw := 5.5 if i < 3 else 4.2
			var b_rect := Rect2(bx - bw * 0.5, -band_h * 0.5, bw, band_h)
			draw_rect(b_rect, bands[i], true)
			draw_rect(b_rect, Color(0.08, 0.08, 0.10, 0.45), false, 1.0)

	# Bottom compact badge showing value / drift / overheat / lock
	var badge_text := ""
	var badge_bg := Color(0.08, 0.12, 0.16, 0.90)
	var badge_fg := Color(0.95, 0.98, 1.0)
	if thermal_tripped:
		badge_text = "OVERHEAT %.1fs" % cooldown_timer
		badge_bg = Color(0.78, 0.14, 0.12, 0.96)
		badge_fg = Color(1.0, 0.96, 0.85)
	elif is_jumper:
		badge_text = "0 Ω WIRE"
		badge_bg = Color(0.08, 0.28, 0.36, 0.92)
		badge_fg = Color(0.68, 0.96, 1.0)
	else:
		var val_str := CircuitSolver.format_ohms(nominal_ohms)
		if drift > 0.015:
			badge_text = "%s (+%d%%)" % [val_str, int(round(drift * 100.0))]
			badge_bg = Color(0.42, 0.24, 0.06, 0.94)
			badge_fg = Color(1.0, 0.86, 0.40)
		elif locked:
			badge_text = "LOCKED %s" % val_str
			badge_bg = Color(0.30, 0.22, 0.10, 0.94)
			badge_fg = Color(1.0, 0.85, 0.45)
		else:
			badge_text = val_str

	var pill_w := 104.0 if (drift > 0.015 or thermal_tripped or locked) else 66.0
	var pill_rect := Rect2(-pill_w * 0.5, half.y - 4.0, pill_w, 18.0)
	draw_rect(pill_rect, badge_bg, true)
	draw_rect(pill_rect, Color(0.35, 0.55, 0.68, 0.8), false, 1.0)
	draw_string(font, Vector2(pill_rect.position.x + 2.0, pill_rect.position.y + 13.0), badge_text, HORIZONTAL_ALIGNMENT_CENTER, pill_w - 4.0, 11, badge_fg)
