class_name ResistorSwatch
extends Control

## Compact mini resistor color-code preview drawn inside Component Tray buttons.

var ohms: float = 100.0
var is_jumper: bool = false
var is_eraser: bool = false

func _ready() -> void:
	custom_minimum_size = Vector2(74, 24)
	mouse_filter = Control.MOUSE_FILTER_IGNORE

func _draw() -> void:
	var w := size.x
	var h := size.y
	var cy := h * 0.5

	if is_eraser:
		var cx := w * 0.5
		draw_line(Vector2(cx - 8, cy - 8), Vector2(cx + 8, cy + 8), Color(0.98, 0.42, 0.36), 3.0, true)
		draw_line(Vector2(cx + 8, cy - 8), Vector2(cx - 8, cy + 8), Color(0.98, 0.42, 0.36), 3.0, true)
		return

	if is_jumper:
		draw_line(Vector2(6, cy), Vector2(w - 6, cy), Color(0.10, 0.16, 0.22), 7.0, true)
		draw_line(Vector2(6, cy), Vector2(w - 6, cy), Color(0.24, 0.82, 0.96), 4.0, true)
		draw_circle(Vector2(6, cy), 3.0, Color(0.82, 0.86, 0.90))
		draw_circle(Vector2(w - 6, cy), 3.0, Color(0.82, 0.86, 0.90))
		return

	# Silver wire leads
	draw_line(Vector2(4, cy), Vector2(w - 4, cy), Color(0.78, 0.82, 0.86), 2.6, true)

	# Tan ceramic body
	var body_w := 42.0
	var body_h := 16.0
	var bx := (w - body_w) * 0.5
	var by := cy - body_h * 0.5
	var body_rect := Rect2(bx, by, body_w, body_h)
	draw_rect(body_rect, Color(0.84, 0.72, 0.52), true)
	draw_rect(body_rect, Color(0.16, 0.14, 0.12), false, 1.5)

	# 4 EIA color bands
	var bands := CircuitSolver.get_resistor_bands(ohms)
	var offsets := [7.0, 15.0, 23.0, 34.0]
	for i in range(4):
		var bw := 4.2 if i < 3 else 3.2
		var r := Rect2(bx + offsets[i] - bw * 0.5, by + 1.0, bw, body_h - 2.0)
		draw_rect(r, bands[i], true)
