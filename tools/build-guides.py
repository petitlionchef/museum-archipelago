"""Sculpt eight distinct articulated explorers for the museum map."""
from pathlib import Path
import math

import bpy

bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)


def mat(name, hex_color):
    def linear(i):
        c = int(hex_color[i:i + 2], 16) / 255
        return c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4
    material = bpy.data.materials.new(name)
    material.diffuse_color = (*[linear(i) for i in (0, 2, 4)], 1)
    material.use_nodes = True
    shader = material.node_tree.nodes['Principled BSDF']
    shader.inputs['Base Color'].default_value = material.diffuse_color
    shader.inputs['Roughness'].default_value = .81
    return material


def joint(name, parent=None, at=(0, 0, 0)):
    obj = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(obj)
    obj.parent = parent
    obj.location = at
    return obj


def oval(parent, name, at, size, material):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=10)
    obj = bpy.context.object
    obj.name = name
    obj.parent = parent
    obj.location = at
    obj.scale = size
    obj.data.materials.append(material)
    for face in obj.data.polygons:
        face.use_smooth = True
    return obj


def curve(parent, name, points, width, material):
    data = bpy.data.curves.new(name, 'CURVE')
    data.dimensions = '3D'
    data.resolution_u = 5
    data.bevel_resolution = 2
    data.bevel_depth = width
    spline = data.splines.new('BEZIER')
    spline.bezier_points.add(len(points) - 1)
    for point, position in zip(spline.bezier_points, points):
        point.co = position
        point.handle_left_type = point.handle_right_type = 'AUTO'
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    obj.parent = parent
    obj.data.materials.append(material)


eye_color = mat('Espresso eyes', '2B2220')
light = mat('Ivory highlights', 'FFF1DA')
shoes = mat('Brown walking shoes', '695349')
shoe_soles = mat('Sand soles', 'CFBDA0')


def explorer(name, skin_hex, cheek_hex, hair_hex, knit_hex, pants_hex, hairstyle, glasses=False):
    root = joint(name)
    pants = mat(name + ' trousers', pants_hex)
    skin = mat(name + ' skin', skin_hex)
    cheek = mat(name + ' cheeks', cheek_hex)
    hair = mat(name + ' hair', hair_hex)
    knit = mat(name + ' knit', knit_hex)
    oval(root, 'Soft knit pullover', (0, .008, .70), (.196, .135, .249), knit)
    oval(root, 'Crew neck', (0, 0, .906), (.106, .087, .048), knit)
    oval(root, 'Neck', (0, 0, .94), (.078, .071, .095), skin)
    oval(root, 'Trouser waistband', (0, .004, .50), (.168, .115, .117), pants)
    for side, sign in [('left', -1), ('right', 1)]:
        arm = joint(name + '-arm-' + side, root, (sign * .171, .006, .858))
        sleeve = oval(arm, 'Tapered sleeve', (sign * .047, .005, -.135), (.079, .077, .176), knit)
        sleeve.rotation_euler.y = -sign * .20
        oval(arm, 'Hand', (sign * .063, -.007, -.298), (.055, .051, .067), skin)
        leg = joint(name + '-leg-' + side, root, (sign * .087, .009, .52))
        oval(leg, 'Canvas trouser leg', (sign * .016, .009, -.207), (.079, .081, .223), pants)
        oval(leg, 'Rounded walking shoe', (sign * .021, -.053, -.432), (.083, .130, .070), shoes)
        oval(leg, 'Soft sole', (sign * .021, -.057, -.479), (.085, .132, .032), shoe_soles)
    head = joint(name + '-head', root, (0, .008, 1.145))
    oval(head, 'Sculpted oval face', (0, -.021, -.018), (.238, .194, .235), skin)
    oval(head, 'Hair cap', (0, .058, .088), (.244, .184, .203), hair)
    if hairstyle == 'curls':
        for x, y, z, radius in [(-.173, -.068, .167, .104), (-.070, -.099, .218, .107),
                                (.05, -.105, .229, .107), (.164, -.063, .171, .103),
                                (-.218, .013, .086, .083), (.216, .01, .103, .081),
                                (0, .12, .19, .12)]:
            oval(head, 'Soft curl', (x, y, z), (radius, radius * .83, radius * .90), hair)
    elif hairstyle == 'bob':
        lock = oval(head, 'Swept fringe', (-.055, -.126, .152), (.186, .084, .079), hair)
        lock.rotation_euler.y = -.26
        oval(head, 'Side-part wing', (.151, -.088, .137), (.093, .084, .083), hair).rotation_euler.y = .53
        oval(head, 'Back of short bob', (0, .100, -.028), (.218, .111, .180), hair)
        for sign in (-1, 1):
            oval(head, 'Tucked bob ends', (sign * .183, .067, -.109), (.068, .072, .107), hair)
    elif hairstyle == 'crop':
        for x in [-.145, -.05, .05, .145]:
            oval(head, 'Close-cropped texture', (x, -.07, .185), (.068, .082, .069), hair)
        oval(head, 'Short side fringe', (.125, -.136, .123), (.086, .052, .05), hair)
    elif hairstyle == 'bun':
        oval(head, 'High gathered bun', (0, .11, .302), (.132, .115, .118), hair)
        for sign in [-1, 1]:
            lock = oval(head, 'Center parted lock', (sign * .095, -.12, .158), (.13, .055, .066), hair)
            lock.rotation_euler.y = sign * -.22
    elif hairstyle == 'waves':
        oval(head, 'Shoulder-length back hair', (0, .107, -.12), (.235, .105, .26), hair)
        for sign in [-1, 1]:
            for i in range(3):
                oval(head, 'Wavy side lock', (sign * (.205 + .015 * (i % 2)), .012, .055 - i * .125),
                     (.075, .094, .103), hair)
        oval(head, 'Broad side fringe', (-.07, -.13, .151), (.165, .064, .067), hair).rotation_euler.y = -.25
    elif hairstyle == 'ponytail':
        oval(head, 'Ponytail tie', (.14, .20, .11), (.065, .062, .064), knit)
        oval(head, 'High ponytail', (.19, .22, -.01), (.115, .105, .225), hair).rotation_euler.y = -.28
        for x in [-.13, -.045, .045, .13]:
            oval(head, 'Straight fringe', (x, -.133, .132), (.063, .05, .072), hair)
    elif hairstyle == 'sidepart':
        oval(head, 'Swept short hair', (-.06, -.095, .204), (.205, .102, .089), hair).rotation_euler.y = -.18
        oval(head, 'Side-part lock', (.17, -.055, .134), (.072, .079, .108), hair)
        oval(head, 'Neat nape', (0, .127, -.025), (.187, .062, .12), hair)
    elif hairstyle == 'braids':
        for sign in [-1, 1]:
            oval(head, 'Parted fringe', (sign * .095, -.123, .153), (.12, .058, .062), hair)
            for i in range(4):
                oval(head, 'Braided section', (sign * (.22 + .01 * (i % 2)), .035, -.06 - i * .085),
                     (.055, .064, .063), hair)
            oval(head, 'Braid tie', (sign * .23, .035, -.335), (.058, .065, .025), knit)
    for side, sign in [('left', -1), ('right', 1)]:
        oval(head, 'Ear', (sign * .222, -.004, -.016), (.048, .053, .067), skin)
        oval(head, 'Cheek', (sign * .139, -.169, -.089), (.042, .021, .017), cheek)
        eye = joint(name + '-eye-' + side, head, (sign * .083, -.201, .005))
        oval(eye, 'Eye', (0, 0, 0), (.029, .017, .036), eye_color)
        oval(eye, 'Catchlight', (-.008, -.013, .012), (.008, .006, .008), light)
        curve(head, 'Rounded brow', [(sign * .054, -.198, .062), (sign * .082, -.199, .071),
                                      (sign * .111, -.189, .063)], .006, hair)
    if glasses:
        for sign in [-1, 1]:
            points = [(sign * .083 + .055 * math.cos(i * math.tau / 12),
                       -.225, .008 + .052 * math.sin(i * math.tau / 12))
                      for i in range(13)]
            curve(head, 'Round glasses', points, .007, eye_color)
        curve(head, 'Glasses bridge', [(-.027, -.228, .01), (0, -.232, .02), (.027, -.228, .01)], .006, eye_color)
    oval(head, 'Rounded nose', (0, -.212, -.055), (.030, .027, .023), skin)
    curve(head, 'Small smile', [(-.045, -.187, -.119), (0, -.197, -.133), (.045, -.187, -.119)],
          .006, eye_color)


# Appearance combinations distinguish guides without assigning a trait or finding to a body type.
profiles = [
    ('choices', 'DFB38F', 'CE8F7E', '593A30', 'CAA15E', '667468', 'bob', False),
    ('play', 'A86F50', 'B77265', '302625', '74948A', '5D626E', 'curls', False),
    ('future', 'E9C5A4', 'D69A8B', 'A36C3C', '8797AD', '695E57', 'crop', True),
    ('accompaniment', 'C58D68', 'BF7D6B', '382A24', 'AB796B', '59665C', 'bun', False),
    ('access', 'F0D0AF', 'DCA498', 'BE9C68', '9A9E7A', '686B79', 'waves', False),
    ('feelings', 'B87B56', 'B27362', '252321', 'B69CB0', '625D52', 'ponytail', False),
    ('roles', 'D6A17A', 'C78D7D', '66504A', 'C0B29A', '657985', 'sidepart', True),
    ('character', '8C5E44', 'A16456', '282222', 'A8B5BC', '6B6958', 'braids', False),
]
for profile in profiles:
    explorer(*profile)
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.convert(target='MESH')
output = Path(__file__).resolve().parents[1] / 'dist/map/reading-guides.glb'
bpy.ops.export_scene.gltf(filepath=str(output), export_format='GLB', export_yup=True,
                          export_animations=False, export_cameras=False, export_lights=False)
