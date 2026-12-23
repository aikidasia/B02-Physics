class_name OwlNPC
extends Node2D
## A sleepy owl that lands on street tiles during rolling fog and blocks wiring until gently shooed.

var grid_cell: Vector2i = Vector2i.ZERO
var is_shooed: bool = false

var _anim_sprite: AnimatedSprite2D
var _tag_label: Label


func _ready() -> void:
	_anim_sprite = AnimatedSprite2D.new()
	_anim_sprite.centered = false
	var sf := SpriteFrames.new()
	if sf.has_animation("default"):
		sf.remove_animation("default")
	var meta := SpriteAnimLoader.load_animation_into_frames(
		sf, "idle", "owl_idle", "res://assets/owl_idle.png", 8.0, true
	)
	_anim_sprite.sprite_frames = sf
	var orig: Vector2 = meta.get("origin", Vector2(0.5, 0.96))
	var fsz: Vector2 = meta.get("frame_size", Vector2(51.0, 54.0))
	_anim_sprite.offset = Vector2(-orig.x * fsz.x, -orig.y * fsz.y)
	add_child(_anim_sprite)
	_anim_sprite.play("idle")

	_tag_label = Label.new()
	_tag_label.text = "Sleepy Owl (E)"
	_tag_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_tag_label.position = Vector2(-56.0, -68.0)
	_tag_label.custom_minimum_size = Vector2(112.0, 18.0)
	_tag_label.add_theme_font_override("font", UITheme.make_font(UITheme.BODY_TTF))
	_tag_label.add_theme_font_size_override("font_size", 12)
	_tag_label.add_theme_color_override("font_color", Color(0.95, 0.86, 0.65))
	_tag_label.add_theme_constant_override("outline_size", 3)
	_tag_label.add_theme_color_override("font_outline_color", Color(0.04, 0.06, 0.10, 0.9))
	_tag_label.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_tag_label.z_index = 25
	add_child(_tag_label)


func shoo_away() -> void:
	if is_shooed:
		return
	is_shooed = true
	if _tag_label != null:
		_tag_label.visible = false
	var tw := create_tween().set_parallel(true)
	tw.tween_property(self, "position", position + Vector2(60.0, -90.0), 0.55).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN)
	tw.tween_property(self, "modulate:a", 0.0, 0.55)
	tw.chain().tween_callback(queue_free)
