import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bpy,math,random,numpy as np
bpy.ops.wm.read_factory_settings(use_empty=True)
from bake import *;import nmat
from mathutils import noise,Vector
H=os.path.dirname(os.path.abspath(__file__))
def act(o):bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
def ball(sub,hi):
    parts=[]
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub,radius=1);o=bpy.context.object
    if hi:
        for v in o.data.vertices:
            p=v.co.copy();n=noise.noise(p*2.3)*.022+noise.noise(p*6)*.012;c=0
            for q in range(26):
                random.seed(q);d=Vector((random.gauss(0,1),random.gauss(0,1),random.gauss(0,1))).normalized();r=.10+.12*random.random();t=(p-d).length/r
                if t<1:c-=.035*(1-t*t)**1.5
            v.co=p*(1+n+c)
    parts.append(o)
    for ax in (0,1):# deux cerclages forgés
        bpy.ops.mesh.primitive_cylinder_add(vertices=72 if hi else 28,radius=1.045,depth=.2,end_fill_type='NOTHING',rotation=(0,math.pi/2,0) if ax==0 else (math.pi/2,0,0));b=bpy.context.object;act(b);m=b.modifiers.new('s','SOLIDIFY');m.thickness=.06;bpy.ops.object.modifier_apply(modifier='s')
        if hi:m=b.modifiers.new('b','BEVEL');m.width=.018;m.segments=3;m.limit_method='ANGLE';bpy.ops.object.modifier_apply(modifier='b')
        parts.append(b)
    for v in [(1,1,1),(-1,1,1),(1,-1,1),(-1,-1,1),(1,1,-1),(-1,1,-1),(1,-1,-1),(-1,-1,-1)]:# pointes
        d=Vector(v).normalized();bpy.ops.mesh.primitive_cone_add(vertices=24 if hi else 7,radius1=.2,radius2=.03,depth=.42,location=d*1.14,rotation=d.to_track_quat('Z','Y').to_euler());b=bpy.context.object
        parts.append(b)
        bpy.ops.mesh.primitive_cylinder_add(vertices=24 if hi else 8,radius=.26,depth=.08,location=d*.985,rotation=d.to_track_quat('Z','Y').to_euler());parts.append(bpy.context.object)
    for k in range(16):# rivets
        a=k*math.tau/16
        for ax in(0,1):
            p=Vector((0,math.cos(a),math.sin(a))) if ax==0 else Vector((math.cos(a),0,math.sin(a)))
            if hi:bpy.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=8,radius=.042,location=p*1.05);parts.append(bpy.context.object)
    bpy.ops.mesh.primitive_torus_add(major_radius=.15,minor_radius=.05,major_segments=32 if hi else 12,minor_segments=14 if hi else 6,location=(0,0,1.16),rotation=(math.pi/2,0,0));parts.append(bpy.context.object)
    bpy.ops.object.select_all(action='DESELECT');[p.select_set(True) for p in parts];bpy.context.view_layer.objects.active=parts[0];bpy.ops.object.join();o=bpy.context.object;o.data.materials.clear();return o
def link(hi):
    n,m=(48,20) if hi else (12,6);V=[];F=[]
    for i in range(n):
        a=i*math.tau/n;c=Vector((math.cos(a)*.5+(.34 if math.cos(a)>0 else -.34)*min(1,abs(math.cos(a))*4),math.sin(a)*.5,0));t=Vector((math.cos(a),math.sin(a),0))
        for j in range(m):
            b=j*math.tau/m;r=.17*(1+(.06*noise.noise(Vector((c.x*4+b,c.y*4,b))) if hi else 0));V.append(c+t*math.cos(b)*r+Vector((0,0,math.sin(b)*r)))
    for i in range(n):
        for j in range(m):F.append((i*m+j,((i+1)%n)*m+j,((i+1)%n)*m+(j+1)%m,i*m+(j+1)%m))
    me=bpy.data.meshes.new('maillon');me.from_pydata([tuple(v) for v in V],[],F);me.update();o=bpy.data.objects.new('maillon',me);bpy.context.collection.objects.link(o);return o
def go(hi,lo,name,size):
    hi.data.materials.append(nmat.iron());lo.data.materials.append(nmat.Mt('vide').out(None))
    for o in(hi,lo):
        act(o);bpy.ops.object.shade_auto_smooth(angle=math.radians(40)) if False else o.data.shade_smooth()
    act(lo);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent();bpy.ops.uv.smart_project(angle_limit=1.15,island_margin=.01);bpy.ops.object.mode_set(mode='OBJECT')
    r=bake(lo,size,None,[hi],.06,24);m=bpy.data.materials.new(name);m.use_nodes=True;t=m.node_tree;b=t.nodes['Principled BSDF']
    im={}
    for k,i in r.items():
        i.save(f'{H}/{name}_{k}.png');im[k]=t.nodes.new('ShaderNodeTexImage');im[k].image=bpy.data.images.load(f'{H}/{name}_{k}.png');
        if k!='col':im[k].image.colorspace_settings.name='Non-Color'
    s=t.nodes.new('ShaderNodeSeparateColor');n=t.nodes.new('ShaderNodeNormalMap');L=t.links.new;L(im['col'].outputs[0],b.inputs['Base Color']);L(im['rm'].outputs[0],s.inputs[0]);L(s.outputs[1],b.inputs['Roughness']);L(s.outputs[2],b.inputs['Metallic']);L(im['nm'].outputs[0],n.inputs[1]);L(n.outputs[0],b.inputs['Normal'])
    lo.data.materials.clear();lo.data.materials.append(m);bpy.data.objects.remove(hi);lo.name=name;act(lo);out=f'{H}/{name}.glb'
    bpy.ops.export_scene.gltf(filepath=out,use_selection=True,export_format='GLB',export_image_format='WEBP',export_image_quality=84,export_yup=True,export_animations=False);print(name,len(lo.data.polygons),os.path.getsize(out)//1024,'Ko')
go(ball(6,True),ball(3,False),'boulet',512);go(link(True),link(False),'maillon',256)
