class_name TreeProp
extends Node2D
## Cozy twilight park oak tree blocking a grid tile.

@export var grid_cell: Vector2i = Vector2i.ZERO


func _ready() -> void:
	var sp := Sprite2D.new()
	if ResourceLoader.exists("res://assets/sprites/twilight_tree.png"):
		sp.texture = load("res://assets/sprites/twilight_tree.png")
		var sc: float = 98.0 / 256.0
		sp.scale = Vector2(sc, sc)
		sp.offset = Vector2(0.0, -96.0)
	add_child(sp)
