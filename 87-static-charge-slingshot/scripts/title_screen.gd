extends Node2D

@onready var demo_field: Node2D = $DemoVectorField
@onready var pos_deco: Sprite2D = $DemoCharges/PosDeco
@onready var neg_deco: Sprite2D = $DemoCharges/NegDeco
@onready var ui_root: MarginContainer = $UILayer/MarginContainer
@onready var title_label: Label = $UILayer/MarginContainer/CenterBox/Card/VBox/TitleLabel
@onready var subtitle_label: Label = $UILayer/MarginContainer/CenterBox/Card/VBox/SubtitleLabel
@onready var formula_label: Label = $UILayer/MarginContainer/CenterBox/Card/VBox/FormulaLabel
@onready var play_btn: Button = $UILayer/MarginContainer/CenterBox/Card/VBox/PlayRow/PlayButton
@onready var mute_btn: Button = $UILayer/MarginContainer/CenterBox/Card/VBox/PlayRow/MuteButton
@onready var level_row: HBoxContainer = $UILayer/MarginContainer/CenterBox/Card/VBox/LevelRow
@onready var tip_label: Label = $UILayer/MarginContainer/CenterBox/Card/VBox/TipLabel

var _time: float = 0.0

func _ready() -> void:
	var touch := GameState.is_touch_device()
	ui_root.theme = GameState.get_ui_theme()

	title_label.add_theme_font_override("font", GameState.get_bold_font())
	title_label.add_theme_font_size_override("font_size", 46 if not touch else 48)
	title_label.add_theme_color_override("font_color", GameState.COLOR_CYAN)
	title_label.add_theme_constant_override("outline_size", 4)
	title_label.add_theme_color_override("font_outline_color", Color(0.02, 0.04, 0.1, 0.95))

	subtitle_label.add_theme_font_override("font", GameState.get_regular_font())
	subtitle_label.add_theme_font_size_override("font_size", 18 if not touch else 22)
	subtitle_label.add_theme_color_override("font_color", GameState.COLOR_TEXT)

	formula_label.add_theme_font_override("font", GameState.get_bold_font())
	formula_label.add_theme_font_size_override("font_size", 16 if not touch else 20)
	formula_label.add_theme_color_override("font_color", GameState.COLOR_MAGENTA)

	tip_label.add_theme_font_override("font", GameState.get_regular_font())
	tip_label.add_theme_font_size_override("font_size", 15 if not touch else 19)
	tip_label.add_theme_color_override("font_color", GameState.COLOR_TEXT_DIM)
	tip_label.text = (
		"Tap grid cells to toggle + / - charges, then tap Launch to slingshot the positive spark!"
		if touch else
		"Click grid cells to toggle + (repel) / - (attract) charges, then press Space or Launch!"
	)

	var play_sb := GameState.make_accent_button_style(GameState.COLOR_MAGENTA, Color(0.32, 0.06, 0.22, 0.96))
	var play_hover := GameState.make_accent_button_style(Color(1.0, 0.45, 0.78, 1.0), Color(0.45, 0.09, 0.30, 0.98))
	play_btn.add_theme_stylebox_override("normal", play_sb)
	play_btn.add_theme_stylebox_override("hover", play_hover)
	play_btn.add_theme_stylebox_override("pressed", play_hover)
	play_btn.add_theme_font_size_override("font_size", 24 if not touch else 28)
	play_btn.custom_minimum_size = Vector2(210, 54) if not touch else Vector2(240, 82)
	play_btn.focus_mode = Control.FOCUS_NONE
	play_btn.pressed.connect(_on_play_pressed)

	mute_btn.custom_minimum_size = Vector2(120, 54) if not touch else Vector2(140, 82)
	mute_btn.focus_mode = Control.FOCUS_NONE
	mute_btn.pressed.connect(_on_mute_pressed)
	_update_mute_text()

	_populate_level_buttons(touch)

	demo_field.show_grid = false
	demo_field.demo_mode = true
	_update_demo_dipole()

func _process(delta: float) -> void:
	_time += delta
	_update_demo_dipole()

func _update_demo_dipole() -> void:
	var center := Vector2(640.0, 360.0)
	var offset_x := 430.0
	var bob_y := sin(_time * 0.9) * 95.0
	var p_pos := center + Vector2(-offset_x, bob_y)
	var n_pos := center + Vector2(offset_x, -bob_y)
	pos_deco.position = p_pos
	neg_deco.position = n_pos
	demo_field.set_charges([
		{"pos": p_pos, "polarity": 1, "locked": false},
		{"pos": n_pos, "polarity": -1, "locked": false},
	])

func _populate_level_buttons(touch: bool) -> void:
	for child in level_row.get_children():
		child.queue_free()
	for i in range(GameState.LEVELS.size()):
		var lvl: Dictionary = GameState.LEVELS[i]
		var lvl_id: int = int(lvl["id"])
		var solved := GameState.is_level_completed(lvl_id)
		var btn := Button.new()
		btn.text = "L%d%s" % [lvl_id, " ★" if solved else ""]
		btn.tooltip_text = str(lvl["name"])
		btn.focus_mode = Control.FOCUS_NONE
		btn.custom_minimum_size = Vector2(88, 44) if not touch else Vector2(96, 82)
		if solved:
			btn.add_theme_stylebox_override("normal", GameState.make_accent_button_style(GameState.COLOR_GREEN, Color(0.05, 0.22, 0.16, 0.95)))
		var idx := i
		btn.pressed.connect(func() -> void:
			AudioManager.play_sfx("ui_click")
			GameState.current_level_index = idx
			get_tree().change_scene_to_file("res://scenes/game_board.tscn")
		)
		level_row.add_child(btn)

func _on_play_pressed() -> void:
	AudioManager.play_sfx("ui_click")
	get_tree().change_scene_to_file("res://scenes/game_board.tscn")

func _on_mute_pressed() -> void:
	AudioManager.toggle_mute()
	if not AudioManager.is_muted:
		AudioManager.play_sfx("ui_click")
	_update_mute_text()

func _update_mute_text() -> void:
	mute_btn.text = "SFX: OFF" if AudioManager.is_muted else "SFX: ON"
