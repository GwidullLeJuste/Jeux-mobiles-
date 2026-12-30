import bpy,numpy as np,io
from PIL import Image
def cyc(spp):
    s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=spp;s.cycles.use_denoising=False;return s
def bake(ob,size,out,high=None,ext=.02,spp=6,margin=8):
    """cuit couleur, rugosité+métal et relief d'un objet déplié ; chaque matériau a un seul Principled"""
    s=cyc(spp);im={k:bpy.data.images.new(k,size,size,float_buffer=False) for k in('col','rm','nm')}
    for k in('rm','nm'):im[k].colorspace_settings.name='Non-Color'
    objs=[ob]+(high or []);mats={m for o in objs for m in o.data.materials if m};tm=[m for m in ob.data.materials if m]
    if high:
        for o in high:o.select_set(False)
    bpy.ops.object.select_all(action='DESELECT')
    for o in (high or []):o.select_set(True)
    ob.select_set(True);bpy.context.view_layer.objects.active=ob
    nd={}
    for m in tm:n=m.node_tree.nodes.new('ShaderNodeTexImage');nd[m]=n;m.node_tree.nodes.active=n
    kw=dict(use_selected_to_active=bool(high),cage_extrusion=ext,margin=margin)
    def run(k,ty):
        for m,n in nd.items():n.image=im[k];m.node_tree.nodes.active=n
        bpy.ops.object.bake(type=ty,**kw)
    keep={}
    for m in mats:
        t=m.node_tree;keep[m]=[(l.from_socket,l.to_socket) for l in t.links if l.to_node.type=='OUTPUT_MATERIAL']
    def emit(kind):
        for m in mats:
            t=m.node_tree;b=next(n for n in t.nodes if n.type=='BSDF_PRINCIPLED');o=next(n for n in t.nodes if n.type=='OUTPUT_MATERIAL');e=t.nodes.new('ShaderNodeEmission');e.name='cuit'
            def src(nm):i=b.inputs[nm];return (i.links[0].from_socket,None) if i.links else (None,i.default_value)
            if kind=='col':
                l,v=src('Base Color')
                if l:t.links.new(l,e.inputs[0])
                else:e.inputs[0].default_value=v
            else:
                c=t.nodes.new('ShaderNodeCombineColor');c.name='cuit';c.inputs[0].default_value=1
                for i,nm in((1,'Roughness'),(2,'Metallic')):
                    l,v=src(nm)
                    if l:t.links.new(l,c.inputs[i])
                    else:c.inputs[i].default_value=v
                t.links.new(c.outputs[0],e.inputs[0])
            t.links.new(e.outputs[0],o.inputs[0])
    def back():
        for m in mats:
            t=m.node_tree
            for a,b in keep[m]:t.links.new(a,b)
            for n in [n for n in t.nodes if n.name.startswith('cuit')]:t.nodes.remove(n)
    emit('col');run('col','EMIT');back();emit('rm');run('rm','EMIT');back();run('nm','NORMAL')
    for m,n in nd.items():m.node_tree.nodes.remove(n)
    r={}
    for k,i in im.items():
        a=np.empty(size*size*4,'f');i.pixels.foreach_get(a);a=a.reshape(size,size,4)[::-1,:,:3];r[k]=Image.fromarray((np.clip(a,0,1)*255+.5).astype('uint8'))
    return r
def enc(im,q=82,size=None,fmt='WEBP'):
    if size:im=im.resize((size,size),Image.LANCZOS)
    b=io.BytesIO();im.save(b,fmt,quality=q,method=6);return b.getvalue(),'image/webp'
def readmesh(ob,uvname=None):
    """sommets dédoublés aux coutures : v,n,uv,f + index du sommet d'origine"""
    me=ob.data;me.calc_loop_triangles();L=len(me.loops);vi=np.empty(L,int);me.loops.foreach_get('vertex_index',vi);uv=np.empty(L*2,'f');me.uv_layers.active.data.foreach_get('uv',uv);uv=uv.reshape(-1,2)
    co=np.empty(len(me.vertices)*3);me.vertices.foreach_get('co',co);co=co.reshape(-1,3);cn=np.empty(L*3,'f');me.corner_normals.foreach_get('vector',cn);cn=cn.reshape(-1,3)
    tr=np.empty(len(me.loop_triangles)*3,int);me.loop_triangles.foreach_get('loops',tr);key=np.c_[vi,np.round(uv*4096),np.round(cn*40)].astype(int);_,a,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);inv=inv.ravel()
    u=uv[a].copy();u[:,1]=1-u[:,1];return co[vi[a]],cn[a],u,inv[tr].reshape(-1,3),vi[a]
