extends Control

@onready var card: PanelContainer = $SafeMargin/CenterBox/Card
@onready var title_label: Label = $SafeMargin/CenterBox/Card/VBox/HeaderRow/TitleBlock/TitleLabel
@onready var subtitle_label: Label = $SafeMargin/CenterBox/Card/VBox/HeaderRow/TitleBlock/SubtitleLabel
@onready var formula_panel: PanelContainer = $SafeMargin/CenterBox/Card/VBox/FormulaPanel
@onready var formula_label: Label = $SafeMargin/CenterBox/Card/VBox/FormulaPanel/FormulaLabel
@onready var desc_label: Label = $SafeMargin/CenterBox/Card/VBox/DescLabel
@onready var play_button: Button = $SafeMargin/CenterBox/Card/VBox/PlayRow/PlayButton
@onready var mute_button: Button = $SafeMargin/CenterBox/Card/VBox/PlayRow/MuteButton
@onready var level_header: Label = $SafeMargin/CenterBox/Card/VBox/LevelHeader
@onready var level_grid: GridContainer = $SafeMargin/CenterBox/Card/VBox/LevelGrid
@onready var footer_hint: Label = $SafeMargin/CenterBox/Card/VBox/FooterHint

func _ready() -> void:
	theme = LabUITheme.get_theme()
	PillowfortGamepad.clear_controls()
	AudioManager.set_hum_intensity(0.0)

	var is_touch := DisplayServer.is_touchscreen_available()

	card.add_theme_stylebox_override("panel", LabUITheme.make_panel_style(
		Color(0.07, 0.11, 0.15, 0.95), Color(0.28, 0.62, 0.78, 0.95), 12, 2, 26, 22
	))
	formula_panel.add_theme_stylebox_override("panel", LabUITheme.make_panel_style(
		Color(0.05, 0.08, 0.11, 0.96), Color(0.95, 0.68, 0.22, 0.85), 8, 2, 14, 10
	))

	title_label.add_theme_font_override("font", LabUITheme.get_title_font())
	title_label.add_theme_font_size_override("font_size", 44)
	title_label.add_theme_color_override("font_color", Color(0.98, 0.86, 0.40))
	title_label.add_theme_constant_override("outline_size", 3)
	title_label.add_theme_color_override("font_outline_color", Color(0.02, 0.05, 0.08, 0.9))

	subtitle_label.add_theme_font_override("font", LabUITheme.get_body_font())
	subtitle_label.add_theme_font_size_override("font_size", 18)
	subtitle_label.add_theme_color_override("font_color", Color(0.62, 0.88, 0.98))

	formula_label.add_theme_font_override("font", LabUITheme.get_mono_bold_font())
	formula_label.add_theme_font_size_override("font_size", 15)
	formula_label.add_theme_color_override("font_color", Color(0.98, 0.88, 0.56))

	desc_label.add_theme_font_size_override("font_size", 15)
	desc_label.add_theme_color_override("font_color", Color(0.84, 0.90, 0.94))

	level_header.add_theme_font_override("font", LabUITheme.get_title_font())
	level_header.add_theme_font_size_override("font_size", 16)
	level_header.add_theme_color_override("font_color", Color(0.65, 0.82, 0.90))

	footer_hint.add_theme_font_size_override("font_size", 13)
	footer_hint.add_theme_color_override("font_color", Color(0.62, 0.72, 0.78))
	if is_touch:
		footer_hint.text = "Tap a resistor then tap a breadboard slot  •  Toggle Test Probe to inspect live V, I, P & heat"

	var accent_norm := LabUITheme.make_panel_style(Color(0.14, 0.46, 0.36, 0.98), Color(0.32, 0.88, 0.64, 1.0), 8, 2, 18, 10)
	var accent_hover := LabUITheme.make_panel_style(Color(0.18, 0.58, 0.44, 1.0), Color(0.55, 0.98, 0.78, 1.0), 8, 2, 18, 10)
	play_button.add_theme_stylebox_override("normal", accent_norm)
	play_button.add_theme_stylebox_override("hover", accent_hover)
	play_button.add_theme_font_size_override("font_size", 20)
	play_button.focus_mode = Control.FOCUS_NONE
	mute_button.focus_mode = Control.FOCUS_NONE

	if is_touch:
		play_button.custom_minimum_size = Vector2(260, 64)
		mute_button.custom_minimum_size = Vector2(150, 64)

	play_button.pressed.connect(_on_play_pressed)
	mute_button.pressed.connect(_on_mute_pressed)

	_refresh_buttons()

func _refresh_buttons() -> void:
	var levels := CircuitSolver.get_levels()
	var cleared := GameState.get_cleared_count()
	if cleared > 0 and cleared < levels.size():
		play_button.text = "CONTINUE LEVEL %d" % (GameState.current_level_index + 1)
	elif cleared >= levels.size():
		play_button.text = "REPLAY LAB BENCH"
	else:
		play_button.text = "START EXPERIMENT 1"

	mute_button.text = "AUDIO: OFF" if AudioManager.is_muted() else "AUDIO: ON"

	for child in level_grid.get_children():
		child.queue_free()

	for i in range(levels.size()):
		var lvl: Dictionary = levels[i]
		var btn := Button.new()
		var is_cleared := GameState.is_level_cleared(i)
		var mark := "✓ " if is_cleared else ""
		var load_tag := str(lvl["load_type"]).to_upper()
		btn.text = "%s%d. %s\n%s • %.0fV" % [mark, i + 1, str(lvl["title"]).replace("Level %d: " % (i + 1), ""), load_tag, float(lvl["supply_v"])]
		btn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		btn.custom_minimum_size = Vector2(210, 64)
		btn.focus_mode = Control.FOCUS_NONE
		btn.add_theme_font_size_override("font_size", 14)
		if is_cleared:
			btn.add_theme_stylebox_override("normal", LabUITheme.make_panel_style(
				Color(0.11, 0.28, 0.22, 0.95), Color(0.28, 0.78, 0.56, 0.95), 7, 2, 10, 8
			))
		var idx := i
		btn.pressed.connect(func() -> void:
			AudioManager.play_sfx("switch")
			GameState.current_level_index = idx
			get_tree().change_scene_to_file("res://scenes/workbench.tscn")
		)
		level_grid.add_child(btn)

func _on_play_pressed() -> void:
	AudioManager.play_sfx("switch")
	get_tree().change_scene_to_file("res://scenes/workbench.tscn")

func _on_mute_pressed() -> void:
	var next_mute := not AudioManager.is_muted()
	AudioManager.set_muted(next_mute)
	GameState.muted = next_mute
	GameState.save_now()
	mute_button.text = "AUDIO: OFF" if next_mute else "AUDIO: ON"
	if not next_mute:
		AudioManager.play_sfx("switch")
