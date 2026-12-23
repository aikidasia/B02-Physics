extends Control

## Crisp custom-drawn dual Color-Wheel Reference Widget:
## Left: Additive RGB Light Mixing Venn Diagram (R+G=Y, G+B=C, R+B=M, R+G+B=W)
## Right: Subtractive CMY Filter Absorption Chart (C blocks R, M blocks G, Y blocks B)

var active_rgb: Vector3 = Vector3.ZERO
var _font_bold: Font
var _font_mono: Font


func _ready() -> void:
	_font_bold = load("res://assets/fonts/font_heading.tres")
	_font_mono = load("res://assets/fonts/font_mono.tres")
	mouse_filter = Control.MOUSE_FILTER_IGNORE


func set_active_rgb(rgb: Vector3) -> void:
	if active_rgb != rgb:
		active_rgb = rgb
		queue_redraw()


func _draw() -> void:
	var rect := get_rect()
	var w: float = rect.size.x
	var h: float = rect.size.y
	if w < 40.0 or h < 40.0:
		return

	# Subtle divider between Additive (left) and Subtractive (right)
	var mid_x: float = w * 0.5
	draw_line(Vector2(mid_x, 8.0), Vector2(mid_x, h - 8.0), Color(0.55, 0.45, 0.25, 0.4), 1.5)

	# --- LEFT: ADDITIVE RGB VENN ---
	var cx: float = mid_x * 0.5
	var cy: float = h * 0.57
	var r: float = minf(mid_x * 0.25, h * 0.28)
	var off: float = r * 0.68

	var pos_r := Vector2(cx - off * 0.90, cy + off * 0.54)
	var pos_g := Vector2(cx, cy - off * 0.92)
	var pos_b := Vector2(cx + off * 0.90, cy + off * 0.54)

	# Header
	if _font_bold:
		draw_string(_font_bold, Vector2(8, 15), "ADDITIVE LIGHT (RGB)", HORIZONTAL_ALIGNMENT_CENTER, mid_x - 16, 12, Color(0.92, 0.82, 0.55, 1.0))
		draw_string(_font_bold, Vector2(mid_x + 8, 15), "CMY FILTERS (SUBTRACT)", HORIZONTAL_ALIGNMENT_CENTER, mid_x - 16, 12, Color(0.65, 0.88, 0.95, 1.0))

	# Draw translucent circles + explicit overlap highlights
	draw_circle(pos_r, r, Color(0.95, 0.14, 0.14, 0.62))
	draw_circle(pos_g, r, Color(0.14, 0.92, 0.22, 0.62))
	draw_circle(pos_b, r, Color(0.16, 0.36, 0.98, 0.62))

	# Secondary overlap discs
	var r_ov: float = r * 0.36
	var pos_y := (pos_r + pos_g) * 0.5 + Vector2(-2.0, -1.0)
	var pos_c := (pos_g + pos_b) * 0.5 + Vector2(2.0, -1.0)
	var pos_m := (pos_r + pos_b) * 0.5 + Vector2(0.0, 2.0)
	var pos_w := Vector2(cx, cy + off * 0.04)
	draw_circle(pos_y, r_ov, Color(0.98, 0.94, 0.16, 0.92)) # Yellow
	draw_circle(pos_c, r_ov, Color(0.16, 0.95, 0.98, 0.92)) # Cyan
	draw_circle(pos_m, r_ov, Color(0.96, 0.20, 0.92, 0.92)) # Magenta
	draw_circle(pos_w, r * 0.27, Color(1.0, 1.0, 1.0, 0.98)) # White

	# Crisp outlines
	draw_arc(pos_r, r, 0, TAU, 32, Color(1.0, 0.4, 0.4, 0.85), 1.5, true)
	draw_arc(pos_g, r, 0, TAU, 32, Color(0.4, 1.0, 0.5, 0.85), 1.5, true)
	draw_arc(pos_b, r, 0, TAU, 32, Color(0.45, 0.65, 1.0, 0.85), 1.5, true)

	if _font_mono:
		draw_string(_font_mono, pos_r + Vector2(-15, 11), "R", HORIZONTAL_ALIGNMENT_CENTER, 20, 10, Color.WHITE)
		draw_string(_font_mono, pos_g + Vector2(-10, -5), "G", HORIZONTAL_ALIGNMENT_CENTER, 20, 10, Color.WHITE)
		draw_string(_font_mono, pos_b + Vector2(-5, 11), "B", HORIZONTAL_ALIGNMENT_CENTER, 20, 10, Color.WHITE)
		draw_string(_font_mono, pos_y + Vector2(-10, 4), "Y", HORIZONTAL_ALIGNMENT_CENTER, 20, 9, Color(0.08, 0.08, 0.10))
		draw_string(_font_mono, pos_c + Vector2(-10, 4), "C", HORIZONTAL_ALIGNMENT_CENTER, 20, 9, Color(0.08, 0.08, 0.10))
		draw_string(_font_mono, pos_m + Vector2(-10, 4), "M", HORIZONTAL_ALIGNMENT_CENTER, 20, 9, Color.WHITE)
		draw_string(_font_mono, pos_w + Vector2(-10, 3), "W", HORIZONTAL_ALIGNMENT_CENTER, 20, 9, Color(0.08, 0.08, 0.10))

	# --- RIGHT: SUBTRACTIVE CMY CHART ---
	var rx: float = mid_x + 12.0
	var row_h: float = (h - 32.0) / 3.0
	var rows := [
		{"code": "C", "col": Color(0.12, 0.90, 0.96), "label": "Cyan blocks RED"},
		{"code": "M", "col": Color(0.96, 0.18, 0.86), "label": "Magenta blocks GRN"},
		{"code": "Y", "col": Color(0.98, 0.90, 0.16), "label": "Yellow blocks BLU"},
	]
	for i in range(rows.size()):
		var ry: float = 26.0 + float(i) * row_h + row_h * 0.5
		var item: Dictionary = rows[i]
		var chip_rect := Rect2(rx, ry - 9.0, 20.0, 18.0)
		draw_rect(chip_rect, item["col"], true)
		draw_rect(chip_rect, Color(1, 1, 1, 0.7), false, 1.2)
		if _font_mono:
			draw_string(_font_mono, Vector2(rx, ry + 4.0), str(item["code"]), HORIZONTAL_ALIGNMENT_CENTER, 20.0, 11, Color(0.06, 0.06, 0.08))
		if _font_bold:
			draw_string(_font_bold, Vector2(rx + 26.0, ry + 4.0), str(item["label"]), HORIZONTAL_ALIGNMENT_LEFT, mid_x - 40.0, 11, Color(0.92, 0.90, 0.86))
