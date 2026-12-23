extends Control

## Title Screen for Stage Light Spectra:
## Features an animated top-down theater stage with sweeping live additive RGB light cones,
## crisp spectrum emblem, Grand Show, Flash Rehearsal, and Cue Select modal.

var _time: float = 0.0
var _beam_canvas: Control
var _cue_modal: PanelContainer
var _mute_btn: Button
var _records_lbl: Label


func _ready() -> void:
	theme = UITheme.build_theme()
	if is_instance_valid(PillowfortGamepad):
		PillowfortGamepad.clear_controls()

	_build_ui()
	GameData.mute_changed.connect(_on_mute_changed)
	_update_mute_label()


func _process(delta: float) -> void:
	_time += delta
	if is_instance_valid(_beam_canvas):
		_beam_canvas.queue_redraw()


func _build_ui() -> void:
	# Background theater stage image
	var bg := TextureRect.new()
	bg.texture = load("res://assets/backgrounds/theater_stage.png")
	bg.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	bg.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED
	bg.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	bg.modulate = Color(0.45, 0.43, 0.48, 1.0)
	bg.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(bg)

	# Animated additive RGB light cones sweeping across the dark stage
	_beam_canvas = Control.new()
	_beam_canvas.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	_beam_canvas.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var mat := CanvasItemMaterial.new()
	mat.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
	_beam_canvas.material = mat
	_beam_canvas.draw.connect(_draw_title_beams)
	add_child(_beam_canvas)

	# Safe-margin full-rect UI layer
	var margin := MarginContainer.new()
	margin.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	margin.add_theme_constant_override("margin_left", 24)
	margin.add_theme_constant_override("margin_right", 24)
	margin.add_theme_constant_override("margin_top", 20)
	margin.add_theme_constant_override("margin_bottom", 20)
	margin.mouse_filter = Control.MOUSE_FILTER_PASS
	add_child(margin)

	var root_vbox := VBoxContainer.new()
	root_vbox.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	root_vbox.size_flags_vertical = Control.SIZE_EXPAND_FILL
	root_vbox.mouse_filter = Control.MOUSE_FILTER_PASS
	margin.add_child(root_vbox)

	# Top utility row (kept right-aligned to stay clear of top-left Play menu)
	var top_bar := HBoxContainer.new()
	top_bar.alignment = BoxContainer.ALIGNMENT_END
	top_bar.mouse_filter = Control.MOUSE_FILTER_PASS
	root_vbox.add_child(top_bar)

	_mute_btn = Button.new()
	_mute_btn.text = "SOUND: ON"
	_mute_btn.focus_mode = Control.FOCUS_NONE
	if UITheme.is_touch():
		_mute_btn.custom_minimum_size = Vector2(120, 56)
	_mute_btn.pressed.connect(func():
		GameData.toggle_mute()
		GameData.play_sfx("button")
	)
	top_bar.add_child(_mute_btn)

	# Center hero card
	var center := CenterContainer.new()
	center.size_flags_vertical = Control.SIZE_EXPAND_FILL
	center.mouse_filter = Control.MOUSE_FILTER_PASS
	root_vbox.add_child(center)

	var card := PanelContainer.new()
	card.add_theme_stylebox_override("panel", UITheme.make_panel_style(Color(0.07, 0.065, 0.10, 0.88), UITheme.COL_BRASS, 14, 32, 26))
	card.custom_minimum_size = Vector2(560, 0)
	center.add_child(card)

	var cv := VBoxContainer.new()
	cv.add_theme_constant_override("separation", 14)
	cv.alignment = BoxContainer.ALIGNMENT_CENTER
	card.add_child(cv)

	# Spectrum emblem icon
	var icon_wrap := CenterContainer.new()
	cv.add_child(icon_wrap)
	var emblem := TextureRect.new()
	emblem.texture = load("res://assets/sprites/icon_spectrum.png")
	emblem.custom_minimum_size = Vector2(104, 104)
	emblem.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	emblem.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	icon_wrap.add_child(emblem)

	# Title
	var f_head: Font = load("res://assets/fonts/font_heading.tres")
	var title_lbl := Label.new()
	title_lbl.text = "STAGE LIGHT SPECTRA"
	title_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	title_lbl.add_theme_font_override("font", f_head)
	title_lbl.add_theme_font_size_override("font_size", 42)
	title_lbl.add_theme_color_override("font_color", Color(1.0, 0.94, 0.74, 1.0))
	title_lbl.add_theme_constant_override("outline_size", 4)
	title_lbl.add_theme_color_override("font_outline_color", Color(0, 0, 0, 0.9))
	cv.add_child(title_lbl)

	var sub_lbl := Label.new()
	sub_lbl.text = "Mix Additive RGB Spotlights & Subtractive CMY Glass Filters"
	sub_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	sub_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	sub_lbl.add_theme_color_override("font_color", Color(0.84, 0.86, 0.92, 1.0))
	cv.add_child(sub_lbl)

	# Action buttons
	var btn_row := HBoxContainer.new()
	btn_row.alignment = BoxContainer.ALIGNMENT_CENTER
	btn_row.add_theme_constant_override("separation", 14)
	cv.add_child(btn_row)

	var btn_min_h: float = 64.0 if UITheme.is_touch() else 48.0

	var play_btn := Button.new()
	play_btn.text = "GRAND SHOW"
	play_btn.custom_minimum_size = Vector2(180, btn_min_h)
	UITheme.style_primary_button(play_btn, UITheme.COL_BRASS)
	play_btn.pressed.connect(func():
		GameData.play_sfx("curtain_open")
		GameData.mode = "show"
		GameData.selected_cue_index = clampi(GameData.highest_cue_unlocked, 0, GameData.cues.size() - 1)
		get_tree().change_scene_to_file("res://scenes/game_scene.tscn")
	)
	btn_row.add_child(play_btn)

	var reh_btn := Button.new()
	reh_btn.text = "FLASH REHEARSAL"
	reh_btn.custom_minimum_size = Vector2(190, btn_min_h)
	UITheme.style_primary_button(reh_btn, Color(0.20, 0.65, 0.82))
	reh_btn.pressed.connect(func():
		GameData.play_sfx("button")
		GameData.mode = "rehearsal"
		get_tree().change_scene_to_file("res://scenes/game_scene.tscn")
	)
	btn_row.add_child(reh_btn)

	var select_btn := Button.new()
	select_btn.text = "CUE SELECT"
	select_btn.custom_minimum_size = Vector2(140, btn_min_h)
	select_btn.pressed.connect(func():
		GameData.play_sfx("button")
		_open_cue_modal()
	)
	btn_row.add_child(select_btn)

	# Records / Progress line
	_records_lbl = Label.new()
	_records_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_records_lbl.add_theme_color_override("font_color", Color(0.75, 0.72, 0.65, 1.0))
	_records_lbl.add_theme_font_size_override("font_size", 14)
	_refresh_records()
	cv.add_child(_records_lbl)

	# Bottom optical science quick legend
	var legend := PanelContainer.new()
	legend.add_theme_stylebox_override("panel", UITheme.make_panel_style(Color(0.06, 0.055, 0.09, 0.82), UITheme.COL_BRASS_DIM, 8, 16, 8))
	legend.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	root_vbox.add_child(legend)

	var leg_lbl := Label.new()
	leg_lbl.text = "RGB Light Adds:  R+G = Yellow  •  G+B = Cyan  •  R+B = Magenta  •  R+G+B = White   |   CMY Filters Subtract:  C blocks R  •  M blocks G  •  Y blocks B"
	leg_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	leg_lbl.add_theme_font_size_override("font_size", 13)
	leg_lbl.add_theme_color_override("font_color", Color(0.88, 0.84, 0.72, 0.95))
	legend.add_child(leg_lbl)

	_build_cue_select_modal()


func _refresh_records() -> void:
	var cleared: int = GameData.completed_cues.size()
	var total: int = GameData.cues.size()
	_records_lbl.text = "Show Cues Cleared: %d / %d   •   Best Flash Rehearsal: %d pts" % [cleared, total, GameData.best_rehearsal_score]


func _build_cue_select_modal() -> void:
	_cue_modal = PanelContainer.new()
	_cue_modal.visible = false
	_cue_modal.set_anchors_and_offsets_preset(Control.PRESET_CENTER)
	_cue_modal.add_theme_stylebox_override("panel", UITheme.make_panel_style(Color(0.07, 0.065, 0.10, 0.97), UITheme.COL_BRASS, 12, 24, 20))
	_cue_modal.custom_minimum_size = Vector2(680, 420)
	add_child(_cue_modal)

	var vb := VBoxContainer.new()
	vb.add_theme_constant_override("separation", 12)
	_cue_modal.add_child(vb)

	var head := HBoxContainer.new()
	vb.add_child(head)

	var ttl := Label.new()
	ttl.text = "SELECT STAGE CUE"
	ttl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	ttl.add_theme_font_override("font", load("res://assets/fonts/font_heading.tres"))
	ttl.add_theme_font_size_override("font_size", 24)
	ttl.add_theme_color_override("font_color", Color(1.0, 0.92, 0.65))
	head.add_child(ttl)

	var close_btn := Button.new()
	close_btn.text = "CLOSE"
	close_btn.pressed.connect(func():
		GameData.play_sfx("button")
		_cue_modal.visible = false
	)
	head.add_child(close_btn)

	var grid := GridContainer.new()
	grid.columns = 3
	grid.add_theme_constant_override("h_separation", 10)
	grid.add_theme_constant_override("v_separation", 10)
	grid.size_flags_vertical = Control.SIZE_EXPAND_FILL
	vb.add_child(grid)

	for i in range(GameData.cues.size()):
		var cue: Dictionary = GameData.cues[i]
		var btn := Button.new()
		var done: bool = GameData.completed_cues.has(i)
		var mark: String = " ✓" if done else ""
		btn.text = "Cue %d%s\n%s" % [i + 1, mark, str(cue["title"])]
		btn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		btn.custom_minimum_size = Vector2(190, 68)
		var idx_copy: int = i
		btn.pressed.connect(func():
			GameData.play_sfx("curtain_open")
			GameData.mode = "show"
			GameData.selected_cue_index = idx_copy
			get_tree().change_scene_to_file("res://scenes/game_scene.tscn")
		)
		grid.add_child(btn)


func _open_cue_modal() -> void:
	_cue_modal.visible = true
	_cue_modal.set_anchors_and_offsets_preset(Control.PRESET_CENTER)


func _draw_title_beams() -> void:
	var s := size
	var bases := [
		Vector2(s.x * 0.20, s.y * 1.02),
		Vector2(s.x * 0.50, s.y * 1.02),
		Vector2(s.x * 0.80, s.y * 1.02),
	]
	var cols := [
		Color(0.95, 0.14, 0.14, 0.24),
		Color(0.14, 0.92, 0.22, 0.24),
		Color(0.16, 0.36, 0.98, 0.24),
	]
	for i in range(3):
		var sweep: float = sin(_time * (0.7 + float(i) * 0.22) + float(i) * 2.0) * s.x * 0.16
		var tx: float = s.x * 0.50 + sweep + (float(i) - 1.0) * s.x * 0.08
		var poly := PackedVector2Array([
			bases[i] + Vector2(-24, 0),
			bases[i] + Vector2(24, 0),
			Vector2(tx + 170.0, -20.0),
			Vector2(tx - 170.0, -20.0),
		])
		_beam_canvas.draw_colored_polygon(poly, cols[i])


func _on_mute_changed(_is_muted: bool) -> void:
	_update_mute_label()


func _update_mute_label() -> void:
	if is_instance_valid(_mute_btn):
		_mute_btn.text = "SOUND: OFF" if GameData.muted else "SOUND: ON"
