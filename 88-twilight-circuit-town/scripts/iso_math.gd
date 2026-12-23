class_name IsoMath
extends RefCounted
## 2:1 Isometric grid coordinate conversion helpers.

const TILE_W := 104.0
const TILE_H := 52.0


static func grid_to_world(cell: Vector2, origin: Vector2) -> Vector2:
	return Vector2(
		origin.x + (cell.x - cell.y) * (TILE_W * 0.5),
		origin.y + (cell.x + cell.y) * (TILE_H * 0.5)
	)


static func world_to_grid_float(pos: Vector2, origin: Vector2) -> Vector2:
	var dx: float = pos.x - origin.x
	var dy: float = pos.y - origin.y
	var gx: float = (dx / (TILE_W * 0.5) + dy / (TILE_H * 0.5)) * 0.5
	var gy: float = (dy / (TILE_H * 0.5) - dx / (TILE_W * 0.5)) * 0.5
	return Vector2(gx, gy)


static func world_to_grid(pos: Vector2, origin: Vector2) -> Vector2i:
	var gf := world_to_grid_float(pos, origin)
	return Vector2i(roundi(gf.x), roundi(gf.y))


static func tile_diamond(center: Vector2, inset: float = 0.0) -> PackedVector2Array:
	var hw: float = maxf(4.0, TILE_W * 0.5 - inset)
	var hh: float = maxf(2.0, TILE_H * 0.5 - inset * 0.5)
	return PackedVector2Array([
		center + Vector2(0.0, -hh),
		center + Vector2(hw, 0.0),
		center + Vector2(0.0, hh),
		center + Vector2(-hw, 0.0),
	])


static func edge_key(a: Vector2i, b: Vector2i) -> String:
	if a.x < b.x or (a.x == b.x and a.y <= b.y):
		return "%d,%d|%d,%d" % [a.x, a.y, b.x, b.y]
	return "%d,%d|%d,%d" % [b.x, b.y, a.x, a.y]


static func are_adjacent(a: Vector2i, b: Vector2i) -> bool:
	return absi(a.x - b.x) + absi(a.y - b.y) == 1
