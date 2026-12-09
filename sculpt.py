import bpy, math
from mathutils import Vector
from math import sin,cos,pi
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
def clay(name,h):
    def linear(n):
        n=int(n,16)/255
        return n/12.92 if n<=.04045 else ((n+.055)/1.055)**2.4
    m=bpy.data.materials.new(name); m.diffuse_color=tuple(linear(h[i:i+2]) for i in (0,2,4))+(1,)
    m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF'); p.inputs['Base Color'].default_value=m.diffuse_color;p.inputs['Roughness'].default_value=.82
    return m
skin=clay('Warm ceramic','dcab89'); cheek=clay('Rose glaze','c78374'); hair=clay('Dark chestnut','342928'); strand=clay('Chestnut highlight','493832'); eye=clay('Dark brown','251e21'); glint=clay('Eye highlight','fff0dc')
knit=clay('Light warm gray knit','b8ada1'); edge=clay('Dark brown detail','262326'); navy=clay('Warm gray tailored trousers','77716b'); cuff=navy; shoe=clay('Black leather','302c2a'); sole=clay('Dark leather sole','443630'); brass=clay('Muted brass','b69a74'); teal=clay('Espresso leather notebook','644a3d')
def finish(o,name,mat):
    o.name=name;o.data.materials.append(mat)
    if o.type=='MESH':
        for p in o.data.polygons:p.use_smooth=True
    return o
def ell(name,loc,scale,mat,rot=0):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=20,location=loc)
    o=bpy.context.object;o.scale=scale;o.rotation_euler[1]=rot
    return finish(o,name,mat)
def mesh(name,verts,faces,mat,sub=0):
    m=bpy.data.meshes.new(name);m.from_pydata(verts,[],faces);m.update()
    o=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(o);finish(o,name,mat)
    if sub:
        mod=o.modifiers.new('Soft sculpted transitions','SUBSURF');mod.levels=sub
    return o
def rings(name,pts,mat):
    n=20; verts=[(x+rx*cos(t*2*pi/n),y+ry*sin(t*2*pi/n),z) for z,x,y,rx,ry in pts for t in range(n)]
    faces=[tuple(range(n-1,-1,-1))]
    for i in range(len(pts)-1):
        for j in range(n): faces.append((i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j))
    faces.append(tuple(range((len(pts)-1)*n,len(pts)*n)))
    return mesh(name,verts,faces,mat,2)
def line(name,pts,r,mat):
    c=bpy.data.curves.new(name,'CURVE');c.dimensions='3D';c.resolution_u=12;c.bevel_depth=r;c.bevel_resolution=3;c.use_fill_caps=True
    s=c.splines.new('BEZIER');s.bezier_points.add(len(pts)-1)
    for p,point in zip(s.bezier_points,pts):p.co=point;p.handle_left_type=p.handle_right_type='AUTO'
    o=bpy.data.objects.new(name,c);bpy.context.collection.objects.link(o);return finish(o,name,mat)
def rounded(name,loc,scale,r,mat):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.dimensions=scale
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    b=o.modifiers.new('Rounded edges','BEVEL'); b.width=r;b.segments=4
    o.modifiers.new('Weighted normals','WEIGHTED_NORMAL')
    return finish(o,name,mat)
for sign in (-1,1):
    x=sign*.108
    rings('Tapered trouser',[(.16,x,0,.064,.063),(.21,x,0,.067,.066),(.39,x,0,.078,.073),(.61,x*.89,.012,.087,.085),(.72,x*.74,.016,.079,.083)],navy)
    ell('Trouser hem',(x,-.008,.158),(.068,.071,.029),cuff)
    rounded('Leather shoe',(x,-.065,.074),(.169,.268,.131),.055,shoe)
    rounded('Warm sole',(x,-.065,.03),(.175,.275,.049),.019,sole)
    line('Shoe stitch',[(x-.047,-.158,.106),(x,-.172,.11),(x+.047,-.158,.106)],.004,brass)
rings('Mock-neck sweater',[
    (.62,0,.018,.185,.112),
    (.64,0,.017,.193,.125),
    (.76,0,.020,.178,.122),
    (.92,0,.019,.196,.135),
    (1.02,0,.015,.207,.128),
    (1.058,0,.009,.159,.103),
    (1.078,0,.001,.099,.089),
    (1.103,0,0,.095,.088),
    (1.111,0,0,.094,.087)
],knit)
ell('Neck',(0,0,1.087),(.090,.086,.13),skin)
rings('Relaxed sleeve',[(.65,-.234,-.02,.047,.049),(.73,-.244,.005,.055,.057),(.87,-.244,.024,.069,.066),(1.01,-.193,.008,.075,.077),(1.045,-.168,.016,.05,.058)],knit)
ell('Relaxed hand',(-.232,-.028,.626),(.044,.044,.061),skin)
ell('Thumb',(-.202,-.061,.637),(.023,.023,.034),skin)
rings('Notebook sleeve',[(.63,.242,-.035,.049,.050),(.715,.252,-.015,.056,.052),(.855,.247,.020,.065,.061),(.985,.196,.016,.075,.073),(1.045,.161,.012,.059,.056)],knit)
book=rounded('Espresso field notebook',(.273,-.020,.58),(.119,.040,.177),.010,teal);book.rotation_euler[1]=-.13;book.rotation_euler[2]=-.22
line('Notebook spine',[(.232,-.044,.509),(.222,-.044,.573),(.213,-.044,.649)],.003,sole)
ell('Notebook hand',(.283,-.052,.617),(.039,.024,.034),skin,-.19)
# Broad cheekbones and a tapered jaw, sculpted as one continuous surface.
rings('Sculpted face',[(1.068,0,.011,.073,.078),(1.106,0,-.006,.112,.108),(1.159,0,-.012,.173,.145),(1.242,0,-.015,.217,.170),(1.337,0,-.004,.219,.176),(1.444,0,.01,.194,.17),(1.514,0,.015,.128,.13),(1.546,0,.018,.031,.04)],skin)
for sign in (-1,1):
    ell('Ear',(sign*.209,0,1.262),(.041,.041,.064),skin)
    ell('Ear inset',(sign*.226,-.026,1.263),(.02,.013,.034),cheek)
    ell('Small gold stud',(sign*.231,-.03,1.23),(.012,.011,.012),brass)
    ell('Eye',(sign*.081,-.164,1.318),(.023,.017,.032),eye)
    ell('Eye highlight',(sign*.081-.005,-.179,1.329),(.006,.004,.007),glint)
    line('Soft eyebrow',[(sign*.05,-.169,1.374),(sign*.079,-.17,1.383),(sign*.11,-.158,1.375)],.006,strand)
    ell('Subtle cheek tint',(sign*.137,-.153,1.251),(.037,.01,.016),cheek)
ell('Nose',(0,-.183,1.268),(.026,.03,.023),skin)
line('Quiet smile',[(-.041,-.171,1.215),(-.017,-.174,1.204),(.013,-.174,1.203),(.041,-.171,1.215)],.0065,edge)
# The cap has a variable hairline: high along the side part and low at the back.
v=[];f=[];n=64;k=22
for i in range(k+1):
    for j in range(n):
        t=2*pi*j/n; front=max(0,cos(t)); end=2.45-1.34*front+.14*sin(t)*front; a=.01+(end-.01)*i/k
        v.append((.237*sin(a)*sin(t),.022-.204*sin(a)*cos(t),1.345+.245*cos(a)))
f.append(tuple(range(n-1,-1,-1)))
for i in range(k):
    for j in range(n):f.append((i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j))
cap=mesh('Side-part sculpted hair shell',v,[tuple(reversed(face)) for face in f],hair,1)
solid=cap.modifiers.new('Hair edge','SOLIDIFY');solid.thickness=.013
# A continuous curtain of hair reaches the upper back; a longer section comes over one shoulder.
rings('Long back hair',[
 (.783,.03,.186,.033,.020),(.843,.019,.188,.125,.043),
 (.948,.008,.171,.189,.069),(1.10,-.002,.132,.226,.107),
 (1.265,0,.111,.225,.123),(1.415,0,.090,.183,.123),(1.486,0,.064,.127,.097)
],hair)
rings('Tucked hair section',[
 (.844,-.169,.159,.026,.035),(.947,-.196,.127,.049,.069),
 (1.125,-.192,.084,.060,.094),(1.302,-.198,.036,.043,.089),(1.442,-.144,.023,.062,.084)
],hair)
rings('Long swept section',[
 (.824,.174,-.118,.015,.016),(.88,.168,-.114,.041,.027),
 (.993,.191,-.078,.052,.038),(1.109,.226,-.02,.053,.069),
 (1.266,.207,.014,.052,.091),(1.424,.150,.015,.060,.090)
],hair)
line('Swept strand',[(.21,-.046,1.201),(.231,-.069,1.096),(.204,-.111,.985),(.171,-.139,.892)],.004,strand)
for x in [-.105,-.036,.042,.115]:
    line('Back wave',[(x*.72,.220,1.421),(x,.233,1.247),(x+.012,.232,1.075),(x+.027,.231,.944)],.0035,strand)
locks=[
 [(-.105,-.11,1.538),(-.034,-.157,1.527),(.047,-.184,1.475),(.123,-.168,1.417),(.174,-.124,1.375)],
 [(-.127,-.071,1.548),(-.021,-.128,1.554),(.074,-.155,1.527),(.167,-.144,1.46),(.205,-.098,1.392)],
 [(-.117,-.08,1.547),(-.164,-.113,1.507),(-.204,-.115,1.428),(-.214,-.086,1.364)]
]
for i,p in enumerate(locks):
    line('Swept lock',p,.025,hair)
    line('Fine comb line',[(x,y-.020,z+.006) for x,y,z in p[1:-1]],.004,strand)
# Convert curves to meshes before GLB export so the browser only needs mesh support.
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.convert(target='MESH')
from pathlib import Path
base=Path(bpy.path.abspath('//')) if bpy.data.filepath else Path.cwd()
bpy.ops.wm.save_as_mainfile(filepath=str(base/'Vanessa.blend'))
bpy.ops.export_scene.gltf(filepath=str(base/'dist/vanessa.glb'),export_format='GLB',export_yup=True,export_animations=False,export_cameras=False,export_lights=False)
