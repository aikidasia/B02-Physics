extends Control

@onready var _ui_root: Control = $UILayer/RootMargin
@onready var _play_btn: Button = $UILayer/RootMargin/CenterBox/Card/VBox/ActionRow/PlayButton
@onready var _sandbox_btn: Button = $UILayer/RootMargin/CenterBox/Card/VBox/ActionRow/SandboxButton
@onready var _level_row: HBoxContainer = $UILayer/RootMargin/CenterBox/Card/VBox/LevelRow
@onready var _progress_lbl: Label = $UILayer/RootMargin/CenterBox/Card/VBox/ProgressLabel
@onready var _title_lbl: Label = $UILayer/RootMargin/CenterBox/Card/VBox/HeaderRow/TitleCol/TitleLabel
@onready var _subtitle_lbl: Label = $UILayer/RootMargin/CenterBox/Card/VBox/HeaderRow/TitleCol/SubtitleLabel
@onready var _card_panel: PanelContainer = $UILayer/RootMargin/CenterBox/Card
@onready var _portrait_frame: PanelContainer = $UILayer/RootMargin/CenterBox/Card/VBox/HeaderRow/PortraitFrame

func _ready() -> void:
	if has_node("/root/PillowfortGamepad"):
		PillowfortGamepad.clear_controls()

	var theme := LabUITheme.build_theme()
	_ui_root.theme = theme

	var display_font := LabUITheme.make_display_font()
	var body_font := LabUITheme.make_body_font()
	var touch := LabUITheme.is_touch()

	_card_panel.add_theme_stylebox_override("panel", LabUITheme.make_panel_style(Color(0.07, 0.10, 0.16, 0.90), LabUITheme.COL_BRASS, 16, 2, 28, 22))
	_portrait_frame.add_theme_stylebox_override("panel", LabUITheme.make_panel_style(Color(0.11, 0.16, 0.24, 0.95), LabUITheme.COL_BRASS_BRIGHT, 14, 3, 6, 6))

	_title_lbl.add_theme_font_override("font", display_font)
	_title_lbl.add_theme_font_size_override("font_size", 46 if not touch else 42)
	_title_lbl.add_theme_color_override("font_color", LabUITheme.COL_BRASS_BRIGHT)
	_title_lbl.add_theme_constant_override("outline_size", 4)
	_title_lbl.add_theme_color_override("font_outline_color", Color(0.03, 0.05, 0.09, 0.95))

	_subtitle_lbl.add_theme_font_override("font", body_font)
	_subtitle_lbl.add_theme_font_size_override("font_size", 18 if not touch else 20)
	_subtitle_lbl.add_theme_color_override("font_color", LabUITheme.COL_TEXT_MUTED)

	_play_btn.add_theme_stylebox_override("normal", LabUITheme.make_button_style(Color(0.17, 0.36, 0.30, 0.96), LabUITheme.COL_SUCCESS, 10, 22, 12))
	_play_btn.add_theme_stylebox_override("hover", LabUITheme.make_button_style(Color(0.22, 0.46, 0.38, 0.98), Color(0.55, 1.0, 0.75, 1.0), 10, 22, 12))
	_play_btn.add_theme_font_size_override("font_size", 24 if touch else 20)
	_play_btn.custom_minimum_size = Vector2(200, 62 if touch else 50)

	_sandbox_btn.add_theme_stylebox_override("normal", LabUITheme.make_button_style(Color(0.15, 0.24, 0.38, 0.96), LabUITheme.COL_CYAN_GLOW, 10, 22, 12))
	_sandbox_btn.add_theme_stylebox_override("hover", LabUITheme.make_button_style(Color(0.21, 0.33, 0.50, 0.98), Color(0.68, 0.94, 1.0, 1.0), 10, 22, 12))
	_sandbox_btn.add_theme_font_size_override("font_size", 24 if touch else 20)
	_sandbox_btn.custom_minimum_size = Vector2(200, 62 if touch else 50)

	_play_btn.pressed.connect(_on_play_pressed)
	_sandbox_btn.pressed.connect(_on_sandbox_pressed)
	GameState.progress_changed.connect(_rebuild_level_buttons)

	_rebuild_level_buttons()

func _rebuild_level_buttons() -> void:
	for child in _level_row.get_children():
		child.queue_free()

	var done_count := GameState.completed_levels.size()
	_progress_lbl.text = "Optician Bench Puzzles  •  %d / %d Solved" % [done_count, GameState.levels.size()]
	_progress_lbl.add_theme_color_override("font_color", LabUITheme.COL_TEXT_MUTED)

	var touch := LabUITheme.is_touch()
	for i in range(GameState.levels.size()):
		var lvl: Dictionary = GameState.levels[i]
		var solved := GameState.completed_levels.has(i)
		var btn := Button.new()
		btn.text = ("✓ %d" % (i + 1)) if solved else ("%d" % (i + 1))
		btn.tooltip_text = str(lvl["title"])
		btn.focus_mode = Control.FOCUS_NONE
		btn.custom_minimum_size = Vector2(72 if touch else 56, 56 if touch else 42)
		if solved:
			btn.add_theme_stylebox_override("normal", LabUITheme.make_button_style(Color(0.14, 0.30, 0.24, 0.95), LabUITheme.COL_SUCCESS, 8, 10, 6))
		btn.pressed.connect(_on_select_level.bind(i))
		_level_row.add_child(btn)

func _on_play_pressed() -> void:
	AudioManager.play_sfx("click")
	GameState.is_sandbox = false
	# Start first uncompleted level, or level 0 if all completed
	var target_idx := 0
	for i in range(GameState.levels.size()):
		if not GameState.completed_levels.has(i):
			target_idx = i
			break
	GameState.current_level_index = target_idx
	get_tree().change_scene_to_file("res://scenes/workbench.tscn")

func _on_sandbox_pressed() -> void:
	AudioManager.play_sfx("click")
	GameState.is_sandbox = true
	get_tree().change_scene_to_file("res://scenes/workbench.tscn")

func _on_select_level(idx: int) -> void:
	AudioManager.play_sfx("click")
	GameState.is_sandbox = false
	GameState.current_level_index = idx
	get_tree().change_scene_to_file("res://scenes/workbench.tscn")
