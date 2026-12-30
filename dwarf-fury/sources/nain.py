import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bpy
A=sys.argv[1:];RES=int(A[0]) if A else 500;SPP=int(A[1]) if len(A)>1 else 32;OUT=A[2] if len(A)>2 else 'n';DEN=float(A[3]) if len(A)>3 else .4
bpy.ops.wm.read_factory_settings(use_empty=True)
from base import *
from mathutils.bvhtree import BVHTree
from mathutils import Matrix
rng=np.random.default_rng(7);T=os.path.dirname(R)+'/dl/maps/'
def sm(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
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
    def out(s,b):s.t.links.new(b.outputs[0],s.o.inputs[0]);return s.m
def oc(m):return (m.n('ShaderNodeTexCoord'),3)
def metal(n,base,dark,rough=.35,sc=3):
    m=Mt(n);c=oc(m);a=m.n('ShaderNodeTexNoise',{'Vector':c,'Scale':sc,'Detail':10,'Roughness':.65});b=m.n('ShaderNodeTexNoise',{'Vector':c,'Scale':sc*9,'Detail':8,'Roughness':.7})
    g=m.n('ShaderNodeNewGeometry');ed=m.ramp((g,7),[(.47,(0,0,0)),(.55,(1,1,1))]);ao=m.n('ShaderNodeAmbientOcclusion',{'Distance':.12})
    col=m.mix(m.ramp(a,[(.38,(0,0,0)),(.62,(1,1,1))]),dark,base);col=m.mix(ed,col,tuple(min(1,x*1.5+.05) for x in base));col=m.mix(m.ramp((ao,1),[(.35,(1,1,1)),(.85,(0,0,0))]),col,tuple(x*.25 for x in dark))
    ro=m.ramp(b,[(.3,(rough*.7,)*3),(.7,(min(1,rough*1.7),)*3)]);bu=m.n('ShaderNodeBump',{'Strength':.35,'Distance':.012,'Height':b})
    vo=m.n('ShaderNodeTexVoronoi',{'Vector':c,'Scale':sc*2.2});bu=m.n('ShaderNodeBump',{'Strength':.22,'Distance':.03,'Height':vo,'Normal':bu})
    return m.out(m.n('ShaderNodeBsdfPrincipled',{'Base Color':(col,2),'Metallic':1,'Roughness':ro,'Normal':bu}))
IRON=metal('fer',(.36,.35,.34),(.10,.085,.075),.36);BRASS=metal('laiton',(.80,.52,.20),(.28,.14,.05),.27);DARK=metal('noir',(.12,.115,.11),(.045,.035,.03),.42)
def leather(n,tint,sc=.55):
    m=Mt(n);c=oc(m);mp=m.n('ShaderNodeMapping',{'Vector':c,'Scale':(sc,)*3})
    def im(f,cs):x=m.n('ShaderNodeTexImage',{'Vector':mp},projection='BOX',projection_blend=.3);x.image=bpy.data.images.load(T+f);x.image.colorspace_settings.name=cs;return x
    d=im('fabric.leather_c.webp','sRGB');r=im('fabric.leather_r.webp','Non-Color')
    w=m.n('ShaderNodeTexNoise',{'Vector':c,'Scale':1.6,'Detail':9,'Roughness':.7});g=m.n('ShaderNodeNewGeometry')
    col=m.mix(1.,d,tint,'MULTIPLY');col=m.mix(m.ramp(w,[(.35,(.7,.7,.7)),(.65,(0,0,0))]),col,tuple(x*.22 for x in tint));col=m.mix(m.ramp((g,7),[(.5,(0,0,0)),(.58,(.8,.8,.8))]),col,(.36,.2,.1))
    v=m.n('ShaderNodeTexVoronoi',{'Vector':c,'Scale':26},feature='DISTANCE_TO_EDGE');b=m.n('ShaderNodeBump',{'Strength':.35,'Distance':.012,'Height':m.ramp(v,[(0,(0,0,0)),(.09,(1,1,1))])});b=m.n('ShaderNodeBump',{'Strength':.5,'Distance':.05,'Height':w,'Normal':b})
    return m.out(m.n('ShaderNodeBsdfPrincipled',{'Base Color':(col,2),'Roughness':m.ramp(r,[(.2,(.34,)*3),(.9,(.72,)*3)]),'Normal':b}))
COAT=leather('manteau',(.15,.095,.07));STRAP=leather('sangle',(.17,.09,.05))
# ---------- peau
body,ids=part('corps',lambda g,f:g=='body' and (max(V[i][1] for i in f)>6.25) and max(abs(V[i][0]) for i in f)<1.35);P=bl(V[ids])
md=body.modifiers.new('s','SUBSURF');md.levels=md.render_levels=2
x,y,z=np.abs(P[:,0]),P[:,1],P[:,2];front=sm(-.6,-1.2,y)
def blob(cx,cy,cz,r):return np.exp(-((x-cx)**2+(y-cy)**2+(z-cz)**2)/(r*r))
red=np.clip(1.0*blob(0,-1.85,7.6,.24)+.75*blob(.75,-1.3,7.55,.36)+.6*blob(1.55,0,7.8,.35)+.35*blob(0,-1.5,8.55,.4),0,1)
lipz=np.where((z>7.24)&(z<7.44)&(x<.42)&(y<-1.2),1.,0);dark=np.clip(.8*blob(.36,-1.5,7.8,.17)+.6*blob(.34,-1.5,8.2,.13),0,1)
soot=np.clip(.9*np.exp(-(((P[:,0]+.72)/.22)**2+((z-7.72)/.1)**2+((y+1.3)/.3)**2))+.7*np.exp(-(((P[:,0]-.35)/.3)**2+((z-8.5)/.09)**2+((y+1.45)/.25)**2)),0,1)
at=body.data.color_attributes.new('zones','FLOAT_COLOR','POINT');at.data.foreach_set('color',np.stack([red,lipz,dark,soot],1).astype('f').ravel())
m=Mt('peau');c=oc(m);zn=m.n('ShaderNodeAttribute',attribute_name='zones');sp=m.n('ShaderNodeSeparateColor',{0:(zn,0)})
n1=m.n('ShaderNodeTexNoise',{'Vector':c,'Scale':3.2,'Detail':8,'Roughness':.65});n2=m.n('ShaderNodeTexNoise',{'Vector':c,'Scale':16,'Detail':8,'Roughness':.7});vz=m.n('ShaderNodeTexNoise',{'Vector':c,'Scale':11,'Detail':4,'Distortion':1.5})
col=m.mix(m.ramp(n1,[(.3,(0,0,0)),(.7,(1,1,1))]),(.36,.165,.095),(.50,.255,.155));col=m.mix(m.ramp(n2,[(.5,(0,0,0)),(.72,(.55,)*3)]),col,(.42,.15,.085))
fr=m.n('ShaderNodeTexVoronoi',{'Vector':c,'Scale':13});col=m.mix(m.ramp(fr,[(.05,(.5,)*3),(.2,(0,0,0))]),col,(.30,.12,.05))
def mul(a,k):x=m.n('ShaderNodeMath',{0:a,1:k},operation='MULTIPLY');return x
col=m.mix(mul((sp,0),.62),col,(.60,.115,.07));col=m.mix(mul(m.ramp(vz,[(.49,(0,0,0)),(.5,(1,1,1)),(.51,(0,0,0))]),mul((sp,0),.5)),col,(.45,.03,.03))
col=m.mix(mul((sp,1),.7),col,(.42,.11,.085));col=m.mix(mul((sp,2),.55),col,(.22,.075,.06))
sn=m.ramp(n2,[(.3,(.2,)*3),(.6,(1,1,1))]);col=m.mix(mul((zn,3),sn),col,(.035,.028,.024))
po=m.n('ShaderNodeTexVoronoi',{'Vector':c,'Scale':44});wr=m.n('ShaderNodeTexNoise',{'Vector':m.n('ShaderNodeMapping',{'Vector':c,'Scale':(1.6,1.6,3.2)}),'Scale':2.6,'Detail':8,'Distortion':1.1})
b=m.n('ShaderNodeBump',{'Strength':.5,'Distance':.010,'Height':m.ramp(po,[(0,(0,0,0)),(.35,(1,1,1))])});b=m.n('ShaderNodeBump',{'Strength':.35,'Distance':.012,'Height':m.n('ShaderNodeTexNoise',{'Vector':c,'Scale':60,'Detail':5}),'Normal':b});b=m.n('ShaderNodeBump',{'Strength':.38,'Distance':.04,'Height':wr,'Normal':b})
body.data.materials.append(m.out(m.n('ShaderNodeBsdfPrincipled',{'Base Color':(col,2),'Subsurface Weight':.8,'Subsurface Radius':(.10,.035,.018),'Subsurface Scale':1.,'Roughness':m.ramp(n2,[(.3,(.36,)*3),(.7,(.56,)*3)]),'Specular IOR Level':.45,'Coat Weight':.08,'Coat Roughness':.28,'Normal':b})))
# ---------- yeux
eye=mhclo('yeux','eyes/high-poly/high-poly');m=Mt('oeil');t=m.n('ShaderNodeTexImage');t.image=bpy.data.images.load(M+'eyes/materials/brown_eye.png')
eye.data.materials.append(m.out(m.n('ShaderNodeBsdfPrincipled',{'Base Color':(m.mix(1.,t,(.80,.74,.70),'MULTIPLY'),2),'Alpha':(t,1),'Roughness':.12,'Coat Weight':1.,'Coat Roughness':.02,'Subsurface Weight':.1})))
ev=np.zeros(len(eye.data.vertices)*3);eye.data.vertices.foreach_get('co',ev);ev=ev.reshape(-1,3)
for sx in(-1,1):
    k=ev[:,0]*sx>0;ce=(ev[k].min(0)+ev[k].max(0))/2;an=-.21;q=ev[k]-ce;ev[k]=ce+np.stack([q[:,0]*math.cos(an)-q[:,1]*math.sin(an),q[:,0]*math.sin(an)+q[:,1]*math.cos(an),q[:,2]],1)
eye.data.vertices.foreach_set('co',ev.ravel());eye.data.update()
# ---------- manteau : la silhouette du corps gonflée
ht,hid=part('manteau',lambda g,f:g=='helper-tights' and all(V[i][1]>1.2 and V[i][1]<6.75 for i in f))
Q=bl(V[hid]);nn=np.zeros((len(Q),3));ht.data.vertices.foreach_get('co',Q.ravel());no=np.array([v.normal for v in ht.data.vertices])
infl=.20+.12*np.sin(Q[:,2]*5+3*np.sin(Q[:,0]*2.2))*.4+.05*np.sin(Q[:,0]*9+Q[:,2]*4);Q2=Q+no*infl[:,None];ht.data.vertices.foreach_set('co',Q2.ravel());ht.data.update()
for k,a in (('SUBSURF',{'levels':2,'render_levels':2}),('SOLIDIFY',{'thickness':.12,'offset':1})):
    q=ht.modifiers.new(k,k);[setattr(q,i,j) for i,j in a.items()]
tx=bpy.data.textures.new('pli','CLOUDS');tx.noise_scale=.75;q=ht.modifiers.new('p','DISPLACE');q.texture=tx;q.strength=.13;ht.data.materials.append(COAT)
# ---------- outils de formes
def smooth(o,l=0):
    o.data.shade_smooth()
    if l:q=o.modifiers.new('s','SUBSURF');q.levels=q.render_levels=l
    return o
def grid(name,P3,mat,cu=False,cv=False,th=0,l=1):
    nu,nv=P3.shape[:2];f=[[i*nv+j,((i+1)%nu)*nv+j,((i+1)%nu)*nv+(j+1)%nv,i*nv+(j+1)%nv] for i in range(nu if cu else nu-1) for j in range(nv if cv else nv-1)]
    o=mesh(name,P3.reshape(-1,3),f)
    if th:q=o.modifiers.new('t','SOLIDIFY');q.thickness=th;q.offset=1
    if l:q=o.modifiers.new('s','SUBSURF');q.levels=q.render_levels=l
    o.data.materials.append(mat);return o
def tube(name,path,r,mat,closed=False,k=12,flat=1.,up=None):
    path=np.asarray(path,float);n=len(path);d=np.roll(path,-1,0)-np.roll(path,1,0)
    if not closed:d[0]=path[1]-path[0];d[-1]=path[-1]-path[-2]
    d/=np.linalg.norm(d,axis=1)[:,None];u=np.tile(np.array([0,0,1.]) if up is None else up,(n,1)) if up is None or np.ndim(up)==1 else up
    s=np.cross(d,u);s/=np.linalg.norm(s,axis=1)[:,None]+1e-9;w=np.cross(s,d);a=np.arange(k)/k*2*np.pi;r=np.broadcast_to(np.asarray(r,float),(n,))
    return grid(name,path[:,None]+r[:,None,None]*(np.cos(a)[None,:,None]*s[:,None]*flat+np.sin(a)[None,:,None]*w[:,None]),mat,closed,True,l=1)
def rivet(p,n,r,mat):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=10,radius=r,location=p);o=bpy.context.object;o.scale=(1,1,.6);o.rotation_euler=Vector(n).to_track_quat('Z','Y').to_euler();smooth(o).data.materials.append(mat)
def frame(n,up=(0,0,1)):
    n=np.array(n,float);n/=np.linalg.norm(n);s=np.cross(up,n);s/=np.linalg.norm(s);return s,np.cross(n,s),n
dg=bpy.context.evaluated_depsgraph_get();BV=BVHTree.FromObject(body,dg);BC=BVHTree.FromObject(ht,dg)
def cast(o,d,bv=BV):
    h=bv.ray_cast(Vector(o),Vector(d));return np.array(h[0]) if h[0] else None
# ---------- lunettes relevées sur le front
GZ=8.72;loop=[]
for a in np.linspace(0,2*np.pi,72,endpoint=False):
    d=np.array([math.sin(a),-math.cos(a),0]);cz=GZ-.10*(1-math.cos(a));h=BV.ray_cast(Vector((0,-.45,cz))+Vector(d)*4,Vector(-d));loop.append(np.array(h[0])+d*.10)
loop=np.array(loop);loop=(loop+np.roll(loop,1,0)+np.roll(loop,-1,0))/3
out=loop-np.array([0,-.45,0])-np.stack([0*loop[:,0],0*loop[:,0],loop[:,2]],1);out/=np.linalg.norm(out,axis=1)[:,None]
up=np.array([0,0,1.]);w=np.linspace(-.17,.17,7);grid('sangle',loop[:,None]+up*w[None,:,None]+out[:,None]*(.02*(1-(w/.17)**2))[None,:,None],STRAP,True,False,.055)
for e in(-.165,.165):tube('couture',loop+up*e+out*.05,.014,STRAP,True,6)
gm=Mt('verre');n=gm.n('ShaderNodeTexNoise',{'Vector':oc(gm),'Scale':5,'Detail':8});GL=gm.out(gm.n('ShaderNodeBsdfPrincipled',{'Base Color':gm.ramp(n,[(.3,(.26,.055,.004)),(.75,(.62,.19,.012))]),'Metallic':.0,'Roughness':gm.ramp(n,[(.4,(.04,)*3),(.8,(.22,)*3)]),'Specular IOR Level':.9,'Coat Weight':1.,'Coat Roughness':.03,'Emission Color':(1,.33,.03,1),'Emission Strength':.10}))
a=np.arange(64)/64*2*np.pi
for sx in(-1,1):
    c0=np.array([sx*.47,-1.72,GZ+.06]);h=BV.ray_cast(Vector((sx*.47,-5,GZ+.02)),Vector((0,1,0)));c0[1]=h[0][1]-.12
    s,u,nn=frame((sx*.24,-1,.20))
    def ring(r,h,mat,name,l=1):# profil (r,h)
        pr=np.array(list(zip(r,h)));return grid(name,c0+pr[None,:,0,None]*(np.cos(a)[:,None,None]*s*1.06+np.sin(a)[:,None,None]*u*.94)+pr[None,:,1,None]*nn,mat,True,False,0,l)
    ring([.40,.43,.41,.40,.40],[-.16,-.05,.02,.10,.14],STRAP,'joint')
    ring([.30,.335,.40,.415,.415,.40,.36,.345,.36,.345,.31,.29,.285,.28],[.10,.10,.10,.12,.20,.225,.23,.25,.30,.335,.34,.32,.25,.18],BRASS,'cercle')
    ring([0.001,.10,.20,.27,.295],[.275,.268,.245,.21,.18],GL,'verre')
    ring([.425,.45,.45,.425],[.13,.135,.185,.19],DARK,'bague')
    for k in range(8):
        t=k/8*2*np.pi+.2;q=c0+.385*(math.cos(t)*s*1.06+math.sin(t)*u*.94)+nn*.225;rivet(q,nn,.022,DARK)
    e=c0+s*sx*.44*1.06+nn*.05;i=np.argmin(np.linalg.norm(loop-(e+np.array([sx*.2,.15,0])),axis=1));tube('patte',[e-s*sx*.05,e+s*sx*.06,loop[i]+out[i]*.06],.075,DARK,False,12,.45)
br=np.array([[t*.12,-1.80-.05*math.cos(t*1.5)-.05,GZ+.10] for t in np.linspace(-1,1,9)]);h=BV.ray_cast(Vector((0,-5,GZ)),Vector((0,1,0)));br[:,1]+=h[0][1]-.10+1.85;tube('pont',br,.06,BRASS,False,12)
# ---------- épaulières de fer rivetées
for sx in(-1,1):
    o0=np.array([sx*1.75,-.15,5.45]);ax=np.array([sx*.80,-.16,.58]);s,u,nn=frame(ax,(0,-1,.2))
    for k,(r0,off,t0,t1) in enumerate([(1.12,.10,.0,1.18),(1.16,-.12,.92,1.42),(1.20,-.36,1.10,1.55)]):
        th=np.linspace(t0+.001,t1,14);ph=np.linspace(0,2*np.pi,56,endpoint=False)
        G3=o0+nn*off+r0*(np.sin(th)[None,:,None]*(np.cos(ph)[:,None,None]*s+np.sin(ph)[:,None,None]*u*1.08)+np.cos(th)[None,:,None]*nn*.92)
        G3+=(rng.normal(size=G3.shape[:2])*.006)[...,None]*nn;grid('plaque',G3,IRON,True,False,.06)
        rim=G3[:,-1]+nn*.02;tube('bord',rim,.06,BRASS if k==0 else DARK,True,10)
        if k<2:
            for i in range(0,56,4):
                q=G3[i,-3];rivet(q+(q-o0)/np.linalg.norm(q-o0)*.065,q-o0,.052,BRASS)
def on(p,d=(0,1,0)):h=BC.ray_cast(Vector(p),Vector(d));return np.array(h[0]) if h[0] else np.array(p)
bd=np.array([on((xx,-6,5.95-(xx+1.5)*1.05))+[0,-.14,0] for xx in np.linspace(-1.5,1.7,34)])
for _ in range(3):bd[1:-1]=(bd[:-2]+bd[1:-1]*2+bd[2:])/4
tn=np.gradient(bd,axis=0);tn/=np.linalg.norm(tn,axis=1)[:,None];wd=np.cross(tn,[0,-1,0]);wd/=np.linalg.norm(wd,axis=1)[:,None];e=np.linspace(-.24,.24,7)
grid('baudrier',bd[:,None]+wd[:,None]*e[None,:,None],STRAP,False,False,.07)
for i in range(3,34,4):rivet(bd[i]+[0,-.08,0],(0,-1,0),.055,BRASS)
# ---------- poils : mèches guides puis poils
me=body.evaluated_get(dg).to_mesh();VV=np.zeros(len(me.vertices)*3);me.vertices.foreach_get('co',VV);VV=VV.reshape(-1,3);me.calc_loop_triangles()
TR=np.zeros(len(me.loop_triangles)*3,int);me.loop_triangles.foreach_get('vertices',TR);TR=TR.reshape(-1,3);ce=VV[TR].mean(1);TR=TR[ce[:,2]>6.5];a_,b_,c_=(VV[TR[:,i]] for i in range(3));TN=np.cross(b_-a_,c_-a_);AR=np.linalg.norm(TN,axis=1);TN/=AR[:,None]+1e-12
def sample(n,mask):
    c=(a_+b_+c_)/3;w=AR*mask(c,TN);w/=w.sum();i=rng.choice(len(AR),n,p=w);r1=np.sqrt(rng.random(n));r2=rng.random(n)
    p=a_[i]*(1-r1)[:,None]+b_[i]*(r1*(1-r2))[:,None]+c_[i]*(r1*r2)[:,None];k=rng.random(n)<mask(p,TN[i]);return p[k],TN[i][k]
def beardm(p,n):
    x,y,z=np.abs(p[:,0]),p[:,1],p[:,2]
    top=np.interp(y,[-1.75,-1.45,-1.1,-.6,-.25],[7.42,7.46,7.52,7.85,8.2]);k=sm(top+.05,top-.12,z)*sm(-.12,-.3,y)*sm(6.62,6.75,z)*(y>-1.7)
    lips=(x<.44)&(z>7.19)&(z<7.47)&(y<-1.2);nose=(x<.42)&(z>7.44)&(y<-1.3);return k*~lips*~nose
def mousm(p,n):
    x,y,z=np.abs(p[:,0]),p[:,1],p[:,2];return ((x<.56)&(y<-1.2)&(z>7.40+.0*x-.12*x)&(z<7.56-.12*x)&(y>-1.66)&(n[:,2]>-.75)).astype(float)
def browm(p,n):
    x,y,z=np.abs(p[:,0]),p[:,1],p[:,2];zc=np.interp(x,[.08,.3,.6,.85],[8.20,8.29,8.33,8.20]);return np.exp(-((z-zc)/.062)**4)*sm(.06,.14,x)*sm(.78,.62,x)*(y<-.9)
def scalpm(p,n):
    x,y,z=np.abs(p[:,0]),p[:,1],p[:,2];line=np.interp(y,[-1.6,-1.2,-.75,-.35,-.1,.2],[8.95,8.86,8.6,8.1,7.9,7.2]);ear=(x>1.05)&(y>-.45)&(y<.25)&(z>7.3)&(z<8.25);return sm(line-.05,line+.12,z)*~ear*(z>7.0)
def push(p,d,bv):
    for i in range(len(p)):
        h=bv.find_nearest(Vector(p[i]),1.5)
        if h[0] is None:continue
        q=np.array(h[0]);nn=np.array(h[1]);s=(p[i]-q)@nn
        if s<d[i]:p[i]+=nn*(d[i]-s)
    return p
def grow(p,n,L,dirf,K,off,wave=.0,stiff=.55,lift=.35,bvs=(BV,)):
    N=len(p);pts=[p.copy()];d=n*lift+dirf(p,0.);d/=np.linalg.norm(d,axis=1)[:,None];ph=rng.random((N,3))*6.28;st=(L/(K-1))[:,None];q=p.copy();fr=rng.uniform(.7,1.4,N)
    for k in range(1,K):
        t=k/(K-1);w=dirf(q,t);d=d*stiff+w*(1-stiff);d+=wave*np.stack([np.sin(ph[:,0]+t*13*fr),np.sin(ph[:,1]+t*11*fr)*.7,np.sin(ph[:,2]+t*9*fr)*.3],1);d/=np.linalg.norm(d,axis=1)[:,None];q=q+d*st
        for bv in bvs:q=push(q,off*min(1,t*3)+.0,bv)
        pts.append(q.copy())
    return np.stack(pts,1)
def kids(Gd,rp,rn,rl,clump,fuzz,curl=.0,K=None):# interpole les guides voisins
    from mathutils.kdtree import KDTree
    kd=KDTree(len(Gd));[kd.insert(Vector(g[0]),i) for i,g in enumerate(Gd)];kd.balance()
    I=np.zeros((len(rp),3),int);W=np.zeros((len(rp),3))
    for i,p in enumerate(rp):
        f=kd.find_n(Vector(p),3)
        for j,(c,ix,ds) in enumerate(f):I[i,j]=ix;W[i,j]=1/(ds+.012)**2.2
    W/=W.sum(1)[:,None];rel=Gd-Gd[:,:1];S=(rel[I]*W[:,:,None,None]).sum(1);nr=rel[I[:,0]]+Gd[I[:,0],:1]-rp[:,None]
    K=Gd.shape[1];t=np.linspace(0,1,K);cl=clump*t**.8;S=S*(1-cl)[None,:,None]+nr*cl[None,:,None]
    N=len(rp);ph=rng.random((N,3))*6.28;f=rng.uniform(5,16,(N,1));am=fuzz*rng.gamma(1.6,.6,(N,1))
    S+=np.stack([np.sin(ph[:,j:j+1]+f*t*(1+.3*j)) -np.sin(ph[:,j:j+1]) for j in range(3)],-1)*(am*t)[...,None];S*=rl[:,None,None];return rp[:,None]+S
HAIR=[]
def hairmat(n,c1,c2,ro=.32):
    m=Mt(n);h=m.n('ShaderNodeHairInfo');r=m.ramp((h,'Random') if 'Random' in h.outputs else (h,0),[(0,c1),(.6,c2),(.93,tuple(min(1,x*1.35+.02) for x in c2)),(1,(.42,.24,.13))])
    return m.out(m.n('ShaderNodeBsdfHairPrincipled',{'Color':r,'Roughness':ro,'Radial Roughness':.42,'Random Roughness':.4,'Coat':.0}))
RED=hairmat('roux',(.075,.0085,.0025),(.215,.030,.0055));BROW=hairmat('sourcil',(.05,.007,.0025),(.14,.020,.005))
def hair(name,S,r,mat,tip=.25):
    N,K=S.shape[:2];o=bpy.data.hair_curves.new(name);o.add_curves([K]*N);o.points.foreach_set('position',S.astype('f').ravel()) if hasattr(o.points[0],'position') else None
    at=o.attributes.get('position') or o.attributes.new('position','FLOAT_VECTOR','POINT');at.data.foreach_set('vector',S.astype('f').ravel())
    ra=o.attributes.get('radius') or o.attributes.new('radius','FLOAT','POINT');t=np.linspace(0,1,K);rr=(r*(1-(1-tip)*t**2.5))[None]*rng.uniform(.75,1.25,(N,1));ra.data.foreach_set('value',rr.astype('f').ravel())
    ob=bpy.data.objects.new(name,o);bpy.context.collection.objects.link(ob);o.materials.append(mat);print(name,N)
def unit(v):return v/(np.linalg.norm(v,axis=1)[:,None]+1e-9)
# barbe
def bdir(p,t):
    sx=np.sign(p[:,0]);x=np.abs(p[:,0]);f=np.stack([-p[:,0]*(.10+.55*sm(.25,.9,t)*(x>.35)),-.42*(1-t)*sm(.3,-1.2,p[:,1])-.12,-np.ones(len(p))],1);return unit(f)
def lenb(p):x=np.abs(p[:,0]);return np.clip(.55+3.0*sm(8.1,7.05,p[:,2])*sm(-.2,-1.25,p[:,1])*(1-.28*np.clip(x/.9,0,1)),.3,3.6)
g,gn=sample(1500,beardm);Gb=grow(g,gn,lenb(g)*rng.uniform(.85,1.1,len(g)),bdir,26,rng.uniform(.03,.42,len(g)),.10,.6,.55,(BV,BC))
r,rn=sample(int(150000*DEN),beardm);S=kids(Gb,r,rn,rng.uniform(.72,1.08,len(r)),.62,.035);hair('barbe',S,.0075/ max(.55,DEN**.35),RED)
# moustache
def mdir(p,t):
    sx=np.sign(p[:,0]+1e-6);return unit(np.stack([sx*(1.15-1.0*sm(.3,.9,t)),-.30*(1-t)*np.ones(len(p)),-.55-1.1*sm(.2,.8,t)*np.ones(len(p))],1))
g,gn=sample(420,mousm);Gm=grow(g,gn,1.35*rng.uniform(.8,1.1,len(g))*(1-.25*np.abs(g[:,0])),mdir,20,rng.uniform(.10,.26,len(g)),.05,.62,.8)
r,rn=sample(int(34000*DEN),mousm);hair('moustache',kids(Gm,r,rn,rng.uniform(.75,1.08,len(r)),.7,.022),.0075/max(.55,DEN**.35),RED)
# sourcils
def edir(p,t):sx=np.sign(p[:,0]);return unit(np.stack([sx*1.0,-.25*np.ones(len(p)),.45-.9*t-.5*sm(.4,.8,np.abs(p[:,0]))],1))
g,gn=sample(260,browm);Ge=grow(g,gn,.27*rng.uniform(.7,1.2,len(g)),edir,10,rng.uniform(.02,.12,len(g)),.12,.6,.8)
r,rn=sample(int(9000*max(DEN,.6)),browm);hair('sourcils',kids(Ge,r,rn,rng.uniform(.6,1.15,len(r)),.45,.02),.0075,BROW)
# cheveux tirés en arrière
def sdir(p,t):return unit(np.stack([p[:,0]*.25,np.ones(len(p))*1.0,-.15-1.2*sm(-.2,1.1,p[:,1])-.6*sm(8.4,7.6,p[:,2])],1))
g,gn=sample(700,scalpm);Gs=grow(g,gn,1.5*rng.uniform(.8,1.2,len(g)),sdir,16,rng.uniform(.03,.20,len(g)),.10,.6,.5)
r,rn=sample(int(70000*DEN),scalpm);hair('cheveux',kids(Gs,r,rn,rng.uniform(.7,1.1,len(r)),.6,.03),.0075/max(.55,DEN**.35),RED)
# col de fourrure
FUR=hairmat('fourrure',(.012,.007,.004),(.055,.028,.014),.4);mh=ht.evaluated_get(dg).to_mesh();VF=np.zeros(len(mh.vertices)*3);mh.vertices.foreach_get('co',VF);VF=VF.reshape(-1,3);mh.calc_loop_triangles()
TF=np.zeros(len(mh.loop_triangles)*3,int);mh.loop_triangles.foreach_get('vertices',TF);TF=TF.reshape(-1,3);sav=(a_,b_,c_,TN,AR);a_,b_,c_=(VF[TF[:,i]] for i in range(3));TN=np.cross(b_-a_,c_-a_);AR=np.linalg.norm(TN,axis=1);TN/=AR[:,None]+1e-12
def furm(p,n):
    d=np.sqrt((p[:,0]/1.62)**2+((p[:,1]+.1)/1.75)**2);return sm(1.12,.95,d)*sm(4.7,5.0,p[:,2])
def fdir(p,t):o=unit(np.stack([p[:,0],p[:,1]+.1,0*p[:,0]],1));return unit(o*.9+np.array([0,0,-.55-.8*t]))
g,gn=sample(900,furm);g=g+gn*.05;Gf=grow(g,gn,.85*rng.uniform(.7,1.25,len(g)),fdir,12,rng.uniform(.05,.35,len(g)),.16,.6,1.1,(BC,))
r_,rn=sample(int(85000*DEN),furm);hair('fourrure',kids(Gf,r_,rn,rng.uniform(.5,1.15,len(r_)),.6,.03),.0085/max(.55,DEN**.35),FUR)
a_,b_,c_,TN,AR=sav
# deux tresses avec bagues
for sx in(-1,1):
    K=90;t=np.linspace(0,1,K);cx=sx*(.50+.12*np.sin(t*2.2));cz=7.05-2.55*t;cy=np.zeros(K)
    for i in range(K):
        h=BC.ray_cast(Vector((cx[i],-6,cz[i])),Vector((0,1,0)));cy[i]=min(-1.62-.25*math.sin(t[i]*3),(h[0][1]-.48) if h[0] else 0)
    for _ in range(12):cy[1:-1]=(cy[:-2]+cy[1:-1]*2+cy[2:])/4
    cp=np.stack([cx,cy,cz],1);am=.115*sm(0,.12,t)*(1-.35*t);al=[]
    for j in range(3):
        a=t*2*np.pi*5+j*2*np.pi/3;ce=cp+np.stack([am*np.sin(a),am*.62*np.sin(2*a),0*a],1);n=int(5200*max(DEN,.35));rr=np.sqrt(rng.random(n))*.105;th=rng.random(n)*6.28
        w=(1-.35*t)*(1-.25*np.cos(2*a));tw=th[:,None]+t[None]*4;al.append(ce[None]+np.stack([rr[:,None]*np.cos(tw)*w,rr[:,None]*np.sin(tw)*w,0*tw],-1)+rng.normal(size=(n,1,3))*.004+np.sin(rng.random((n,1,3))*6.28+t[None,:,None]*rng.uniform(5,30,(n,1,1)))*.006)
    hair('tresse',np.concatenate(al),.0085/max(.55,DEN**.35),RED,.8)
    n=int(3500*max(DEN,.35));e=cp[-1];th=rng.random(n)*6.28;rr=np.sqrt(rng.random(n));tt=np.linspace(0,1,12);fl=.09+.10*np.sin(tt*2.2);hair('pompon',np.stack([e[0]+np.cos(th)[:,None]*rr[:,None]*fl,e[1]+np.sin(th)[:,None]*rr[:,None]*fl,e[2]-tt[None]*rng.uniform(.3,.55,(n,1))],-1),.0085,RED,.3)
    for q in(.50,.97):
        i=int(q*(K-1));ph=np.linspace(0,2*np.pi,40,endpoint=False);pr=[(.165,-.16),(.19,-.155),(.195,-.11),(.175,-.09),(.175,.09),(.195,.11),(.19,.155),(.165,.16)];k=1.0 if q<.6 else .86
        grid('bague',cp[i]+np.array([[[r*k*math.cos(b),r*k*math.sin(b),h] for r,h in pr] for b in ph]),BRASS,True,False,0,2)
# ---------- lumière, cadre, rendu
s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=SPP;s.cycles.use_denoising=True;s.render.resolution_x=RES;s.render.resolution_y=RES;s.render.film_transparent=True;s.cycles.max_bounces=10;s.cycles.transparent_max_bounces=12
s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast';s.view_settings.exposure=-.25
t=Vector((0,-.6,7.35));c=bpy.data.objects.new('c',bpy.data.cameras.new('c'));bpy.context.collection.objects.link(c);s.camera=c;c.data.lens=84;c.location=t+Vector((-3.6,-12.2,-.1));c.rotation_euler=(t-c.location).to_track_quat('-Z','Y').to_euler()
wd=bpy.data.worlds.new('w');s.world=wd;wd.use_nodes=True;nt=wd.node_tree;nt.nodes.clear();bg=nt.nodes.new('ShaderNodeBackground');o=nt.nodes.new('ShaderNodeOutputWorld');g=nt.nodes.new('ShaderNodeTexGradient');nt.links.new(bg.outputs[0],o.inputs[0]);bg.inputs[0].default_value=(.10,.12,.17,1);bg.inputs[1].default_value=.30
def light(p,e,cl,sz,to=t):
    l=bpy.data.lights.new('l','AREA');l.energy=e;l.size=sz;l.color=cl;o=bpy.data.objects.new('l',l);bpy.context.collection.objects.link(o);o.location=t+Vector(p);o.rotation_euler=(to-o.location).to_track_quat('-Z','Y').to_euler()
light((-6,-7,4.5),1750,(1,.68,.42),1.7);light((5.5,-7,1.0),120,(1,.62,.38),4);light((6,5,3.5),2600,(.36,.55,1),2.5);light((-6,5,4),1300,(1,.45,.16),2.5);light((0,-9,8),130,(1,.85,.7),4)
s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';s.render.filepath=R+'/out/'+OUT+'.png';bpy.ops.render.render(write_still=True)
if os.environ.get('SAVE'):bpy.ops.wm.save_as_mainfile(filepath=R+'/nain.blend')
