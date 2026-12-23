extends Control
## Cozy twilight Title Screen & District Selector for Twilight Circuit Town.

var _theme: Theme


func _ready() -> void:
	_theme = UITheme.create_theme()
	theme = _theme
	_build_ui()


func _build_ui() -> void:
	var touch := UITheme.is_touch_device()
	var display_font := UITheme.make_font(UITheme.DISPLAY_TTF)
	var body_font := UITheme.make_font(UITheme.BODY_TTF)

	# Full-bleed twilight sky background
	var bg := TextureRect.new()
	bg.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	if ResourceLoader.exists("res://assets/backgrounds/twilight_sky.png"):
		bg.texture = load("res://assets/backgrounds/twilight_sky.png")
	bg.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	bg.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED
	add_child(bg)

	# Subtle warm vignette
	var tint := ColorRect.new()
	tint.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	tint.color = Color(0.05, 0.07, 0.14, 0.42)
	add_child(tint)

	var margin := MarginContainer.new()
	margin.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	margin.add_theme_constant_override("margin_left", 32)
	margin.add_theme_constant_override("margin_right", 32)
	margin.add_theme_constant_override("margin_top", 24)
	margin.add_theme_constant_override("margin_bottom", 24)
	add_child(margin)

	var center := CenterContainer.new()
	margin.add_child(center)

	var main_vb := VBoxContainer.new()
	main_vb.alignment = BoxContainer.ALIGNMENT_CENTER
	main_vb.add_theme_constant_override("separation", 18)
	center.add_child(main_vb)

	# Title Header + Cozy Diorama Preview Row
	var header_vb := VBoxContainer.new()
	header_vb.alignment = BoxContainer.ALIGNMENT_CENTER
	header_vb.add_theme_constant_override("separation", 6)
	main_vb.add_child(header_vb)

	var title_lbl := Label.new()
	title_lbl.text = "Twilight Circuit Town"
	title_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	title_lbl.add_theme_font_override("font", display_font)
	title_lbl.add_theme_font_size_override("font_size", 52 if not touch else 46)
	title_lbl.add_theme_color_override("font_color", UITheme.COL_TEXT_GOLD)
	title_lbl.add_theme_constant_override("outline_size", 6)
	title_lbl.add_theme_color_override("font_outline_color", Color(0.06, 0.05, 0.12, 0.95))
	header_vb.add_child(title_lbl)

	var sub_lbl := Label.new()
	sub_lbl.text = "Wire shops, streetlights & hospitals with copper cable — master Series vs. Parallel circuits!"
	sub_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	sub_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	sub_lbl.custom_minimum_size = Vector2(680.0, 0.0)
	sub_lbl.add_theme_font_override("font", body_font)
	sub_lbl.add_theme_font_size_override("font_size", 20 if touch else 17)
	sub_lbl.add_theme_color_override("font_color", UITheme.COL_TEXT_CREAM)
	sub_lbl.add_theme_constant_override("outline_size", 3)
	sub_lbl.add_theme_color_override("font_outline_color", Color(0.04, 0.05, 0.10, 0.9))
	header_vb.add_child(sub_lbl)

	# Charming miniature diorama preview strip
	var preview_hb := HBoxContainer.new()
	preview_hb.alignment = BoxContainer.ALIGNMENT_CENTER
	preview_hb.add_theme_constant_override("separation", 24)
	main_vb.add_child(preview_hb)
	_add_preview_sprite(preview_hb, "res://assets/sprites/electrician_base.png", Vector2(76, 96), false)
	_add_preview_sprite(preview_hb, "res://assets/sprites/battery_bank_states_2x1.png", Vector2(96, 96), true, 0)
	_add_preview_sprite(preview_hb, "res://assets/sprites/shop_states_2x1.png", Vector2(104, 96), true, 1)
	_add_preview_sprite(preview_hb, "res://assets/sprites/hospital_states_2x1.png", Vector2(104, 96), true, 1)
	_add_preview_sprite(preview_hb, "res://assets/sprites/mayor_parrot.png", Vector2(72, 96), false)

	# 3 Handcrafted District Cards
	var cards_hb := HBoxContainer.new()
	cards_hb.alignment = BoxContainer.ALIGNMENT_CENTER
	cards_hb.add_theme_constant_override("separation", 18)
	main_vb.add_child(cards_hb)

	var districts := [
		{
			"num": 1,
			"name": "District 1: Maple Lane",
			"desc": "Learn Parallel vs. Series wiring so every cozy shop glows at full 12V.",
			"badge": "16A Breaker",
		},
		{
			"num": 2,
			"name": "District 2: Mercy Square",
			"desc": "Protect the Town Hospital from bulb burnouts using independent parallel branches.",
			"badge": "20A Breaker | Burnouts",
		},
		{
			"num": 3,
			"name": "District 3: Foggy Harbor",
			"desc": "Balance current limits with series streetlight pairs through rolling fog & sleepy owls.",
			"badge": "22A Breaker | Fog & Owls",
		},
	]

	for d in districts:
		cards_hb.add_child(_make_district_card(d, display_font, body_font, touch))

	# Footer quick guide
	var foot_lbl := Label.new()
	foot_lbl.text = "Drag copper wires from the Battery Bank  •  WASD/Arrows or Click to walk  •  Click the Mayor's Parrot anytime for hints"
	foot_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	foot_lbl.add_theme_font_override("font", body_font)
	foot_lbl.add_theme_font_size_override("font_size", 15 if touch else 14)
	foot_lbl.add_theme_color_override("font_color", UITheme.COL_TEXT_MUTED)
	foot_lbl.add_theme_constant_override("outline_size", 3)
	foot_lbl.add_theme_color_override("font_outline_color", Color(0.04, 0.05, 0.10, 0.9))
	main_vb.add_child(foot_lbl)


func _add_preview_sprite(parent: Control, path: String, sz: Vector2, is_sheet: bool, frame_idx: int = 0) -> void:
	if not ResourceLoader.exists(path):
		return
	var tr := TextureRect.new()
	tr.custom_minimum_size = sz
	tr.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	tr.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	var tex: Texture2D = load(path)
	if is_sheet and tex != null:
		var at := AtlasTexture.new()
		at.atlas = tex
		var fw := tex.get_width() * 0.5
		at.region = Rect2(fw * float(frame_idx), 0.0, fw, float(tex.get_height()))
		tr.texture = at
	else:
		tr.texture = tex
	parent.add_child(tr)


func _make_district_card(d: Dictionary, display_font: Font, body_font: Font, touch: bool) -> Control:
	var num: int = int(d["num"])
	var done: bool = GameState.completed_districts.has(num)

	var card := PanelContainer.new()
	card.custom_minimum_size = Vector2(310.0, 220.0)
	card.add_theme_stylebox_override(
		"panel",
		UITheme.make_panel_style(
			UITheme.COL_BG_PANEL_WARM,
			UITheme.COL_BORDER_GOLD if done else UITheme.COL_BORDER_COPPER,
			14, 18, 16
		)
	)

	var vb := VBoxContainer.new()
	vb.add_theme_constant_override("separation", 8)
	card.add_child(vb)

	var name_lbl := Label.new()
	name_lbl.text = str(d["name"])
	name_lbl.add_theme_font_override("font", display_font)
	name_lbl.add_theme_font_size_override("font_size", 22 if touch else 20)
	name_lbl.add_theme_color_override("font_color", UITheme.COL_TEXT_GOLD)
	vb.add_child(name_lbl)

	var badge_lbl := Label.new()
	badge_lbl.text = ("%s  ★ Lit!" % str(d["badge"])) if done else str(d["badge"])
	badge_lbl.add_theme_font_override("font", body_font)
	badge_lbl.add_theme_font_size_override("font_size", 14 if touch else 13)
	badge_lbl.add_theme_color_override("font_color", Color(0.68, 0.95, 0.72) if done else Color(0.85, 0.75, 0.55))
	vb.add_child(badge_lbl)

	var desc_lbl := Label.new()
	desc_lbl.text = str(d["desc"])
	desc_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	desc_lbl.custom_minimum_size = Vector2(260.0, 64.0)
	desc_lbl.size_flags_vertical = Control.SIZE_EXPAND_FILL
	desc_lbl.add_theme_font_override("font", body_font)
	desc_lbl.add_theme_font_size_override("font_size", 16 if touch else 14)
	desc_lbl.add_theme_color_override("font_color", UITheme.COL_TEXT_CREAM)
	vb.add_child(desc_lbl)

	var play_btn := Button.new()
	play_btn.text = "Play Again" if done else "Start District"
	play_btn.focus_mode = Control.FOCUS_NONE
	UITheme.style_primary_button(play_btn)
	play_btn.pressed.connect(func() -> void:
		AudioManager.play_sfx("ui_click")
		get_tree().change_scene_to_file(GameState.get_district_scene_path(num))
	)
	vb.add_child(play_btn)

	return card
