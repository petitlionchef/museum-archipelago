"""Render the map avatar from the saved Vanessa sculpture."""
from pathlib import Path

import bpy
from mathutils import Vector

scene = bpy.context.scene

def aim(obj, point):
    obj.rotation_euler = (Vector(point) - obj.location).to_track_quat('-Z', 'Y').to_euler()

def light(name, position, power, size):
    data = bpy.data.lights.new(name, 'AREA')
    data.energy = power
    data.shape = 'DISK'
    data.size = size
    obj = bpy.data.objects.new(name, data)
    scene.collection.objects.link(obj)
    obj.location = position
    aim(obj, (0, 0, 1.3))

camera = bpy.data.objects.new('Avatar camera', bpy.data.cameras.new('Avatar camera'))
scene.collection.objects.link(camera)
camera.location = (-.16, -3, 1.42)
aim(camera, (0, 0, 1.32))
camera.data.type = 'ORTHO'
camera.data.ortho_scale = .67
scene.camera = camera

light('Key', (-2, -3, 3.4), 350, 3)
light('Fill', (2, -2, 1.7), 115, 2)
light('Hair light', (1, 1, 3), 180, 2)

scene.render.engine = 'CYCLES'
scene.cycles.samples = 64
scene.cycles.use_denoising = False
for layer in scene.view_layers:
    layer.cycles.use_denoising = False
scene.render.film_transparent = True
scene.render.resolution_x = 256
scene.render.resolution_y = 256
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGBA'
scene.render.filepath = str(Path(__file__).resolve().parent / 'dist/map/vanessa-avatar.png')
bpy.ops.render.render(write_still=True)
