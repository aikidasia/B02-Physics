extends CanvasLayer

signal length_changed(val: float)
signal tension_changed(val: float)
signal freq_changed(val: float)
signal pluck_pressed
signal drive_toggled(active: bool)
signal stethoscope_toggled(active: bool)
signal mute_toggled
signal restart_pressed

var _suppress_signals: bool = false
var _target_n_preview: int = 1

@onready var root_margin: MarginContainer = $RootMargin
@onready var level_label: Label = $RootMargin/MainVBox/TopBar/LeftCard/LeftVBox/LevelLabel
@onready var target_label: Label = $RootMargin/MainVBox/TopBar/LeftCard/LeftVBox/TargetLabel
@onready var wave_preview: Control = $RootMargin/MainVBox/TopBar/LeftCard/LeftVBox/WavePreview

@onready var timer_label: Label = $RootMargin/MainVBox/TopBar/RightCard/RightVBox/TimerRow/TimerLabel
@onready var cool_bar: ProgressBar = $RootMargin/MainVBox/TopBar/RightCard/RightVBox/CoolBar
@onready var mute_btn: Button = $RootMargin/MainVBox/TopBar/RightCard/RightVBox/BtnRow/MuteBtn
@onready var restart_btn: Button = $RootMargin/MainVBox/TopBar/RightCard/RightVBox/BtnRow/RestartBtn

@onready var length_val_lbl: Label = $RootMargin/MainVBox/BottomDock/DockVBox/SlidersRow/LengthCol/LengthHeader/LengthVal
@onready var length_slider: HSlider = $RootMargin/MainVBox/BottomDock/DockVBox/SlidersRow/LengthCol/LengthSlider

@onready var tension_val_lbl: Label = $RootMargin/MainVBox/BottomDock/DockVBox/SlidersRow/TensionCol/TensionHeader/TensionVal
@onready var tension_slider: HSlider = $RootMargin/MainVBox/BottomDock/DockVBox/SlidersRow/TensionCol/TensionSlider

@onready var freq_val_lbl: Label = $RootMargin/MainVBox/BottomDock/DockVBox/SlidersRow/FreqCol/FreqHeader/FreqVal
@onready var freq_slider: HSlider = $RootMargin/MainVBox/BottomDock/DockVBox/SlidersRow/FreqCol/FreqRow/FreqSlider
@onready var freq_minus_btn: Button = $RootMargin/MainVBox/BottomDock/DockVBox/SlidersRow/FreqCol/FreqRow/FreqMinusBtn
@onready var freq_plus_btn: Button = $RootMargin/MainVBox/BottomDock/DockVBox/SlidersRow/FreqCol/FreqRow/FreqPlusBtn

@onready var formula_lbl: Label = $RootMargin/MainVBox/BottomDock/DockVBox/StatusRow/FormulaLabel
@onready var status_lbl: Label = $RootMargin/MainVBox/BottomDock/DockVBox/StatusRow/StatusLabel
@onready var steth_btn: Button = $RootMargin/MainVBox/BottomDock/DockVBox/ActionRow/StethBtn
@onready var pluck_btn: Button = $RootMargin/MainVBox/BottomDock/DockVBox/ActionRow/PluckBtn


func _ready() -> void:
	root_margin.theme = GameData.ui_theme
	_apply_typography()
	_connect_controls()


func _apply_typography() -> void:
	var is_touch: bool = DisplayServer.is_touchscreen_available()
	level_label.add_theme_font_override("font", GameData.font_display)
	level_label.add_theme_font_size_override("font_size", 22 if is_touch else 18)
	level_label.add_theme_color_override("font_color", Color(1.0, 0.87, 0.54))

	target_label.add_theme_font_override("font", GameData.font_mono)
	target_label.add_theme_font_size_override("font_size", 17 if is_touch else 14)

	timer_label.add_theme_font_override("font", GameData.font_mono)
	timer_label.add_theme_font_size_override("font_size", 17 if is_touch else 14)

	for lbl in [length_val_lbl, tension_val_lbl, freq_val_lbl, formula_lbl]:
		lbl.add_theme_font_override("font", GameData.font_mono)
		lbl.add_theme_font_size_override("font_size", 16 if is_touch else 13)
		lbl.add_theme_color_override("font_color", Color(1.0, 0.90, 0.62))

	status_lbl.add_theme_font_override("font", GameData.font_display)
	status_lbl.add_theme_font_size_override("font_size", 17 if is_touch else 15)

	if is_touch:
		pluck_btn.custom_minimum_size = Vector2(200, 62)
		steth_btn.custom_minimum_size = Vector2(180, 62)
		mute_btn.custom_minimum_size = Vector2(82, 48)
		restart_btn.custom_minimum_size = Vector2(82, 48)
		freq_minus_btn.custom_minimum_size = Vector2(48, 48)
		freq_plus_btn.custom_minimum_size = Vector2(48, 48)

	# Prevent persistent buttons from hijacking Spacebar
	for btn in [mute_btn, restart_btn, steth_btn, pluck_btn, freq_minus_btn, freq_plus_btn]:
		btn.focus_mode = Control.FOCUS_NONE


func _connect_controls() -> void:
	length_slider.value_changed.connect(func(v: float) -> void:
		if not _suppress_signals:
			length_changed.emit(v)
	)
	tension_slider.value_changed.connect(func(v: float) -> void:
		if not _suppress_signals:
			tension_changed.emit(v)
	)
	freq_slider.value_changed.connect(func(v: float) -> void:
		if not _suppress_signals:
			freq_changed.emit(v)
	)
	freq_minus_btn.pressed.connect(func() -> void:
		freq_slider.value = clampf(freq_slider.value - 2.0, GameData.MIN_FREQ, GameData.MAX_FREQ)
	)
	freq_plus_btn.pressed.connect(func() -> void:
		freq_slider.value = clampf(freq_slider.value + 2.0, GameData.MIN_FREQ, GameData.MAX_FREQ)
	)
	steth_btn.toggled.connect(func(on: bool) -> void:
		if not _suppress_signals:
			stethoscope_toggled.emit(on)
	)
	pluck_btn.pressed.connect(func() -> void:
		pluck_pressed.emit()
	)
	mute_btn.pressed.connect(func() -> void:
		mute_toggled.emit()
	)
	restart_btn.pressed.connect(func() -> void:
		restart_pressed.emit()
	)
	wave_preview.draw.connect(_draw_target_wave_preview)


func setup_level(level_dict: Dictionary) -> void:
	var idx: int = int(level_dict["index"]) + 1
	level_label.text = "LOCK %d · %s" % [idx, str(level_dict["name"]).to_upper()]
	_target_n_preview = int(level_dict["target_n"])
	var tf: float = float(level_dict["target_freq"])
	target_label.text = "TARGET: n = %d  |  %d Hz" % [_target_n_preview, int(round(tf))]
	wave_preview.queue_redraw()


func sync_controls(
	length_m: float,
	tension: float,
	freq: float,
	is_driving: bool,
	stethoscope_on: bool,
	is_muted: bool
) -> void:
	_suppress_signals = true
	length_slider.value = length_m
	tension_slider.value = tension
	freq_slider.value = freq
	steth_btn.button_pressed = stethoscope_on
	_suppress_signals = false

	var v: float = GameData.compute_wave_speed(tension)
	length_val_lbl.text = "%.2f m" % length_m
	tension_val_lbl.text = "%d N (v=%d)" % [int(round(tension)), int(round(v))]
	freq_val_lbl.text = "%d Hz" % int(round(freq))

	var is_touch: bool = DisplayServer.is_touchscreen_available()
	if is_driving:
		pluck_btn.text = "DRIVING · STOP" if is_touch else "DRIVING · STOP [SPACE]"
		pluck_btn.modulate = Color(1.15, 1.05, 0.78, 1.0)
	else:
		pluck_btn.text = "PLUCK & DRIVE" if is_touch else "PLUCK & DRIVE [SPACE]"
		pluck_btn.modulate = Color(1.0, 1.0, 1.0, 1.0)

	steth_btn.text = "STETHOSCOPE: ON" if stethoscope_on else "STETHOSCOPE: OFF"
	steth_btn.modulate = Color(0.85, 1.15, 1.25, 1.0) if stethoscope_on else Color(1.0, 1.0, 1.0, 1.0)
	mute_btn.text = "UNMUTE" if is_muted else "SOUND"


func update_live_readout(
	res_info: Dictionary,
	driving_freq: float,
	is_driving: bool,
	lock_aligned: bool,
	time_left: float,
	cool_total: float,
	target_n: int
) -> void:
	var r: float = float(res_info["resonance"])
	var dom_n: int = int(res_info["dominant_n"])
	var harms: Array = res_info["harmonics"]
	var target_fn: float = float(harms[clampi(target_n - 1, 0, harms.size() - 1)])

	formula_lbl.text = "f%d = %d·v / 2L = %d Hz  |  Drive: %d Hz" % [
		target_n, target_n, int(round(target_fn)), int(round(driving_freq))
	]

	if not is_driving:
		status_lbl.text = "Idle — Pluck string to excite wave"
		status_lbl.add_theme_color_override("font_color", Color(0.84, 0.78, 0.66))
	elif lock_aligned:
		status_lbl.text = "RESONANCE LOCKED! (n=%d) — Shattering..." % dom_n
		status_lbl.add_theme_color_override("font_color", Color(0.45, 0.98, 1.0))
	elif r >= 0.78:
		status_lbl.text = "Standing Wave n=%d (%d%%) — Match Target!" % [dom_n, int(round(r * 100.0))]
		status_lbl.add_theme_color_override("font_color", Color(1.0, 0.86, 0.36))
	elif r >= 0.45:
		status_lbl.text = "Near Harmonic n=%d (%d%%)" % [dom_n, int(round(r * 100.0))]
		status_lbl.add_theme_color_override("font_color", Color(0.96, 0.72, 0.38))
	else:
		status_lbl.text = "Off-Resonance Buzz (%d%%)" % int(round(r * 100.0))
		status_lbl.add_theme_color_override("font_color", Color(0.92, 0.48, 0.36))

	var ratio: float = clampf(time_left / maxf(cool_total, 1.0), 0.0, 1.0)
	cool_bar.value = ratio * 100.0
	timer_label.text = "GLASS WARMTH: %.1fs" % maxf(0.0, time_left)
	if ratio < 0.28:
		timer_label.add_theme_color_override("font_color", Color(0.55, 0.85, 1.0))
		cool_bar.modulate = Color(0.55, 0.85, 1.0)
	else:
		timer_label.add_theme_color_override("font_color", Color(1.0, 0.88, 0.58))
		cool_bar.modulate = Color(1.0, 0.88, 0.55)


func _draw_target_wave_preview() -> void:
	var sz: Vector2 = wave_preview.size
	if sz.x <= 4.0 or sz.y <= 4.0:
		return
	var mid_y: float = sz.y * 0.5
	var amp: float = sz.y * 0.38
	var margin_x: float = 10.0
	var span: float = maxf(20.0, sz.x - margin_x * 2.0)

	# Baseline
	wave_preview.draw_line(
		Vector2(margin_x, mid_y),
		Vector2(margin_x + span, mid_y),
		Color(0.75, 0.60, 0.35, 0.35),
		1.0,
		true
	)

	var pts_top := PackedVector2Array()
	var pts_bot := PackedVector2Array()
	var steps: int = 48
	for i in range(steps + 1):
		var u: float = float(i) / float(steps)
		var x: float = margin_x + u * span
		var y: float = sin(float(_target_n_preview) * PI * u) * amp
		pts_top.append(Vector2(x, mid_y - y))
		pts_bot.append(Vector2(x, mid_y + y))

	wave_preview.draw_polyline(pts_top, Color(1.0, 0.86, 0.44, 0.95), 2.2, true)
	wave_preview.draw_polyline(pts_bot, Color(1.0, 0.86, 0.44, 0.55), 1.6, true)

	# Node dots
	for k in range(0, _target_n_preview + 1):
		var u: float = float(k) / float(_target_n_preview)
		wave_preview.draw_circle(Vector2(margin_x + u * span, mid_y), 3.4, Color(0.48, 0.96, 1.0, 1.0))
