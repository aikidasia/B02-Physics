class_name TowerPhysics
extends RefCounted

## Deterministic architectural Center-of-Mass & tipping-threshold solver for Martian Sky Towers.
## Coordinates use Godot 2D convention: +X is right, +Y is down (so higher elevation = smaller Y).

const MIN_SUPPORT_OVERLAP_PX: float = 14.0
const PAD_TOLERANCE_Y: float = 3.0


## Computes where a dropped pod at horizontal center `drop_x` will come to rest.
## Returns:
##   {
##     "valid": bool,           # true if it hits the launchpad or an existing pod
##     "land_y": float,         # bottom-edge Y where the pod settles
##     "on_pad": bool,          # true if resting directly on the Martian launchpad
##     "support_left": float,   # leftmost contact X with supporting surface
##     "support_right": float,  # rightmost contact X with supporting surface
##     "supporters": Array,     # list of pod indices supporting this pod
##   }
static func find_landing_result(
	drop_x: float,
	pod_def: Dictionary,
	flipped: bool,
	placed_pods: Array,
	pad_y: float,
	pad_left: float,
	pad_right: float
) -> Dictionary:
	var half_w: float = float(pod_def["width"]) * 0.5
	var p_left: float = drop_x - half_w
	var p_right: float = drop_x + half_w

	# Start with the launchpad as the lowest possible supporting surface.
	var best_y: float = pad_y
	var on_pad: bool = false
	var pad_overlap_l: float = maxf(p_left, pad_left)
	var pad_overlap_r: float = minf(p_right, pad_right)
	var valid: bool = (pad_overlap_r - pad_overlap_l) >= MIN_SUPPORT_OVERLAP_PX
	var sup_l: float = pad_overlap_l
	var sup_r: float = pad_overlap_r
	var supporters: Array = []

	if valid:
		on_pad = true

	# Check all placed pods' flat roof segments (handles rectangular pods and L-shaped two-tier roofs).
	for i in range(placed_pods.size()):
		var p = placed_pods[i]
		var segs: Array[Dictionary] = GameState.get_roof_segments(p.pod_def, p.flipped)
		for seg in segs:
			var seg_l: float = p.position.x + float(seg["x_min"])
			var seg_r: float = p.position.x + float(seg["x_max"])
			var seg_y: float = p.position.y - float(seg["height"])
			var ov_l: float = maxf(p_left, seg_l)
			var ov_r: float = minf(p_right, seg_r)
			if (ov_r - ov_l) >= MIN_SUPPORT_OVERLAP_PX:
				if not valid or seg_y < best_y - 2.0:
					valid = true
					on_pad = false
					best_y = seg_y
					sup_l = ov_l
					sup_r = ov_r
					supporters = [i]
				elif absf(seg_y - best_y) <= 2.0 and not on_pad:
					sup_l = minf(sup_l, ov_l)
					sup_r = maxf(sup_r, ov_r)
					if not supporters.has(i):
						supporters.append(i)

	# Ensure the new pod doesn't clip horizontally into another tall pod beside it on the same tier
	# (e.g., if landing on the low corridor of an L-module next to its tall tower).
	if valid and not on_pad:
		for i in range(placed_pods.size()):
			var p = placed_pods[i]
			var segs: Array[Dictionary] = GameState.get_roof_segments(p.pod_def, p.flipped)
			for seg in segs:
				var seg_l: float = p.position.x + float(seg["x_min"])
				var seg_r: float = p.position.x + float(seg["x_max"])
				var seg_y: float = p.position.y - float(seg["height"])
				# If another segment rises strictly above our landing Y and overlaps horizontally,
				# we would hit that taller roof first!
				if seg_y < best_y - 2.0:
					var ov_l: float = maxf(p_left + 4.0, seg_l)
					var ov_r: float = minf(p_right - 4.0, seg_r)
					if (ov_r - ov_l) >= 6.0:
						best_y = seg_y
						sup_l = ov_l
						sup_r = ov_r
						supporters = [i]

	return {
		"valid": valid,
		"land_y": best_y,
		"on_pad": on_pad,
		"support_left": sup_l,
		"support_right": sup_r,
		"supporters": supporters,
	}


## Evaluates Center of Mass and stability for a list of pod descriptors:
## Each entry can be a PodModule node OR a lightweight Dictionary with:
##   {"position": Vector2, "pod_def": Dictionary, "flipped": bool, "support_left": float, "support_right": float, "on_pad": bool}
## `seismic_accel_g` is lateral seismic ground acceleration in g-units (negative pushes effective plumb left, positive pushes right).
static func evaluate_stability(
	pods: Array,
	pad_y: float,
	pad_left: float,
	pad_right: float,
	seismic_accel_g: float = 0.0
) -> Dictionary:
	if pods.is_empty():
		var center_x: float = (pad_left + pad_right) * 0.5
		return {
			"stable": true,
			"tip_direction": 0,
			"pivot_point": Vector2(center_x, pad_y),
			"margin_ratio": 1.0,
			"overshoot_px": 0.0,
			"reason": "",
			"base_left": pad_left,
			"base_right": pad_right,
			"com": Vector2(center_x, pad_y - 30.0),
			"effective_com_x": center_x,
			"total_mass": 0.0,
			"tower_top_y": pad_y,
			"height_m": 0.0,
			"unstable_from_index": -1,
		}

	var total_mass: float = 0.0
	var weighted_pos := Vector2.ZERO
	var base_left: float = INF
	var base_right: float = -INF
	var tower_top_y: float = pad_y

	for p in pods:
		var pos: Vector2 = p.position if p is Node else p["position"]
		var pdef: Dictionary = p.pod_def if p is Node else p["pod_def"]
		var flp: bool = p.flipped if p is Node else p["flipped"]
		var on_pad: bool = p.on_pad if p is Node else p["on_pad"]
		var mass: float = float(pdef["mass"])
		var com_world: Vector2 = pos + GameState.get_com_offset(pdef, flp)
		total_mass += mass
		weighted_pos += com_world * mass

		var top_y: float = pos.y - float(pdef["height"])
		if top_y < tower_top_y:
			tower_top_y = top_y

		if on_pad or absf(pos.y - pad_y) <= PAD_TOLERANCE_Y:
			var half_w: float = float(pdef["width"]) * 0.5
			var bl: float = maxf(pos.x - half_w, pad_left)
			var br: float = minf(pos.x + half_w, pad_right)
			base_left = minf(base_left, bl)
			base_right = maxf(base_right, br)

	if base_left == INF or base_right == -INF:
		base_left = pad_left
		base_right = pad_right

	var com: Vector2 = weighted_pos / maxf(total_mass, 0.001)
	var com_height_px: float = maxf(0.0, pad_y - com.y)
	# Lateral seismic deflection scales with Center-of-Mass height!
	# Lowering CoM with heavy ballast pods directly shrinks deflection.
	var seismic_shift_px: float = seismic_accel_g * com_height_px
	var effective_com_x: float = com.x + seismic_shift_px

	var base_half_w: float = maxf(1.0, (base_right - base_left) * 0.5)
	var dist_left: float = effective_com_x - base_left
	var dist_right: float = base_right - effective_com_x
	var min_edge_dist: float = minf(dist_left, dist_right)
	var margin_ratio: float = min_edge_dist / base_half_w

	var height_m: float = maxf(0.0, (pad_y - tower_top_y) / GameState.PIXELS_PER_METER)

	# 1. Check Global Base of Support first
	if effective_com_x < base_left:
		var over: float = base_left - effective_com_x
		var reason: String = "Combined CoM plumb line crossed %.0f px past the LEFT base edge!" % over
		if absf(seismic_accel_g) > 0.01:
			reason = "Seismic tremor pushed the CoM plumb line %.0f px past the LEFT base edge! Lower CoM with Ballast or widen the base." % over
		return {
			"stable": false,
			"tip_direction": -1,
			"pivot_point": Vector2(base_left, pad_y),
			"margin_ratio": margin_ratio,
			"overshoot_px": over,
			"reason": reason,
			"base_left": base_left,
			"base_right": base_right,
			"com": com,
			"effective_com_x": effective_com_x,
			"total_mass": total_mass,
			"tower_top_y": tower_top_y,
			"height_m": height_m,
			"unstable_from_index": 0,
		}
	elif effective_com_x > base_right:
		var over: float = effective_com_x - base_right
		var reason: String = "Combined CoM plumb line crossed %.0f px past the RIGHT base edge!" % over
		if absf(seismic_accel_g) > 0.01:
			reason = "Seismic tremor pushed the CoM plumb line %.0f px past the RIGHT base edge! Lower CoM with Ballast or widen the base." % over
		return {
			"stable": false,
			"tip_direction": 1,
			"pivot_point": Vector2(base_right, pad_y),
			"margin_ratio": margin_ratio,
			"overshoot_px": over,
			"reason": reason,
			"base_left": base_left,
			"base_right": base_right,
			"com": com,
			"effective_com_x": effective_com_x,
			"total_mass": total_mass,
			"tower_top_y": tower_top_y,
			"height_m": height_m,
			"unstable_from_index": 0,
		}

	# 2. Check upper-tier overhang stability (any sub-stack resting on a narrower upper joint).
	# We check from top down: for each non-pad pod `k`, compute the combined CoM of pod `k` and
	# every pod strictly above it in the stack, and verify it falls inside pod `k`'s contact footprint.
	for k in range(pods.size() - 1, -1, -1):
		var pk = pods[k]
		var pk_on_pad: bool = pk.on_pad if pk is Node else pk["on_pad"]
		if pk_on_pad:
			continue
		var pk_pos: Vector2 = pk.position if pk is Node else pk["position"]
		var pk_sup_l: float = pk.support_left if pk is Node else pk["support_left"]
		var pk_sup_r: float = pk.support_right if pk is Node else pk["support_right"]

		var sub_mass: float = 0.0
		var sub_wpos := Vector2.ZERO
		for j in range(k, pods.size()):
			var pj = pods[j]
			var pj_pos: Vector2 = pj.position if pj is Node else pj["position"]
			var pj_on_pad: bool = pj.on_pad if pj is Node else pj["on_pad"]
			if j > k and (pj_on_pad or pj_pos.y > pk_pos.y + 4.0):
				continue
			var pj_def: Dictionary = pj.pod_def if pj is Node else pj["pod_def"]
			var pj_flp: bool = pj.flipped if pj is Node else pj["flipped"]
			var m: float = float(pj_def["mass"])
			sub_mass += m
			sub_wpos += (pj_pos + GameState.get_com_offset(pj_def, pj_flp)) * m

		if sub_mass <= 0.001:
			continue
		var sub_com: Vector2 = sub_wpos / sub_mass
		var sub_h: float = maxf(0.0, pk_pos.y - sub_com.y)
		var sub_eff_x: float = sub_com.x + seismic_accel_g * sub_h
		# Give a slight 6px forgiveness margin on upper joints so dramatic base-CoM play shines
		var joint_margin: float = 6.0
		if sub_eff_x < pk_sup_l - joint_margin:
			var over: float = pk_sup_l - sub_eff_x
			return {
				"stable": false,
				"tip_direction": -1,
				"pivot_point": Vector2(pk_sup_l, pk_pos.y),
				"margin_ratio": -0.1,
				"overshoot_px": over,
				"reason": "Upper module overhang tipped LEFT! Its local Center of Mass missed the supporting roof by %.0f px." % over,
				"base_left": base_left,
				"base_right": base_right,
				"com": com,
				"effective_com_x": effective_com_x,
				"total_mass": total_mass,
				"tower_top_y": tower_top_y,
				"height_m": height_m,
				"unstable_from_index": k,
			}
		elif sub_eff_x > pk_sup_r + joint_margin:
			var over: float = sub_eff_x - pk_sup_r
			return {
				"stable": false,
				"tip_direction": 1,
				"pivot_point": Vector2(pk_sup_r, pk_pos.y),
				"margin_ratio": -0.1,
				"overshoot_px": over,
				"reason": "Upper module overhang tipped RIGHT! Its local Center of Mass missed the supporting roof by %.0f px." % over,
				"base_left": base_left,
				"base_right": base_right,
				"com": com,
				"effective_com_x": effective_com_x,
				"total_mass": total_mass,
				"tower_top_y": tower_top_y,
				"height_m": height_m,
				"unstable_from_index": k,
			}

	return {
		"stable": true,
		"tip_direction": 0,
		"pivot_point": Vector2(base_left if dist_left < dist_right else base_right, pad_y),
		"margin_ratio": margin_ratio,
		"overshoot_px": 0.0,
		"reason": "",
		"base_left": base_left,
		"base_right": base_right,
		"com": com,
		"effective_com_x": effective_com_x,
		"total_mass": total_mass,
		"tower_top_y": tower_top_y,
		"height_m": height_m,
		"unstable_from_index": -1,
	}
