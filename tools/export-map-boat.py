"""Export a lighter map version of the editable Blender boat."""
from pathlib import Path

import bpy

bpy.ops.object.select_all(action='DESELECT')
for obj in bpy.data.collections['Archipelago launch'].objects:
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    if obj.type == 'CURVE':
        obj.data.resolution_u = 4
        obj.data.bevel_resolution = 1
    for modifier in list(obj.modifiers):
        if modifier.type == 'SUBSURF':
            modifier.levels = 1
            modifier.render_levels = 1
        if modifier.type == 'BEVEL':
            if obj.name == 'Carved hollow hull':
                obj.modifiers.remove(modifier)
            else:
                modifier.segments = 1
    if obj.name.startswith(('Brass oarlock', 'Bow towing eye')):
        obj.modifiers.new('Map detail', 'DECIMATE').ratio = .25

bpy.ops.object.convert(target='MESH')
output = Path(__file__).resolve().parents[1] / 'dist/map/rowing-boat.glb'
bpy.ops.export_scene.gltf(filepath=str(output), export_format='GLB', use_selection=True,
                          export_animations=False, export_cameras=False, export_lights=False)
