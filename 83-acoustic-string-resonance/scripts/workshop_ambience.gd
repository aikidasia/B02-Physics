extends Node2D

var _motes: Array[Dictionary] = []
var _time: float = 0.0


func _ready() -> void:
	var rng := RandomNumberGenerator.new()
	rng.seed = 83083
	for i in range(42):
		_motes.append({
			"pos": Vector2(rng.randf_range(0.0, 1280.0), rng.randf_range(0.0, 720.0)),
			"vel": Vector2(rng.randf_range(6.0, 18.0), rng.randf_range(4.0, 14.0)),
			"radius": rng.randf_range(1.4, 3.6),
			"phase": rng.randf_range(0.0, TAU),
			"alpha": rng.randf_range(0.22, 0.58),
		})


func _process(delta: float) -> void:
	_time += delta
	var vp: Vector2 = get_viewport_rect().size
	var w: float = maxf(vp.x, 1280.0)
	var h: float = maxf(vp.y, 720.0)
	for m in _motes:
		var p: Vector2 = m["pos"]
		var v: Vector2 = m["vel"]
		p.x += (v.x + sin(_time * 0.7 + float(m["phase"])) * 5.0) * delta
		p.y += (v.y + cos(_time * 0.5 + float(m["phase"])) * 4.0) * delta
		if p.x > w + 16.0:
			p.x = -16.0
		if p.y > h + 16.0:
			p.y = -16.0
		m["pos"] = p
	queue_redraw()


func _draw() -> void:
	# Soft diagonal sunlit window beam glow
	var beam_pts := PackedVector2Array([
		Vector2(0.0, 0.0),
		Vector2(420.0, 0.0),
		Vector2(880.0, 720.0),
		Vector2(260.0, 720.0),
	])
	draw_colored_polygon(beam_pts, Color(1.0, 0.91, 0.62, 0.055))

	# Floating golden dust motes
	for m in _motes:
		var p: Vector2 = m["pos"]
		var r: float = float(m["radius"])
		var twinkle: float = 0.55 + 0.45 * sin(_time * 1.8 + float(m["phase"]))
		var a: float = float(m["alpha"]) * twinkle
		draw_circle(p, r * 2.1, Color(1.0, 0.92, 0.65, a * 0.28))
		draw_circle(p, r, Color(1.0, 0.96, 0.80, a))
