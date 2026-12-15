"""Run blender -b docs/art/spencer-and-sara.blend -P scripts/render-portrait.py.

Requires ImageMagick 7. Render both people together, then extract both corners
from each frame. Replace the still and sheets only after all renders succeed.
"""
from pathlib import Path
from subprocess import run
from tempfile import TemporaryDirectory

import bpy

scene = bpy.context.scene
output = Path(__file__).resolve().parents[1] / "public" / "images"
scene.objects["Heart"].hide_render = True
scene.render.use_persistent_data = True
scene.render.image_settings.file_format = "PNG"
scene.render.resolution_percentage = 100
assert (scene.render.resolution_x, scene.render.resolution_y) == (1200, 840)
assert (scene.frame_start, scene.frame_end) == (0, 72)


def render(path, frame):
    scene.frame_set(frame)
    scene.render.filepath = str(path)
    bpy.ops.render.render(write_still=True)


with TemporaryDirectory(dir=output.parents[1], prefix=".portrait-") as temp:
    work = Path(temp)
    still = work / "portrait.png"
    scene.render.use_border = False
    render(still, 0)
    run(["magick", still, "-quality", "85", work / "couple-portrait.webp"], check=True)

    # The Christmas hats need 120 extra rows above the heads. Shift the
    # camera by half that extension so all existing arm coordinates line up.
    for holiday, extra in [("Halloween", 0), ("Christmas", 120)]:
        props = bpy.data.collections[holiday]
        props.hide_render = False
        scene.render.resolution_y = 840 + extra
        scene.camera.data.shift_y = extra / (2 * scene.render.resolution_x)
        path = work / f"couple-{holiday.lower()}.png"
        render(path, 0)
        run(["magick", path, "-quality", "85", path.with_suffix(".webp")], check=True)
        props.hide_render = True
    scene.render.resolution_y = 840
    scene.camera.data.shift_y = 0

    for original in [still, work / "couple-halloween.png", work / "couple-christmas.png"]:
        name = "couple-portrait" if original == still else original.stem
        run(["magick", original, "-resize", "720", "-quality", "82",
             work / f"{name}-720.webp"], check=True)

    # The arm masks cover rows 440–839. Leave extra pixels for denoising.
    scene.render.use_border = True
    scene.render.use_crop_to_border = False
    scene.render.border_max_y = 0.5
    scene.cycles.samples = 12
    frames = [still]
    for index in range(1, scene.frame_end + 1):
        frame = work / f"{index}.png"
        render(frame, index)
        frames.append(frame)

    for person, left in [("spencer", 0), ("sara", 880)]:
        tiles = []
        for index, frame in enumerate(frames):
            tile = work / f"{person}-{index}.png"
            run(["magick", frame, "-crop", f"320x400+{left}+440", "+repage", tile], check=True)
            tiles.append(tile)
        # Fill the unused cells of the 9 × 9 sheet with the resting pose.
        tiles.extend([tiles[0]] * (81 - len(tiles)))
        rows = []
        for i in range(0, 81, 9):
            row = work / f"row-{i}.png"
            run(["magick", *tiles[i:i+9], "+append", row], check=True)
            rows.append(row)
        run(["magick", *rows, "-append", "-quality", "90",
             work / f"{person}-wave-grid.webp"], check=True)

    for image in work.glob("*.webp"):
        image.replace(output / image.name)
