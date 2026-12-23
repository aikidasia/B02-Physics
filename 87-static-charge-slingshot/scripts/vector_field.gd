extends Node2D

# Renders the grid frame, animated 2D neon vector field (inverse-square Coulomb field),
# cell hover preview, and a brief dotted aim preview from the emitter.

var charges: Array = [] # Array of {"pos": Vector2, "polarity": int, "locked": bool}
var blocked_cells: Dictionary = {} # Vector2i -> String ("wall", "ground", "emitter", "goal")
var hover_cell: Vector2i = Vector2i(-1, -1)
var hover_next_polarity: int = 0 # +1, -1, 0 (clear)
var hover_can_edit: bool = false
var emitter_pos: Vector2 = Vector2.ZERO
var emitter_aim: Vector2 = Vector2.RIGHT
var preview_points: PackedVector2Array = PackedVector2Array()
var show_grid: bool = true
var demo_mode: bool = false

var _time: float = 0.0

func _process(delta: float) -> void:
	_time += delta
	queue_redraw()

func set_charges(new_charges: Array) -> void:
	charges = new_charges
	_recompute_preview()
	queue_redraw()

func set_emitter(pos: Vector2, aim: Vector2) -> void:
	emitter_pos = pos
	emitter_aim = aim.normalized()
	_recompute_preview()
	queue_redraw()

func _recompute_preview() -> void:
	preview_points.clear()
	if demo_mode or emitter_pos == Vector2.ZERO:
		return
	# Short ~0.42s dotted aim preview so players see immediate deflection without spoiling the puzzle
	var p := emitter_pos + emitter_aim * 28.0
	var v := emitter_aim * GameState.LAUNCH_SPEED
	var dt := 1.0 / 60.0
	var sub := 2
	var sdt := dt / float(sub)
	preview_points.append(p)
	for step in range(26):
		for _s in range(sub):
			var acc := Vector2.ZERO
			for c in charges:
				var cpos: Vector2 = c["pos"]
				var q: float = float(c["polarity"])
				var d := p - cpos
				var r2 := d.length_squared()
				var r := sqrt(r2) if r2 > 0.001 else 0.03
				var mag := GameState.K_COULOMB * q / (r2 + GameState.SOFTENING_EPS2)
				acc += (d / r) * mag
			v += acc * sdt
			v *= exp(-GameState.ORBIT_DECAY * sdt)
			if v.length() > GameState.MAX_SPEED:
				v = v.normalized() * GameState.MAX_SPEED
			p += v * sdt
		preview_points.append(p)

func _draw() -> void:
	var ox := GameState.GRID_ORIGIN.x
	var oy := GameState.GRID_ORIGIN.y
	var cell := GameState.CELL_SIZE
	var gw := float(GameState.GRID_COLS) * cell
	var gh := float(GameState.GRID_ROWS) * cell
	var board_rect := Rect2(ox, oy, gw, gh)

	if show_grid:
		# Subtle dark tint inside playfield so neon vector arrows pop crisply
		draw_rect(board_rect, Color(0.02, 0.035, 0.075, 0.42), true)

		# Subtle circuit grid lines
		var grid_col := Color(0.14, 0.48, 0.68, 0.16)
		for c in range(GameState.GRID_COLS + 1):
			var x := ox + float(c) * cell
			draw_line(Vector2(x, oy), Vector2(x, oy + gh), grid_col, 1.0)
		for r in range(GameState.GRID_ROWS + 1):
			var y := oy + float(r) * cell
			draw_line(Vector2(ox, y), Vector2(ox + gw, y), grid_col, 1.0)

		# Glowing board border frame
		draw_rect(board_rect.grow(2.0), Color(0.0, 0.85, 1.0, 0.22), false, 4.0)
		draw_rect(board_rect, Color(0.0, 0.92, 1.0, 0.72), false, 2.0)

	# Draw animated 2D neon vector field arrows
	_draw_vector_field(ox, oy, gw, gh)

	# Draw short dotted emitter aim preview
	if preview_points.size() >= 2 and not demo_mode:
		for i in range(preview_points.size() - 1):
			if i % 2 == 0:
				var alpha := lerpf(0.85, 0.12, float(i) / float(preview_points.size()))
				draw_line(preview_points[i], preview_points[i + 1], Color(1.0, 0.78, 0.32, alpha), 2.5, true)

	# Draw hover cell indicator
	if show_grid and GameState.is_inside_grid(hover_cell) and hover_can_edit:
		var hrect := Rect2(ox + float(hover_cell.x) * cell, oy + float(hover_cell.y) * cell, cell, cell)
		var pulse := 0.55 + 0.35 * sin(_time * 6.0)
		var hcol := GameState.COLOR_MAGENTA
		if hover_next_polarity == -1:
			hcol = GameState.COLOR_CYAN
		elif hover_next_polarity == 0:
			hcol = GameState.COLOR_AMBER
		draw_rect(hrect.grow(-2.0), Color(hcol.r, hcol.g, hcol.b, 0.14 * pulse), true)
		draw_rect(hrect.grow(-2.0), Color(hcol.r, hcol.g, hcol.b, 0.78 * pulse), false, 2.0)

		# Crisp corner brackets + next symbol preview
		var center := hrect.get_center()
		if hover_next_polarity == 1:
			draw_line(center + Vector2(-8, 0), center + Vector2(8, 0), Color(hcol.r, hcol.g, hcol.b, 0.85), 2.5)
			draw_line(center + Vector2(0, -8), center + Vector2(0, 8), Color(hcol.r, hcol.g, hcol.b, 0.85), 2.5)
		elif hover_next_polarity == -1:
			draw_line(center + Vector2(-8, 0), center + Vector2(8, 0), Color(hcol.r, hcol.g, hcol.b, 0.85), 2.5)

func _draw_vector_field(ox: float, oy: float, gw: float, gh: float) -> void:
	var step := 40.0 if demo_mode else 30.0
	var start_x := 40.0 if demo_mode else ox + 15.0
	var end_x := 1240.0 if demo_mode else ox + gw - 10.0
	var start_y := 40.0 if demo_mode else oy + 15.0
	var end_y := 680.0 if demo_mode else oy + gh - 10.0

	if charges.is_empty():
		# Calm ambient circuit grid pulse dots when no charges placed
		var y := start_y
		while y <= end_y:
			var x := start_x
			while x <= end_x:
				var wave := 0.5 + 0.5 * sin(_time * 1.8 + x * 0.015 + y * 0.015)
				draw_circle(Vector2(x, y), 1.6, Color(0.0, 0.88, 1.0, 0.12 + 0.10 * wave))
				x += step
			y += step
		return

	var y := start_y
	while y <= end_y:
		var x := start_x
		while x <= end_x:
			var pt := Vector2(x, y)
			var field := Vector2.ZERO
			var pos_weight := 0.0
			var neg_weight := 0.0
			var too_close := false

			for c in charges:
				var cpos: Vector2 = c["pos"]
				var q: float = float(c["polarity"])
				var d := pt - cpos
				var r2 := d.length_squared()
				if r2 < 484.0: # inside charge icon radius (22px)
					too_close = true
					break
				var r := sqrt(r2)
				var inv := GameState.K_COULOMB / (r2 + GameState.SOFTENING_EPS2)
				field += (d / r) * (inv * q)
				if q > 0.0:
					pos_weight += inv
				else:
					neg_weight += inv

			if not too_close:
				var mag := field.length()
				if mag > 8.0:
					var dir := field / mag
					# Logarithmic scaling so 1/r^2 gradient is vivid both near and far
					var strength := clampf(log(1.0 + mag * 0.0055) / 2.6, 0.14, 1.0)
					var total_w := pos_weight + neg_weight + 0.001
					var mix_t := clampf(pos_weight / total_w, 0.0, 1.0)
					var base_col := GameState.COLOR_CYAN.lerp(GameState.COLOR_MAGENTA, mix_t)

					# Flowing wave animation along field direction
					var flow_phase := fmod(_time * 2.2 - (pt.dot(dir) * 0.028), 1.0)
					if flow_phase < 0.0:
						flow_phase += 1.0
					var surge := 0.65 + 0.35 * sin(flow_phase * TAU)
					var drift := (flow_phase - 0.5) * 6.0 * strength

					var arrow_len := lerpf(8.0, 21.0, strength)
					var tail := pt + dir * (drift - arrow_len * 0.45)
					var tip := pt + dir * (drift + arrow_len * 0.55)
					var alpha := lerpf(0.16, 0.86, strength) * surge
					var col := Color(base_col.r, base_col.g, base_col.b, alpha)
					var width := lerpf(1.3, 2.3, strength)

					draw_line(tail, tip, col, width, true)
					# Crisp arrowhead
					var perp := Vector2(-dir.y, dir.x)
					var head_len := lerpf(3.5, 6.2, strength)
					var head_w := lerpf(2.2, 4.0, strength)
					var h1 := tip - dir * head_len + perp * head_w
					var h2 := tip - dir * head_len - perp * head_w
					draw_line(tip, h1, col, width, true)
					draw_line(tip, h2, col, width, true)
			x += step
		y += step
