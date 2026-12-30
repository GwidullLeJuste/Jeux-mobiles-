import bpy,os
T=os.path.dirname(os.path.abspath(__file__))+'/maps/'  # textures Poly Haven
# ---------- matières
class Mt:
    def __init__(s,n):
        s.m=bpy.data.materials.new(n);s.m.use_nodes=True;s.t=s.m.node_tree;s.t.nodes.clear();s.o=s.n('ShaderNodeOutputMaterial')
    def n(s,k,inp={},**kw):
        x=s.t.nodes.new(k)
        for a,b in kw.items():setattr(x,a,b)
        for a,b in inp.items():
            if isinstance(b,tuple) and isinstance(b[0],bpy.types.Node):s.t.links.new(b[0].outputs[b[1]],x.inputs[a])
            elif isinstance(b,bpy.types.Node):s.t.links.new(b.outputs[0],x.inputs[a])
            else:x.inputs[a].default_value=b
        return x
    def ramp(s,f,st):
        r=s.n('ShaderNodeValToRGB',{0:f});e=r.color_ramp.elements
        while len(e)<len(st):e.new(.5)
        for q,(p,c) in zip(e,st):q.position=p;q.color=(*c,1) if len(c)==3 else c
        return r
    def mix(s,f,a,b,t='MIX'):
        x=s.n('ShaderNodeMix',data_type='RGBA',blend_type=t)
        for i,v in ((0,f),(6,a),(7,b)):
            if isinstance(v,tuple) and isinstance(v[0],bpy.types.Node):s.t.links.new(v[0].outputs[v[1]],x.inputs[i])
            elif isinstance(v,bpy.types.Node):s.t.links.new(v.outputs[2 if v.bl_idname=='ShaderNodeMix' else 0],x.inputs[i])
            else:x.inputs[i].default_value=(*v,1) if isinstance(v,tuple) and len(v)==3 else v
        return x
    def out(s,b):
        if b is None:b=s.n('ShaderNodeBsdfPrincipled')
        s.t.links.new(b.outputs[0],s.o.inputs[0]);return s.m
def oc(m):return (m.n('ShaderNodeTexCoord'),3)
def metal(n,base,dark,rough=.35,sc=3):
    m=Mt(n);c=oc(m);a=m.n('ShaderNodeTexNoise',{'Vector':c,'Scale':sc,'Detail':10,'Roughness':.65});b=m.n('ShaderNodeTexNoise',{'Vector':c,'Scale':sc*9,'Detail':8,'Roughness':.7})
    g=m.n('ShaderNodeNewGeometry');ed=m.ramp((g,7),[(.47,(0,0,0)),(.55,(1,1,1))]);ao=m.n('ShaderNodeAmbientOcclusion',{'Distance':.12})
    col=m.mix(m.ramp(a,[(.38,(0,0,0)),(.62,(1,1,1))]),dark,base);col=m.mix(ed,col,tuple(min(1,x*1.5+.05) for x in base));col=m.mix(m.ramp((ao,1),[(.35,(1,1,1)),(.85,(0,0,0))]),col,tuple(x*.25 for x in dark))
    ro=m.ramp(b,[(.3,(rough*.7,)*3),(.7,(min(1,rough*1.7),)*3)]);bu=m.n('ShaderNodeBump',{'Strength':.35,'Distance':.012,'Height':b})
    vo=m.n('ShaderNodeTexVoronoi',{'Vector':c,'Scale':sc*2.2});bu=m.n('ShaderNodeBump',{'Strength':.22,'Distance':.03,'Height':vo,'Normal':bu})
    return m.out(m.n('ShaderNodeBsdfPrincipled',{'Base Color':(col,2),'Metallic':1,'Roughness':ro,'Normal':bu}))
def leather(n,tint,sc=.55):
    m=Mt(n);c=oc(m);mp=m.n('ShaderNodeMapping',{'Vector':c,'Scale':(sc,)*3})
    def im(f,cs):x=m.n('ShaderNodeTexImage',{'Vector':mp},projection='BOX',projection_blend=.3);x.image=bpy.data.images.load(T+f);x.image.colorspace_settings.name=cs;return x
    d=im('fabric.leather_c.webp','sRGB');r=im('fabric.leather_r.webp','Non-Color')
    w=m.n('ShaderNodeTexNoise',{'Vector':c,'Scale':1.6,'Detail':9,'Roughness':.7});g=m.n('ShaderNodeNewGeometry')
    col=m.mix(1.,d,tint,'MULTIPLY');col=m.mix(m.ramp(w,[(.35,(.7,.7,.7)),(.65,(0,0,0))]),col,tuple(x*.22 for x in tint));col=m.mix(m.ramp((g,7),[(.5,(0,0,0)),(.58,(.8,.8,.8))]),col,(.36,.2,.1))
    v=m.n('ShaderNodeTexVoronoi',{'Vector':c,'Scale':26},feature='DISTANCE_TO_EDGE');b=m.n('ShaderNodeBump',{'Strength':.35,'Distance':.012,'Height':m.ramp(v,[(0,(0,0,0)),(.09,(1,1,1))])});b=m.n('ShaderNodeBump',{'Strength':.5,'Distance':.05,'Height':w,'Normal':b})
    return m.out(m.n('ShaderNodeBsdfPrincipled',{'Base Color':(col,2),'Roughness':m.ramp(r,[(.2,(.34,)*3),(.9,(.72,)*3)]),'Normal':b}))

def bone(old=(.20,.125,.06),new=(.62,.50,.34)):
    m=Mt('os');c=oc(m);a=m.n('ShaderNodeTexNoise',{'Vector':c,'Scale':5,'Detail':9,'Roughness':.65});b=m.n('ShaderNodeTexNoise',{'Vector':c,'Scale':38,'Detail':7,'Roughness':.7});ao=m.n('ShaderNodeAmbientOcclusion',{'Distance':.05},samples=8);g=m.n('ShaderNodeNewGeometry')
    col=m.mix(m.ramp(a,[(.35,(0,0,0)),(.66,(1,1,1))]),tuple(.55*x+.45*y for x,y in zip(old,new)),new);col=m.mix(m.ramp(b,[(.5,(0,0,0)),(.75,(.7,)*3)]),col,old)
    col=m.mix(m.ramp((ao,1),[(.30,(1,1,1)),(.80,(0,0,0))]),col,(.045,.026,.014));col=m.mix(m.ramp((g,7),[(.52,(0,0,0)),(.62,(.6,)*3)]),col,(.80,.70,.52))
    bu=m.n('ShaderNodeBump',{'Strength':.5,'Distance':.004,'Height':b})
    return m.out(m.n('ShaderNodeBsdfPrincipled',{'Base Color':(col,2),'Roughness':m.ramp(b,[(.3,(.42,)*3),(.7,(.75,)*3)]),'Normal':bu}))
def iron():
    m=Mt('fer');c=oc(m);a=m.n('ShaderNodeTexNoise',{'Vector':c,'Scale':2.6,'Detail':10,'Roughness':.68});b=m.n('ShaderNodeTexNoise',{'Vector':c,'Scale':22,'Detail':8,'Roughness':.72});ao=m.n('ShaderNodeAmbientOcclusion',{'Distance':.25},samples=8);g=m.n('ShaderNodeNewGeometry')
    ru=m.ramp(a,[(.50,(0,0,0)),(.66,(1,1,1))]);col=m.mix(m.ramp(b,[(.3,(0,0,0)),(.7,(1,1,1))]),(.075,.075,.08),(.24,.235,.23));col=m.mix(ru,col,(.13,.052,.022));col=m.mix(m.ramp((g,7),[(.515,(0,0,0)),(.60,(1,1,1))]),col,(.60,.58,.55));col=m.mix(m.ramp((ao,1),[(.35,(1,1,1)),(.85,(0,0,0))]),col,(.022,.016,.012))
    bu=m.n('ShaderNodeBump',{'Strength':.45,'Distance':.02,'Height':b})
    return m.out(m.n('ShaderNodeBsdfPrincipled',{'Base Color':(col,2),'Roughness':m.ramp(b,[(.3,(.30,)*3),(.7,(.62,)*3)]),'Metallic':m.ramp(a,[(.5,(1,1,1)),(.68,(.25,)*3)]),'Normal':bu}))
