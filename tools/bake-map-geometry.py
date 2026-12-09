"""Export the existing map layout's mesh library with Blender bevels and normals."""
import json
import math
import sys

import bmesh
import bpy

source, output = sys.argv[sys.argv.index('--') + 1:]
with open(source, encoding='utf-8') as file:
    meshes = json.load(file)

bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
clay = bpy.data.materials.new('Museum clay')
bevel_types = {'BoxGeometry', 'CylinderGeometry', 'ConeGeometry', 'ExtrudeGeometry'}
smooth_types = {'SphereGeometry', 'IcosahedronGeometry', 'TubeGeometry'}

for name, mesh in meshes.items():
    raw = iter(mesh['positions'])
    vertices = [(x, -z, y) for x, y, z in zip(raw, raw, raw)]
    indices = iter(mesh['indices'] or range(len(vertices)))
    faces = list(zip(indices, indices, indices))
    data = bpy.data.meshes.new(name)
    data.from_pydata(vertices, [], faces)
    data.update()
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    data.materials.append(clay)
    kind = mesh['kind']

    if kind in bevel_types:
        topology = bmesh.new()
        topology.from_mesh(data)
        bmesh.ops.remove_doubles(topology, verts=list(topology.verts), dist=.000001)
        bmesh.ops.dissolve_limit(topology, angle_limit=.0001, verts=list(topology.verts),
                                 edges=list(topology.edges))
        topology.to_mesh(data)
        topology.free()
        data.update()
        sizes = [max(axis) - min(axis) for axis in zip(*vertices)]
        width = min(.031, min(sizes) * .17)
        if width > .001:
            bevel = obj.modifiers.new('Clay edge', 'BEVEL')
            bevel.width = width
            bevel.segments = 2
            bevel.limit_method = 'ANGLE'
            bevel.angle_limit = math.radians(22)
            bevel.harden_normals = True
            obj.modifiers.new('Weighted normals', 'WEIGHTED_NORMAL')
    elif kind in smooth_types:
        for poly in data.polygons:
            poly.use_smooth = True
        if kind == 'IcosahedronGeometry' and max(abs(x) for point in vertices for x in point) >= .23:
            subdivision = obj.modifiers.new('Soft foliage', 'SUBSURF')
            subdivision.levels = 1

bpy.ops.export_scene.gltf(filepath=output, export_format='GLB', export_yup=True,
                          export_animations=False, export_cameras=False, export_lights=False)
