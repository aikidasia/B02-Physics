class_name SpriteAnimLoader
extends RefCounted
## Loads video-generated frame sequence animations from res://assets/<anim>/ with animation.json metadata.


static func load_animation_into_frames(
	sf: SpriteFrames,
	anim_name: String,
	folder_name: String,
	fallback_png: String,
	default_fps: float = 10.0,
	loop: bool = true
) -> Dictionary:
	var meta := {
		"origin": Vector2(0.5, 1.0),
		"frame_size": Vector2(64, 64),
		"cycle_seconds": 0.8,
		"stride_heights": 0.9,
		"loaded_sequence": false,
	}
	var base_dir := "res://assets/%s" % folder_name
	var json_path := "%s/animation.json" % base_dir

	var fps: float = default_fps
	var frame_count: int = 0

	if FileAccess.file_exists(json_path):
		var raw_text := FileAccess.get_file_as_string(json_path)
		var parsed: Variant = JSON.parse_string(raw_text)
		if parsed is Dictionary:
			var d: Dictionary = parsed
			var orig: Variant = d.get("origin", null)
			if orig is Array and (orig as Array).size() >= 2:
				meta["origin"] = Vector2(float(orig[0]), float(orig[1]))
			var tsz: Variant = d.get("textureSize", null)
			if tsz is Array and (tsz as Array).size() >= 2:
				meta["frame_size"] = Vector2(float(tsz[0]), float(tsz[1]))
			if d.has("cycleSeconds"):
				meta["cycle_seconds"] = maxf(0.1, float(d["cycleSeconds"]))
			if d.has("strideHeights"):
				meta["stride_heights"] = maxf(0.2, float(d["strideHeights"]))
			if d.has("anims") and d["anims"] is Array and (d["anims"] as Array).size() > 0:
				var a0: Variant = d["anims"][0]
				if a0 is Dictionary:
					if (a0 as Dictionary).has("frameRate"):
						fps = maxf(1.0, float((a0 as Dictionary)["frameRate"]))
					if (a0 as Dictionary).has("frames") and (a0 as Dictionary)["frames"] is Array:
						frame_count = ((a0 as Dictionary)["frames"] as Array).size()

	if not sf.has_animation(anim_name):
		sf.add_animation(anim_name)
	sf.set_animation_speed(anim_name, fps)
	sf.set_animation_loop(anim_name, loop)

	var added := 0
	var max_probe := frame_count if frame_count > 0 else 64
	for i in range(max_probe):
		var frame_path := "%s/frame_%03d.png" % [base_dir, i]
		if ResourceLoader.exists(frame_path):
			var tex: Texture2D = load(frame_path)
			if tex != null:
				sf.add_frame(anim_name, tex)
				if added == 0:
					meta["frame_size"] = Vector2(tex.get_width(), tex.get_height())
				added += 1
		elif frame_count == 0 and added > 0:
			break

	if added > 0:
		meta["loaded_sequence"] = true
		return meta

	# Fallback to static in-game scale PNG if sequence isn't generated yet
	if ResourceLoader.exists(fallback_png):
		var ftex: Texture2D = load(fallback_png)
		if ftex != null:
			sf.add_frame(anim_name, ftex)
			meta["frame_size"] = Vector2(ftex.get_width(), ftex.get_height())
			meta["origin"] = Vector2(0.5, 0.96)
	return meta
