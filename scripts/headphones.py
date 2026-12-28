# Sere's headphones, made in Blender (bpy). Run: python3 scripts/headphones.py <folder with studio.hdr and lea_*.jpg from Poly Haven> <out.png> [size] [samples]
import bpy,sys,math,os
from mathutils import Vector,Matrix
D,OUT=sys.argv[1],sys.argv[2];SZ=int(sys.argv[3]) if len(sys.argv)>3 else 912;SP=int(sys.argv[4]) if len(sys.argv)>4 else 200
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;C=S.collection
def mat(n,col,rough,metal=0,coat=0,tex=None,scale=3,sheen=0,bump=.4,brushed=0):
    m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;b=t.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*col,1);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal;b.inputs['Coat Weight'].default_value=coat;b.inputs['Coat Roughness'].default_value=.08;b.inputs['Sheen Weight'].default_value=sheen
    co=t.nodes.new('ShaderNodeTexCoord');mp=t.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(scale,)*3;t.links.new(co.outputs['Object'],mp.inputs['Vector'])
    def im(f,data=1):
        i=t.nodes.new('ShaderNodeTexImage');i.image=bpy.data.images.load(os.path.join(D,f));i.projection='BOX';i.projection_blend=.3
        if data:i.image.colorspace_settings.name='Non-Color'
        t.links.new(mp.outputs['Vector'],i.inputs['Vector']);return i
    if tex: # the photo is only a pattern for height and light and dark; the colour is `col`
        i=im('lea_diff.jpg');bp=t.nodes.new('ShaderNodeBump');bp.inputs['Strength'].default_value=bump;bp.inputs['Distance'].default_value=.05;t.links.new(i.outputs['Color'],bp.inputs['Height']);t.links.new(bp.outputs['Normal'],b.inputs['Normal'])
        mx=t.nodes.new('ShaderNodeMix');mx.data_type='RGBA';mx.inputs[6].default_value=(*[c*.72 for c in col],1);mx.inputs[7].default_value=(*[min(1,c*1.25) for c in col],1);t.links.new(i.outputs['Color'],mx.inputs[0]);t.links.new(mx.outputs[2],b.inputs['Base Color'])
    if brushed:
        w=t.nodes.new('ShaderNodeTexNoise');w.inputs['Scale'].default_value=60;w.inputs['Detail'].default_value=3;t.links.new(mp.outputs['Vector'],w.inputs['Vector']);r=t.nodes.new('ShaderNodeMapRange');r.inputs[3].default_value=rough-.06;r.inputs[4].default_value=rough+.08;t.links.new(w.outputs['Fac'],r.inputs['Value']);t.links.new(r.outputs[0],b.inputs['Roughness'])
    return m
SHELL=mat('shell',(.006,.014,.028),.3,0,.6,brushed=1)
METAL=mat('metal',(.86,.87,.88),.2,1,brushed=1)
LEA=mat('leather',(.27,.075,.022),.42,tex=1,scale=2.6,bump=.9)
CLOTH=mat('cloth',(.02,.02,.022),.95,sheen=.4)
STITCH=mat('stitch',(.75,.55,.36),.7)
RUB=mat('rubber',(.015,.017,.02),.55)
def obj(n,v,f,m,M=None,sub=0,smooth=1):
    me=bpy.data.meshes.new(n);me.from_pydata(v,[],f);me.validate();o=bpy.data.objects.new(n,me);C.objects.link(o);me.materials.append(m)
    if smooth:
        for p in me.polygons:p.use_smooth=True
    if sub:q=o.modifiers.new('s','SUBSURF');q.levels=q.render_levels=sub
    if M is not None:o.matrix_world=M
    return o
def sweep(n,pts,prof,m,frame,closed=False,M=None,sub=1):
    """Carry a closed outline (list of a,b) along points; frame(i) gives the two directions of a and b."""
    v=[];k=len(prof)
    for i,p in enumerate(pts):
        A,B=frame(i)
        for a,b in prof:v.append(tuple(Vector(p)+A*a+B*b))
    N=len(pts);f=[]
    for i in range(N if closed else N-1):
        for j in range(k):
            a=i*k+j;b=i*k+(j+1)%k;c=((i+1)%N)*k+(j+1)%k;d=((i+1)%N)*k+j;f.append((a,d,c,b))
    if not closed:f+=[tuple(range(k)),tuple(reversed(range((N-1)*k,N*k)))]
    return obj(n,v,f,m,M,sub)
def rrect(w,h,r,n=5):
    o=[]
    for cx,cy,a0 in((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)):
        for i in range(n+1):
            a=math.radians(a0+90*i/n);o.append((cx+r*math.cos(a),cy+r*math.sin(a)))
    return o
OV=1.16  # cups are a little taller than wide
def lathe(n,prof,m,M,oval=OV,seg=96,sub=1):
    """Turn (x along the axis, r) round the X axis."""
    v=[];k=len(prof)
    for i in range(seg):
        a=2*math.pi*i/seg
        for x,r in prof:v.append((x,r*math.cos(a),r*math.sin(a)*oval))
    f=[(i*k+j,i*k+j+1,((i+1)%seg)*k+j+1,((i+1)%seg)*k+j) for i in range(seg) for j in range(k-1)]
    return obj(n,v,f,m,M,sub)
# the band: one arch, narrowing to the arms
RX,RZ=.90,.98;Z0=.42
def arc(a0,a1,n,dr=0):
    return [((RX+dr)*math.sin(t),0,Z0+(RZ+dr)*math.cos(t)) for t in [math.radians(a0+(a1-a0)*i/n) for i in range(n+1)]]
def arcframe(a0,a1,n):
    def f(i):
        t=math.radians(a0+(a1-a0)*i/n);r=Vector((math.sin(t)/RX,0,math.cos(t)/RZ)).normalized();return Vector((0,1,0)),r
    return f
sweep('band',arc(-74,74,60,.03),rrect(.36,.055,.026),SHELL,arcframe(-74,74,60))
# leather pad with a soft, slightly pinched underside
def pad():
    n=80;a=62;pts=arc(-a,a,n,-.055);fr=arcframe(-a,a,n);v=[];pr=rrect(.40,.15,.07,6);k=len(pr)
    for i,p in enumerate(pts):
        A,B=fr(i);e=min(i,n-i)/n;s=min(1,.35+e*14);q=1-.05*(math.cos(i/n*math.pi*2*7)*.5+.5)
        for x,y in pr:v.append(tuple(Vector(p)+A*x*(.8+.2*s)+B*y*s*(q if y<0 else 1)))
    f=[(i*k+j,(i+1)*k+j,(i+1)*k+(j+1)%k,i*k+(j+1)%k) for i in range(n) for j in range(k)]+[tuple(range(k)),tuple(reversed(range(n*k,(n+1)*k)))]
    obj('pad',v,f,LEA,None,1)
pad()
for side in(-1,1):   # stitches along both edges of the pad
    n=74;fr=arcframe(-59,59,n);P=arc(-59,59,n,.012)
    for i in range(n):
        A,B=fr(i);p=Vector(P[i])+A*side*.196;q=Vector(P[i+1])+A*side*.196;d=(q-p)
        bpy.ops.mesh.primitive_cylinder_add(radius=.0065,depth=d.length*.62,vertices=8,location=(p+q)/2);o=bpy.context.object;o.rotation_mode='QUATERNION';o.rotation_quaternion=d.to_track_quat('Z','Y');o.data.materials.append(STITCH)
for s in(-1,1):
    e=math.radians(74);ex=(RX+.03)*math.sin(e);ez=Z0+(RZ+.03)*math.cos(e)
    # metal arm sliding out of the band, down to the fork
    top=Vector((s*ex,0,ez+.06));bot=Vector((s*(ex+.075),0,ez-.36));A=Vector((0,1,0));dirn=(bot-top).normalized();B=A.cross(dirn).normalized()
    sweep('arm',[top.lerp(bot,i/8) for i in range(9)],rrect(.13,.028,.013),METAL,lambda i:(A,B))
    bpy.ops.mesh.primitive_cylinder_add(radius=.03,depth=.03,vertices=32,location=top+Vector((s*.03,0,-.09)));o=bpy.context.object;o.rotation_euler=(0,math.radians(90),0);o.data.materials.append(METAL)
    cz=ez-.36-.64;cx=s*(ex-.03);R=.56
    M=Matrix.Translation((cx,0,cz))@Matrix.Rotation(s*math.radians(6),4,'Y')@(Matrix.Identity(4) if s>0 else Matrix.Rotation(math.pi,4,'Z'))
    # outer shell, the metal ring round it and a round metal face
    lathe('shell',[(-.02,.02),(-.02,R*.93),(.0,R*.99),(.05,R),(.115,R*.985),(.165,R*.93),(.19,R*.86),(.195,R*.80),(.178,R*.775),(.17,R*.76),(.17,.02)],SHELL,M)
    lathe('ring',[(.150,R*.775),(.196,R*.775),(.205,R*.755),(.205,R*.70),(.196,R*.682),(.150,R*.682)],METAL,M)
    lathe('face',[(.165,R*.69),(.176,R*.66),(.190,R*.40),(.194,.001)],SHELL,M)
    lathe('dot',[(.185,.085),(.205,.085),(.211,.076),(.213,.001)],METAL,M,1)
    lathe('seam',[(-.035,R*.90),(-.035,R*.955),(-.012,R*.965),(-.012,R*.90)],METAL,M)
    # leather cushion, a full soft roll, and the cloth inside
    pr=[]
    for i in range(20):
        a=2*math.pi*i/20;pr.append((-.13+.105*math.cos(a)*(1 if math.cos(a)<0 else .95),R*.74+.135*math.copysign(abs(math.sin(a))**.85,math.sin(a))))
    lathe('cushion',pr+[pr[0]],LEA,M,sub=2)
    lathe('cloth',[(-.09,.001),(-.09,R*.7)],CLOTH,M)
    # the fork that holds the cup, front to back
    n=48;rf=R+.052;pts=[];
    for i in range(n+1):
        t=math.radians(-96+192*i/n);pts.append((.06,rf*math.sin(t),rf*OV*.985*math.cos(t)))
    def ff(i):
        t=math.radians(-96+192*i/n);return Vector((1,0,0)),Vector((0,math.sin(t),math.cos(t)*.9)).normalized()
    sweep('fork',pts,rrect(.075,.032,.014),METAL,ff,M=M)
    for y in(-1,1):
        bpy.ops.mesh.primitive_cylinder_add(radius=.047,depth=.055,vertices=40);o=bpy.context.object;o.matrix_world=M@Matrix.Translation((.06,y*(rf+.004),-.05))@Matrix.Rotation(math.pi/2,4,'X');o.data.materials.append(METAL);b=o.modifiers.new('b','BEVEL');b.width=.008;b.segments=3
        for p in o.data.polygons:p.use_smooth=len(p.vertices)<5
# light: a real photo studio, a big soft key and a cool rim
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;t=w.node_tree;e=t.nodes.new('ShaderNodeTexEnvironment');e.image=bpy.data.images.load(os.path.join(D,'studio.hdr'));mp=t.nodes.new('ShaderNodeMapping');mp.inputs['Rotation'].default_value=(0,0,math.radians(200));tc=t.nodes.new('ShaderNodeTexCoord');t.links.new(tc.outputs['Generated'],mp.inputs[0]);t.links.new(mp.outputs[0],e.inputs[0]);t.links.new(e.outputs[0],t.nodes['Background'].inputs[0]);t.nodes['Background'].inputs[1].default_value=.75
def area(loc,size,power,col,to=(0,0,.3)):
    l=bpy.data.lights.new('a','AREA');l.size=size;l.energy=power;l.color=col;o=bpy.data.objects.new('a',l);C.objects.link(o);o.location=loc;o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
area((-2.6,-3.2,3.6),2.4,190,(1,.95,.88));area((3.4,1.6,2.2),1.6,150,(.72,.87,1));area((1.2,-4.2,-.4),2.2,25,(1,1,1))
cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);C.objects.link(co);S.camera=co;cam.lens=85
yaw,pit,dist=math.radians(-33),math.radians(11),7.55;to=Vector((-.02,0,.245));co.location=to+Vector((math.sin(yaw)*math.cos(pit),-math.cos(yaw)*math.cos(pit),math.sin(pit)))*dist;co.rotation_euler=(to-co.location).to_track_quat('-Z','Y').to_euler()
S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.samples=SP;S.cycles.use_denoising=True;S.cycles.denoiser='OPENIMAGEDENOISE';S.render.film_transparent=True
S.render.resolution_x=SZ;S.render.resolution_y=round(SZ*1.05);S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.view_settings.exposure=.15
S.render.image_settings.file_format='PNG';S.render.image_settings.color_mode='RGBA';S.render.filepath=os.path.abspath(OUT);bpy.ops.render.render(write_still=True)
