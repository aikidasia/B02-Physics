class_name ParrotNPC
extends Node2D
## The Mayor's Parrot perched atop the central lamppost, squawking helpful circuit hints.

@export var grid_cell: Vector2i = Vector2i(1, 0)

var _anim_sprite: AnimatedSprite2D
var _prompt_label: Label
var _squawk_tween: Tween


func _ready() -> void:
	_anim_sprite = AnimatedSprite2D.new()
	_anim_sprite.centered = false
	var sf := SpriteFrames.new()
	if sf.has_animation("default"):
		sf.remove_animation("default")
	var meta := SpriteAnimLoader.load_animation_into_frames(
		sf, "idle", "parrot_idle", "res://assets/parrot_idle.png", 8.0, true
	)
	_anim_sprite.sprite_frames = sf
	var orig: Vector2 = meta.get("origin", Vector2(0.5, 0.96))
	var fsz: Vector2 = meta.get("frame_size", Vector2(43.0, 84.0))
	_anim_sprite.offset = Vector2(-orig.x * fsz.x, -orig.y * fsz.y)
	add_child(_anim_sprite)
	_anim_sprite.play("idle")

	_prompt_label = Label.new()
	_prompt_label.text = "Mayor's Parrot (H)"
	_prompt_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_prompt_label.position = Vector2(-64.0, -96.0)
	_prompt_label.custom_minimum_size = Vector2(128.0, 20.0)
	_prompt_label.add_theme_font_override("font", UITheme.make_font(UITheme.DISPLAY_TTF))
	_prompt_label.add_theme_font_size_override("font_size", 13)
	_prompt_label.add_theme_color_override("font_color", Color(0.62, 0.96, 0.72))
	_prompt_label.add_theme_constant_override("outline_size", 3)
	_prompt_label.add_theme_color_override("font_outline_color", Color(0.04, 0.06, 0.10, 0.92))
	_prompt_label.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_prompt_label.z_index = 25
	add_child(_prompt_label)


func squawk_hop() -> void:
	if _squawk_tween != null and _squawk_tween.is_running():
		_squawk_tween.kill()
	_squawk_tween = create_tween()
	_squawk_tween.tween_property(_anim_sprite, "position:y", -10.0, 0.12).set_trans(Tween.TRANS_SINE)
	_squawk_tween.tween_property(_anim_sprite, "position:y", 0.0, 0.14).set_trans(Tween.TRANS_BOUNCE)
