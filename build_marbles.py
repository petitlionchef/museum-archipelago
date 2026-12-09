"""Build the Marbles island scenery in the map's coordinate system."""
from math import cos, pi, sin
from pathlib import Path
import sys

import bpy

island_name = sys.argv[sys.argv.index("--") + 1] if "--" in sys.argv else "marbles"

bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)

def material(name, color, roughness=.8):
    def linear(channel):
        n = int(channel, 16) / 255
        return n / 12.92 if n <= .04045 else ((n + .055) / 1.055) ** 2.4

    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*[linear(color[i:i + 2]) for i in (0, 2, 4)], 1)
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value = mat.diffuse_color
    shader.inputs['Roughness'].default_value = roughness
    return mat

cliff = material('Limestone cliff', 'A2A28D')
shelf = material('Sandstone shoulder', 'CBBB94')
lawn_colors = {'marbles': 'BAC19D', 'chicago': 'BCC09E', 'houston': 'B1BE9C',
               'stepping-stones': 'B9BD98', 'westchester': 'ADBD9C'}
grass = material('Sage lawn', lawn_colors[island_name])
pavers = [material(f'Limestone paving {i + 1}', color) for i, color in enumerate(('E7D4AB', 'EADABB', 'DDC9A1'))]
plaster = material('Ivory limewash', 'EFE1C6')
stone = material('Pale limestone', 'DDC499')
brick = material('Warm terracotta', 'BE7A61')
tile = material('Clay roof tile', '995745')
green_roof = material('Patinated zinc', '637B6D')
glass = material('Blue green glazing', '6C9894', .32)
glass_dark = material('Recessed blue green glazing', '3E6865', .34)
frame = material('Warm metal frames', 'F4E2C3', .49)
wood = material('Oiled cedar', 'A37550')
wood_light = material('Cedar edges', 'BE976D')
metal = material('Painted bronze', '687766', .6)
leaves = [material(f'Foliage {i + 1}', color) for i, color in enumerate(('859A6D', '9BAA7C', 'B0B786'))]
ochre = material('Ochre detail', 'D2A46E')

def xyz(x, y, z):
    return (x, -z, y)

def group(name):
    obj = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(obj)
    return obj

architecture = group('Museum')
grounds = group('Grounds')
parent = grounds

def finish(obj, name, mat, bevel=0, smooth=False):
    obj.name = name
    obj.parent = parent
    obj.data.materials.append(mat)
    if smooth:
        for face in obj.data.polygons:
            face.use_smooth = True
    if bevel:
        mod = obj.modifiers.new('Rounded edges', 'BEVEL')
        mod.width = bevel
        mod.segments = 2
        obj.modifiers.new('Corner normals', 'WEIGHTED_NORMAL')
    return obj

def box(name, pos, size, mat, bevel=.018):
    bpy.ops.mesh.primitive_cube_add(size=1, location=xyz(*pos))
    obj = bpy.context.object
    obj.dimensions = (size[0], size[2], size[1])
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return finish(obj, name, mat, bevel)

def column(name, pos, radius, depth, mat, bevel=.015, sides=16):
    bpy.ops.mesh.primitive_cylinder_add(vertices=sides, radius=radius, depth=depth, location=xyz(*pos))
    return finish(bpy.context.object, name, mat, bevel, True)

def canopy_cluster(pos, size, mat):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=1, location=xyz(*pos))
    obj = bpy.context.object
    obj.scale = (size[0], size[2], size[1])
    return finish(obj, 'Rounded foliage', mat, smooth=True)

def mesh(name, coordinates, faces, mat):
    data = bpy.data.meshes.new(name)
    data.from_pydata(coordinates, [], faces)
    data.update()
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    return finish(obj, name, mat)

segments = 32
phase = list(lawn_colors).index(island_name) * .67
outline = [1 + .036 * sin(3 * a + phase) + .018 * cos(7 * a - phase) for a in (i * 2 * pi / segments for i in range(segments))]

def rim(radius, height):
    return [(3.3 * radius * outline[i] * cos(a), 3.02 * radius * outline[i] * sin(a), height)
            for i, a in enumerate(j * 2 * pi / segments for j in range(segments))]

def band(name, sections, mat):
    vertices = [v for radius, y in sections for v in rim(radius, y)]
    faces = [(j * segments + i, j * segments + (i + 1) % segments,
              (j + 1) * segments + (i + 1) % segments, (j + 1) * segments + i)
             for j in range(len(sections) - 1) for i in range(segments)]
    mesh(name, vertices, faces, mat)

band('Carved island base', [(.86, -.46), (.94, -.34), (1.01, .55), (1.025, .62)], cliff)
band('Sandstone lip', [(1.025, .62), (1.035, .69), (1.016, .79), (.99, .865)], shelf)
floor = [v for n in range(1, 9) for v in rim(.99 * n / 8, .865)]
floor.append((0, 0, .865))
faces = [(len(floor) - 1, i, (i + 1) % segments) for i in range(segments)]
for n in range(7):
    for i in range(segments):
        a, b = n * segments + i, n * segments + (i + 1) % segments
        faces.extend(((a, a + segments, b + segments), (a, b + segments, b)))
mesh('Island lawn', floor, faces, grass)
if island_name != 'marbles':
    marker = rim(.961, .871) + rim(.981, .871)
    faces = []
    for i in range(segments):
        j = (i + 1) % segments
        faces.append((i, segments + i, segments + j, j))
    mesh('Route marker', marker, faces, ochre)

# Straight paving to the dock, flaring into an entrance court.
for row in range(10):
    z = .64 + row * .192
    cols = 6 if row < 6 else 4
    for i in range(cols):
        x = (i - (cols - 1) / 2) * .215
        box('Courtyard paver', (x, .867, z), (.207, .026, .184), pavers[(i * 7 + row * 3 + i * row) % 3], .006)

for i in range(7):
    box('Dock plank', (0, .585, 2.51 + .14 * i), (.64, .06, .128), wood_light if i % 2 else wood, .012)
for x in (-.34, .34):
    for z in (2.61, 3.34):
        column('Dock mooring post', (x, .39, z), .05, .68, wood, .008, 10)
        column('Dock post cap', (x, .736, z), .057, .04, wood_light, .008, 10)
for i in range(3):
    box('Dock stair', (0, .65 + i * .073, 2.47 - i * .12), (.66, .085, .15), stone, .01)

def bench(x, z):
    for side in (-.25, .25):
        box('Bench legs', (x + side, .973, z), (.052, .213, .25), metal)
        box('Bench back support', (x + side, 1.13, z - .12), (.04, .31, .04), metal)
    for offset in (-.08, 0, .08):
        box('Cedar seat slat', (x, 1.087, z + offset), (.65, .038, .071), wood_light, .01)
    for y in (1.22, 1.30):
        box('Cedar back slat', (x, y, z - .127), (.65, .061, .036), wood_light, .01)

def tree(x, z, height):
    column('Tree trunk', (x, .865 + height * .32, z), .045, height * .64, wood, .01, 10)
    for i, (dx, dy, dz, scale) in enumerate(((-.13, .73, 0, .31), (.13, .81, .07, .29), (0, .99, -.05, .30))):
        s = height * scale
        canopy_cluster((x + dx * height, .865 + height * dy, z + dz * height), (s, s * 1.12, s), leaves[i])

def planter(x, y, z, width):
    box('Terra cotta planter', (x, y + .095, z), (width, .19, .35), brick)
    box('Planter lip', (x, y + .18, z), (width + .035, .045, .38), brick)
    for i in range(3):
        canopy_cluster((x + (i - 1) * width * .28, y + .245, z + (i % 2) * .04), (.13, .16 + .025 * (i % 2), .12), leaves[i])

for x, z, h in [(-2.04, .18, 1.02), (-1.88, -1.73, 1.20), (2.20, -.86, 1.15), (1.63, 1.77, .86)]:
    tree(x + .12 * sin(z + phase), z + .10 * sin(x + phase), h)
bench(-1.21, 1.85)
bench(1.16, 1.96)
planter(-1.14, .865, 1.18, .55)
planter(1.27, .865, 1.0, .53)
planter(-1.67, .865, 2.27, .54)
for x in (-1.55, 1.70):
    column('Courtyard light post', (x, 1.17, .71), .022, .61, metal, .008, 10)
    column('Courtyard lantern', (x, 1.49, .71), .055, .105, ochre, .012, 12)
    column('Lantern cap', (x, 1.55, .71), .07, .035, metal, .008, 12)

parent = architecture

def window(x, y, z, width, height, mullion=True):
    box('Window surround', (x, y, z), (width + .07, height + .07, .062), frame)
    box('Glazed panel', (x, y, z + .034), (width, height, .028), glass, .012)
    box('Limestone sill', (x, y - height / 2, z + .062), (width + .10, .045, .14), stone, .01)
    if mullion:
        box('Window mullion', (x, y, z + .051), (.025, height, .023), frame, .006)

def marbles():
    # Three volumes keep the terracotta wing, central atrium and planted roof legible at map scale.
    box('West terracotta wing', (-1.00, 1.59, -.63), (1.25, 1.44, 1.78), brick, .055)
    box('West foundation', (-1.00, .943, -.61), (1.30, .15, 1.80), stone, .024)
    box('Terracotta cornice', (-1.00, 2.33, -.63), (1.35, .125, 1.89), tile, .025)
    box('West stepped parapet', (-1.02, 2.45, -.74), (1.25, .15, 1.56), brick, .025)
    for x in (-1.27, -.83):
        window(x, 1.69, .274, .30, .69)
        window(x, 2.16, .274, .30, .125, False)

    box('East limestone wing', (1.06, 1.33, -.59), (1.30, .94, 1.70), plaster, .055)
    box('East roof trim', (1.05, 1.82, -.59), (1.40, .105, 1.82), green_roof, .035)
    box('East roof terrace', (1.05, 1.88, -.66), (1.26, .075, 1.56), stone, .022)
    window(1.055, 1.39, .272, .86, .55)
    for z in (-1.06, -.41):
        planter(1.44, 1.91, z, .40)

    box('Atrium tower', (0, 1.97, -.60), (1.01, 2.20, 1.77), glass_dark, .045)
    box('Atrium crown', (0, 3.10, -.60), (1.12, .14, 1.86), plaster, .045)
    box('Atrium raised roof', (0, 3.205, -.67), (.96, .12, 1.55), stone, .038)
    for x in (-.46, 0, .46):
        box('Atrium column', (x, 2.02, .326), (.043, 2.11, .09), frame, .009)
    for i, y in enumerate((1.77, 2.16, 2.55, 2.91)):
        for x in (-.223, .223):
            box('Atrium glass', (x, y, .323), (.401, .336 if i < 3 else .305, .07), glass, .012)
        box('Atrium crossbar', (0, y + .175, .367), (.97, .023, .044), frame, .006)
    for z in (-1.18, -.63, -.08):
        box('Atrium roof seam', (0, 3.269, z), (.80, .018, .022), wood_light, .004)

    box('Entry landing', (0, .90, .49), (1.15, .095, .48), plaster, .017)
    box('Entry threshold', (0, .951, .396), (.72, .035, .12), stone, .012)
    box('Entry frame', (0, 1.307, .35), (.67, .79, .092), frame, .022)
    box('Entrance', (0, 1.31, .404), (.575, .746, .05), glass_dark, .012)
    box('Door divider', (0, 1.31, .434), (.027, .736, .018), frame, .006)
    for x in (-.072, .072):
        box('Door pull', (x, 1.251, .442), (.020, .108, .028), ochre, .007)

    box('Cedar entrance canopy', (0, 1.79, .557), (1.32, .105, .70), wood, .023)
    box('Canopy fascia', (0, 1.79, .905), (1.32, .115, .066), wood_light, .019)
    for x in (-.59, .59):
        column('Canopy column', (x, 1.309, .825), .034, .89, wood, .01, 12)
    for x in (-.37, -.12, .12, .37):
        box('Canopy beam', (x, 1.726, .60), (.044, .042, .57), wood_light, .009)

def entry(x, z):
    box('Entry landing', (x, .91, z + .25), (1.04, .09, .53), stone, .015)
    box('Entry frame', (x, 1.30, z), (.76, .80, .09), frame)
    box('Entrance', (x, 1.30, z + .049), (.67, .747, .052), glass_dark, .01)
    box('Door divider', (x, 1.30, z + .08), (.026, .744, .018), frame, .006)
    for dx in (-.079, .079):
        box('Brass door pull', (x + dx, 1.24, z + .096), (.019, .107, .022), ochre, .004)


def gable(name, x, eaves, z, width, depth, rise, mat):
    profile = [(-width / 2, 0), (0, rise), (width / 2, 0), (width / 2, -.08), (-width / 2, -.08)]
    vertices = [xyz(x + dx, eaves + dy, z + dz)
                for dz in (depth / 2, -depth / 2) for dx, dy in profile]
    faces = [tuple(reversed(range(5))), tuple(range(5, 10))]
    for i in range(5):
        j = (i + 1) % 5
        faces.append((i, j, j + 5, i + 5))
    obj = mesh(name, vertices, faces, mat)
    bevel = obj.modifiers.new('Soft roof edges', 'BEVEL')
    bevel.width = .023
    bevel.segments = 2
    obj.modifiers.new('Corner normals', 'WEIGHTED_NORMAL')


def chicago():
    for x, h, wall, roof in [(-1.09, 1.10, brick, tile), (0, 1.61, glass_dark, green_roof),
                            (1.09, 1.20, ochre, tile)]:
        box('Connected gabled wing', (x, .865 + h / 2, -.66), (1.13, h, 1.73), wall, .044)
        gable('Ceramic gabled roof', x, .865 + h, -.66, 1.23, 1.90, .43, roof)
        window(x, .865 + h * .73, .221, .52, .35, True)
    box('Arcade fascia', (0, 1.78, .32), (3.25, .12, .74), green_roof, .023)
    for x in (-1.45, -.69, .69, 1.45):
        column('Arcade post', (x, 1.30, .65), .043, .87, wood, .012, 12)
    for x in (-1.08, 1.08):
        window(x, 1.30, .254, .52, .50)
    entry(0, .27)


def houston():
    column('Round limestone gallery', (0, 1.43, -.62), 1.32, 1.13, plaster, .035, 40)
    column('Round roof eave', (0, 2.02, -.62), 1.48, .17, green_roof, .039, 40)
    column('Roof crown', (0, 2.15, -.62), 1.23, .12, green_roof, .039, 40)
    column('Glass lantern', (0, 2.36, -.62), .44, .31, glass, .030, 24)
    column('Lantern cap', (0, 2.54, -.62), .53, .12, ochre, .030, 24)
    for angle in (-2.6, -1.99, -1.36, -.73, .73, 1.36, 1.99, 2.6):
        x, z = 1.31 * sin(angle), -.62 + 1.31 * cos(angle)
        panel = box('Curved gallery glazing', (x, 1.48, z), (.53, .64, .11), glass, .02)
        panel.rotation_euler.z = -angle
    for x in (-.69, .69):
        column('Gallery entrance post', (x, 1.31, 1.04), .040, .90, wood, .012, 12)
    box('Gallery canopy', (0, 1.80, .94), (1.60, .12, .56), wood, .025)
    entry(0, .70)


def stepping_stones():
    box('Low limestone gallery', (0, 1.38, -.63), (2.98, 1.04, 1.73), plaster, .05)
    box('Terracotta gallery roof', (0, 1.97, -.63), (3.16, .19, 1.92), tile, .038)
    box('Roof parapet', (-.23, 2.09, -.76), (2.62, .13, 1.57), brick, .027)
    box('Corner tower', (-1.00, 1.76, -.99), (.65, 1.81, .91), brick, .045)
    box('Corner tower cap', (-1.00, 2.69, -.99), (.80, .13, 1.04), tile, .026)
    for x in (-.97, .93):
        window(x, 1.40, .249, .62, .63)
    for x in (-.64, .64):
        column('Veranda post', (x, 1.31, .74), .039, .89, wood, .01, 12)
    box('Veranda canopy', (0, 1.81, .52), (1.53, .12, .62), wood_light, .022)
    entry(0, .26)


def westchester():
    box('Teal main gallery', (-.67, 1.65, -.67), (1.66, 1.57, 1.79), glass_dark, .048)
    box('Main zinc eave', (-.67, 2.47, -.67), (1.78, .14, 1.93), green_roof, .031)
    box('Ivory entrance wing', (.68, 1.41, -.60), (1.62, 1.10, 1.72), plaster, .043)
    gable('Terracotta entrance roof', .68, 1.98, -.60, 1.77, 1.86, .53, tile)
    window(-.83, 1.53, .244, .89, .64)
    window(-.83, 2.20, .244, .74, .19, False)
    window(1.09, 1.42, .276, .46, .55)
    box('Entrance canopy', (.28, 1.80, .55), (1.2, .11, .54), wood, .024)
    entry(.28, .27)


models = {'marbles': marbles, 'chicago': chicago, 'houston': houston,
          'stepping-stones': stepping_stones, 'westchester': westchester}
models[island_name]()
output = Path(__file__).resolve().parent / f'dist/map/{island_name}-island.glb'
bpy.ops.export_scene.gltf(filepath=str(output), export_format='GLB', export_yup=True, export_animations=False)
