# Décor réaliste : chaque objet est sculpté en détail puis cuit (couleur, relief, rugosité) sur un modèle léger
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bpy,math,random,numpy as np
bpy.ops.wm.read_factory_settings(use_empty=True)
from bake import *;import nmat;from nmat import Mt,oc
from mathutils import noise,Vector,Euler
H=os.path.dirname(os.path.abspath(__file__));T=nmat.T;NAME=sys.argv[1];SIZE=int(sys.argv[2]);rnd=random.Random(sum(map(ord,NAME)))
def act(o):bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
def ap(o,k,**a):act(o);m=o.modifiers.new(k,k);[setattr(m,x,y) for x,y in a.items()];bpy.ops.object.modifier_apply(modifier=k);return o
HI=[];LO=[]
def add(hi,lo):HI.append(hi);LO.append(lo) if lo else None
def tint(o,v):a=o.data.attributes.new('teinte','FLOAT','POINT');a.data.foreach_set('value',[v]*len(o.data.vertices))
# ---------- matières (photos CC0 Poly Haven + usure calculée)
def img(m,f,vec,cs='sRGB'):x=m.n('ShaderNodeTexImage',{'Vector':vec},projection='BOX',projection_blend=.25);x.image=bpy.data.images.load(T+f,check_existing=True);x.image.colorspace_settings.name=cs;return x
def wood(n='bois',f='floor.oak',mul=(.62,.44,.30),sc=.55,rot=(0,0,0),paint=None):
    m=Mt(n);tn=m.n('ShaderNodeAttribute',attribute_name='teinte');u=m.n('ShaderNodeUVMap');c=oc(m)
    p=m.n('ShaderNodeMapping',{'Vector':m.n('ShaderNodeUVMap',uv_map='fil'),'Scale':(sc,)*3});d=m.n('ShaderNodeTexImage',{'Vector':p});d.image=bpy.data.images.load(T+f+'_c.webp',check_existing=True)
    w=m.n('ShaderNodeTexNoise',{'Vector':m.n('ShaderNodeMapping',{'Vector':m.n('ShaderNodeUVMap',uv_map='fil'),'Scale':(2.2,38,1)}),'Scale':1.6,'Detail':10,'Roughness':.72});big=m.n('ShaderNodeTexNoise',{'Vector':c,'Scale':2.4,'Detail':8,'Roughness':.66});ao=m.n('ShaderNodeAmbientOcclusion',{'Distance':.09},samples=8);g=m.n('ShaderNodeNewGeometry')
    col=m.mix(1.,d,mul,'MULTIPLY');v=m.ramp((tn,2),[(0,(.52,.52,.55)),(1,(1.35,1.28,1.2))]);col=m.mix(1.,(col),v,'MULTIPLY');col=m.mix(m.ramp(w,[(.36,(.85,)*3),(.55,(0,0,0))]),col,(.05,.03,.018))
    if paint:col=m.mix(m.ramp(big,[(.40,(0,0,0)),(.47,(.92,)*3)]),col,paint)
    col=m.mix(m.ramp(big,[(.52,(0,0,0)),(.75,(.6,)*3)]),col,(.045,.03,.02));col=m.mix(m.ramp((g,7),[(.52,(0,0,0)),(.60,(.75,)*3)]),col,(.46,.31,.18));col=m.mix(m.ramp((ao,1),[(.25,(1,1,1)),(.8,(0,0,0))]),col,(.012,.008,.005))
    b=m.n('ShaderNodeBump',{'Strength':.7,'Distance':.012,'Height':w})
    return m.out(m.n('ShaderNodeBsdfPrincipled',{'Base Color':(col,2),'Roughness':m.ramp(w,[(.3,(.88,)*3),(.7,(.62,)*3)]),'Normal':b}))
def stone(n='pierre',a=(.26,.235,.21),b=(.12,.108,.10),sc=1.,moss=.25,rough=(.72,.95)):
    m=Mt(n);c=oc(m);tn=m.n('ShaderNodeAttribute',attribute_name='teinte')
    n1=m.n('ShaderNodeTexNoise',{'Vector':c,'Scale':2.2*sc,'Detail':12,'Roughness':.68});n2=m.n('ShaderNodeTexNoise',{'Vector':c,'Scale':17*sc,'Detail':10,'Roughness':.74});n3=m.n('ShaderNodeTexNoise',{'Vector':c,'Scale':60*sc,'Detail':4});ao=m.n('ShaderNodeAmbientOcclusion',{'Distance':.12},samples=8);g=m.n('ShaderNodeNewGeometry')
    ph=img(m,'floor.concrete_c.webp',m.n('ShaderNodeMapping',{'Vector':c,'Scale':(.5*sc,)*3}));gr=m.n('ShaderNodeRGBToBW',{0:ph})
    col=m.mix(m.ramp(n1,[(.32,(0,0,0)),(.68,(1,1,1))]),b,a);col=m.mix(.75,col,m.ramp(gr,[(.02,(.38,.36,.34)),(.16,(1.25,1.22,1.18))]),'MULTIPLY');col=m.mix(1.,col,m.ramp((tn,2),[(0,(.62,.60,.60)),(.5,(1.,.96,.9)),(1,(1.4,1.36,1.3))]),'MULTIPLY')
    col=m.mix(m.ramp(n2,[(.30,(.7,)*3),(.48,(0,0,0))]),col,tuple(x*.35 for x in b));col=m.mix(m.ramp((g,7),[(.52,(0,0,0)),(.60,(.55,)*3)]),col,tuple(min(1,x*1.65) for x in a))
    if moss:
        z=m.n('ShaderNodeSeparateXYZ',{0:(g,1)});k=m.n('ShaderNodeMath',{0:m.ramp(n1,[(.50,(0,0,0)),(.64,(1,1,1))]),1:moss},operation='MULTIPLY');col=m.mix(k,col,(.055,.062,.022))
    col=m.mix(m.ramp((ao,1),[(.20,(1,1,1)),(.80,(0,0,0))]),col,(.014,.010,.008))
    bu=m.n('ShaderNodeBump',{'Strength':.55,'Distance':.012,'Height':n2});bu=m.n('ShaderNodeBump',{'Strength':.35,'Distance':.004,'Height':n3,'Normal':bu})
    return m.out(m.n('ShaderNodeBsdfPrincipled',{'Base Color':(col,2),'Roughness':m.ramp(n2,[(.3,(rough[1],)*3),(.7,(rough[0],)*3)]),'Normal':bu}))
IRON=nmat.iron()
# ---------- formes
def cube(d,p=(0,0,0),r=(0,0,0),bev=.0,seg=1,div=0,name='b'):
    bpy.ops.mesh.primitive_cube_add(size=1);o=bpy.context.object;o.name=name;o.scale=d;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if bev:ap(o,'BEVEL',width=bev,segments=seg)
    if div:
        act(o);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.object.mode_set(mode='OBJECT');ap(o,'REMESH',mode='VOXEL',voxel_size=div)
    o.location=p;o.rotation_euler=r;return o
def bake_tf(o):act(o);bpy.ops.object.transform_apply(location=True,rotation=True,scale=True);return o
def fil(o,ax,off):# coordonnées dans le sens du bois
    u=o.data.uv_layers.new(name='fil');q=[i for i in range(3) if i!=ax];co=[v.co for v in o.data.vertices]
    for p in o.data.polygons:
        n=[abs(x) for x in p.normal];t=q[0] if n[q[1]]>n[q[0]] else q[1]
        for l in p.loop_indices:c=co[o.data.loops[l].vertex_index];u.data[l].uv=(c[ax]+off,c[t]+(c[q[0]]+c[q[1]]-c[t])*.3+off*1.7)
def plank(d,p,r=(0,0,0),mat=None,warp=.006,lo=True,ax=None,tn=None):
    ax=max(range(3),key=lambda i:d[i]) if ax is None else ax;k=rnd.random()*50;h=cube(d,bev=min(.018,min(d)*.22),seg=2,name='hi');act(h)
    for _ in range(3):bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.subdivide(number_cuts=2 if _<1 else 1);bpy.ops.object.mode_set(mode='OBJECT')
    fil(h,ax,k)
    for v in h.data.vertices:
        s=v.co.copy();s[ax]*=.35;n=noise.noise(s*9+Vector((k,)*3))*warp+noise.noise(s*28+Vector((k,)*3))*warp*.45;c=v.co
        for i in range(3):
            if i!=ax:c[i]*=1+n/max(.03,d[i]/2)
        e=(abs(c[ax])-d[ax]/2+.05)/.05
        if e>0:c[ax]+=-math.copysign(1,c[ax])*max(0,noise.noise(Vector((c[(ax+1)%3]*30,c[(ax+2)%3]*30,k))))*.03*e
    tint(h,rnd.random() if tn is None else tn);h.data.materials.append(mat);h.data.shade_smooth();h.location=p;h.rotation_euler=r;bake_tf(h)
    l=None
    if lo:l=cube(d,p,r,name='lo');bake_tf(l)
    add(h,l)
def rock(d,p,r=(0,0,0),mat=None,res=.02,rg=.02,chips=7,lo='box',tn=None,bev=.05,face=None):
    k=rnd.random()*90;h=cube(d,bev=min(bev,min(d)*.2),seg=2,div=res,name='hi');n=len(h.data.vertices);C=np.zeros(n*3);h.data.vertices.foreach_get('co',C);C=C.reshape(-1,3);N=np.zeros(n*3);h.data.vertices.foreach_get('normal',N);N=N.reshape(-1,3);D=np.array([noise.fractal(Vector(c)*3.2+Vector((k,)*3),1,2,4)*rg+noise.noise(Vector(c)*11+Vector((k,)*3))*rg*.45 for c in C])
    for _ in range(chips):# éclats sur les arêtes
        e=np.array([rnd.choice((-1,1))*x/2 for x in d]);i=rnd.randrange(3);e[i]=rnd.uniform(-.5,.5)*d[i];q=np.linalg.norm(C-e,axis=1)/(rnd.uniform(.05,.17)*min(1,min(d)*1.6));D-=np.where(q<1,.055*(1-q*q)**1.2*min(1,min(d)*1.6),0)
    h.data.vertices.foreach_set('co',(C+N*D[:,None]).ravel());h.data.update();h.data.shade_smooth();tint(h,rnd.random() if tn is None else tn);h.data.materials.append(mat);h.location=p;h.rotation_euler=r;bake_tf(h)
    l=None
    if lo:l=cube(d,p,r,bev=lo if isinstance(lo,float) else 0,name='lo');bake_tf(l)
    add(h,l)
def lathe(pr,n,p=(0,0,0),cap=False,name='t',s=(1,1)):
    V=[(r*math.cos(i*math.tau/n)*s[0],r*math.sin(i*math.tau/n)*s[1],z) for r,z in pr for i in range(n)];F=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(len(pr)-1) for i in range(n)]
    if cap:F+=[tuple(range(n))[::-1],tuple((len(pr)-1)*n+i for i in range(n))]
    me=bpy.data.meshes.new(name);me.from_pydata(V,[],F);me.update();o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);o.location=p;return o
def ironed(o):o.data.materials.append(IRON);tint(o,.5);o.data.shade_smooth();return o
def nail(p,r=.018,d=(0,0,1)):bpy.ops.mesh.primitive_uv_sphere_add(segments=12,ring_count=8,radius=r,location=p);add(ironed(bake_tf(bpy.context.object)),None)
def strap(d,p,r=(0,0,0),lo=True):
    h=cube(d,bev=min(d)*.3,seg=2,div=max(.008,min(d)*.35),name='hi');k=rnd.random()*9
    for v in h.data.vertices:v.co+=v.normal*(noise.noise(v.co*14+Vector((k,)*3))*.006)
    ironed(h);h.location=p;h.rotation_euler=r;bake_tf(h);l=None
    if lo:l=bake_tf(cube(d,p,r,name='lo'))
    add(h,l)
def crate():
    W=wood();t=.05
    for ax in(0,1):
        for s in(-1,1):# côtés : 4 planches derrière un cadre
            for i in range(4):
                z=-.36+i*.24;d=[.92,t,.225];p=[0,s*.44,z]
                if ax:d=[t,.92,.225];p=[s*.44,0,z]
                plank(d,p,mat=W,lo=False)
            for z in(-.42,.42):
                d=[1.,.07,.16];p=[0,s*.465,z]
                if ax:d=[.07,1.,.16];p=[s*.465,0,z]
                plank(d,p,mat=W,tn=.35,lo=False)
            for q in(-.42,.42):
                d=[.16,.075,.70];p=[q,s*.468,0]
                if ax:d=[.075,.16,.70];p=[s*.468,q,0]
                plank(d,p,mat=W,tn=.3,lo=False)
            d=[.14,.055,.98];p=[0,s*.462,0];r=(0,.76,0)
            if ax:d=[.055,.14,.98];p=[s*.462,0,0];r=(.76,0,0)
            plank(d,p,r,mat=W,tn=.6,lo=False)
    for s in(-1,1):
        for i in range(4):plank([.235,.94,t],[-.36+i*.24,0,s*.455],mat=W,lo=False)
        for q in(-.42,.42):plank([1.,.15,.06],[0,q,s*.475],mat=W,tn=.4,lo=False)
    for x in(-1,1):
        for y in(-1,1):
            for z in(-1,1):
                strap([.17,.17,.012],[x*.42,y*.42,z*.505],lo=False);strap([.17,.012,.17],[x*.42,y*.507,z*.42],lo=False);strap([.012,.17,.17],[x*.507,y*.42,z*.42],lo=False)
                nail((x*.38,y*.515,z*.38),.014);nail((x*.515,y*.38,z*.38),.014);nail((x*.38,y*.38,z*.515),.014)
    # modèle léger : cube au cadre en relief
    bpy.ops.mesh.primitive_cube_add(size=1.);o=bpy.context.object;act(o);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_mode(type='FACE');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.inset(thickness=.16,depth=-.035,use_individual=True);bpy.ops.object.mode_set(mode='OBJECT');LO.append(o);return .1
def barrel(powder=False):
    W=wood('douelle','floor.oak',(.60,.40,.26) if not powder else (.50,.33,.23),.6,paint=(.23,.022,.012) if powder else None);n=14;hh=.72 if not powder else .56;R0=lambda z:.40+.10*(1-(z/hh)**2)
    for i in range(n):# douelles
        a=(i+.5)*math.tau/n;w=math.tau/n*.955;V=[];F=[];nz,na=40,8;k=rnd.random()*40;o_=rnd.uniform(-.006,.006)
        for zi in range(nz+1):
            z=-hh+2*hh*zi/nz
            for ai in range(na+1):
                b=a+w*(ai/na-.5);e=1-abs(ai/na-.5)*2;r=R0(z)+o_-.014*max(0,1-e*4)**2+noise.noise(Vector((b*14,z*2.2,k)))*.006;V.append((r*math.cos(b),r*math.sin(b),z))
        for zi in range(nz):
            for ai in range(na):q=zi*(na+1)+ai;F.append((q,q+1,q+na+2,q+na+1))
        me=bpy.data.meshes.new('d');me.from_pydata(V,[],F);o=bpy.data.objects.new('hi',me);bpy.context.collection.objects.link(o);u=me.uv_layers.new(name='fil')
        for l in me.loops:v=me.vertices[l.vertex_index].co;u.data[l.index].uv=(v.z+k,math.atan2(v.y,v.x)*.45+k*1.3)
        tint(o,rnd.random());me.materials.append(W);me.shade_smooth();HI.append(o)
    for s in(-1,1):
        for i in range(5):
            x=-.29+i*.145;L=2*math.sqrt(max(.01,.385**2-x*x));plank([.14,L,.04],[x,0,s*(hh-.05)],mat=W,lo=False)
        add(ironed(lathe([(R0(hh)*.0+.385,s*(hh-.10)),(.385,s*(hh-.02))],64)),None)
    for z,wd in((-hh*.86,.10),(-hh*.40,.085),(hh*.40,.085),(hh*.86,.10)):
        r=R0(z);k=.012;h=lathe([(R0(z-wd/2)-.02,z-wd/2),(R0(z-wd/2)+k,z-wd/2+.006),(r+k+.004,z),(R0(z+wd/2)+k,z+wd/2-.006),(R0(z+wd/2)-.02,z+wd/2)],96);
        for v in h.data.vertices:v.co*=1+noise.noise(v.co*12)*.006
        add(ironed(h),None);a=rnd.random()*6
        for j in(0,.10):nail(((r+k)*math.cos(a+j),(r+k)*math.sin(a+j),z),.017)
    if powder:
        ROPE=Mt('corde');ROPE=ROPE.out(ROPE.n('ShaderNodeBsdfPrincipled',{'Base Color':(.36,.27,.16,1),'Roughness':.9}))
        o=lathe([(.024,hh-.05),(.022,hh+.10),(.03,hh+.12)],10,cap=True);o.data.materials.append(ROPE);tint(o,.5);o.data.shade_smooth();add(o,lathe([(.03,hh-.05),(.03,hh+.12)],4,cap=True))
    zs=[-hh,-hh*.93,-hh*.79,-hh*.45,-hh*.35,hh*.35,hh*.45,hh*.79,hh*.93,hh];N=18
    LO.append(lathe([(.36,-hh+.05),(.385,-hh)]+[(R0(z)+(.012 if i not in(0,9) else 0),z) for i,z in enumerate(zs)]+[(.385,hh),(.36,hh-.05)],N,cap=True));return .07
def slab():
    W=wood('planches','floor.walnut',(1.15,.92,.70),.5)
    for i in range(6):plank([.318,2.,.13],[-.8333+i*.3333,0,.08],(0,0,rnd.uniform(-.006,.006)),mat=W,warp=.008,lo=False)
    for y in(-.72,.72):
        plank([1.96,.24,.17],[0,y,-.065],mat=W,tn=.3,lo=False)
        for i in range(6):nail((-.8333+i*.3333,y,.15),.022)
    for y in(-.94,.94):strap([2.02,.05,.02],[0,y,.15],lo=False)
    a=cube((2,2,.14),(0,0,.08));bake_tf(a);LO.append(a)
    for y in(-.72,.72):b=cube((1.96,.24,.16),(0,y,-.07));LO.append(bake_tf(b))
    return .06
def block():
    S=stone(a=(.27,.255,.24),b=(.13,.122,.118),moss=.18);rock([1.1,1.1,.80],[0,0,.425],mat=S,rg=.03,chips=14,res=.022,lo=.05,tn=.65);rock([1.1,1.1,.80],[0,0,-.425],mat=S,rg=.03,chips=14,res=.022,lo=.05,tn=.3);strap([.5,.05,.05],[.1,-.53,0],lo=False);strap([.05,.5,.05],[.53,.05,0],lo=False);return .07
def floor():
    S=stone('dalle',a=(.235,.205,.175),b=(.115,.100,.088),moss=.30,rough=(.42,.9));L=2.8;cut=[[(0,0,1.5,1.2),(1.5,0,1.3,.85),(1.5,.85,1.3,.95),(0,1.2,.8,1.6),(.8,1.2,.7,.9),(.8,2.1,1.1,.7),(1.5,1.8,.4,.3),(1.9,1.8,.9,1.0)]]
    for x,y,w,h in cut[0]:rock([w-.045,h-.045,.22],[x+w/2-L/2,y+h/2-L/2,-.11+rnd.uniform(-.018,.012)],(rnd.uniform(-.008,.008),rnd.uniform(-.008,.008),0),mat=S,res=.016,rg=.013,chips=9,lo=None,bev=.03)
    M=stone('terre',a=(.06,.045,.032),b=(.03,.022,.016),moss=.5);g=cube((L,L,.1),(0,0,-.13));bake_tf(g);tint(g,.5);g.data.materials.append(M);HI.append(g)
    bpy.ops.mesh.primitive_plane_add(size=L);LO.append(bpy.context.object);return .08
def masonry(W,HT,door=False):
    S=stone('mur',a=(.25,.215,.185),b=(.115,.100,.09),moss=.22);y=0;row=0;rows=[.52,.44,.50,.42,.48,.44];hs=[r*HT/sum(rows) for r in rows]
    for h in hs:
        x=-W/2;off=(row%2)*.28;ws=[]
        while x<W/2-.02:
            w=rnd.uniform(.55,.95) if x>-W/2 or not off else off+.3
            if W/2-(x+w)<.35:w=W/2-x
            x0,x1=x,x+w;x+=w
            if door:# ouverture en plein cintre
                cx=(x0+x1)/2;cz=y+h/2
                if abs(cx)<1.28 and cz<1.45:
                    if x1>1.0 and cx>0 and x1>1.3:x0=max(x0,1.30)
                    elif x0<-1.0 and cx<0 and x0<-1.3:x1=min(x1,-1.30)
                    else:continue
                if math.hypot(max(0,abs(cx)-.2),max(0,cz-1.35))<1.42 and cz>=1.45 and abs(cx)<1.3:
                    if x1>1.25 and cx>0:x0=max(x0,1.3)
                    elif x0<-1.25 and cx<0:x1=min(x1,-1.3)
                    elif cz<2.55:continue
            if x1-x0<.12:continue
            o=rnd.uniform(-.03,.03);rock([x1-x0-.035,.34,h-.035],[(x0+x1)/2,o,y+h/2],(rnd.uniform(-.012,.012),0,rnd.uniform(-.015,.015)),mat=S,res=.02,rg=.02,chips=7,lo=.045,bev=.04)
        y+=h;row+=1
    M=stone('joint',a=(.075,.06,.048),b=(.04,.032,.026),moss=.3)
    def back(d,p):g=cube(d,p);bake_tf(g);tint(g,.5);g.data.materials.append(M);l=cube(d,p,name='lo');add(g,bake_tf(l))
    if not door:back((W,.18,HT),(0,.04,HT/2))
    else:
        for s in(-1,1):back((W/2-1.05,.18,HT),(s*(W/4+.525),.04,HT/2))
        back((2.1,.18,HT-2.45),(0,.04,(HT+2.45)/2));n=11
        for i in range(n):a=math.pi*(i+.5)/n;rock([.40,.46,.31],[1.17*math.cos(a),-.03,1.35+1.17*math.sin(a)],(0,-a,0),mat=S,res=.018,rg=.016,chips=6,lo=.03,tn=.75 if i!=5 else 1)
        for s in(-1,1):
            for i in range(3):rock([.40,.46,.43],[s*1.17,-.03,.225+i*.45],mat=S,res=.018,rg=.016,chips=6,lo=.03,tn=.7)
    return .05
def pillar():
    S=stone('colonne',a=(.27,.235,.20),b=(.13,.112,.10),moss=.22)
    rock([1.1,1.1,.30],[0,0,.15],mat=S,rg=.015,chips=10,lo=.04);rock([.94,.94,.16],[0,0,.37],mat=S,rg=.012,chips=8,lo=.03);rock([1.0,1.0,.18],[0,0,2.62],mat=S,rg=.012,chips=8,lo=.03);rock([1.14,1.14,.20],[0,0,2.80],mat=S,rg=.015,chips=10,lo=.04)
    for i in range(3):
        z0=.45+i*.693;k=rnd.random()*50;P=[(.36-.03*0,z0+.012)]+[(.38+.0*j,z0+.03+j*.633/30) for j in range(31)]+[(.36,z0+.683)];h=lathe(P,120,cap=True)
        for v in h.data.vertices:
            c=v.co;a=math.atan2(c.y,c.x);n=noise.fractal(Vector((c.x*4,c.y*4,c.z*3+k)),1,2,4)*.016-.012*max(0,math.cos(a*12))**6;l=math.hypot(c.x,c.y) or 1;c.x+=c.x/l*n;c.y+=c.y/l*n
        tint(h,rnd.random());h.data.materials.append(S);h.data.shade_smooth();HI.append(h)
    LO.append(lathe([(.385,.44),(.385,1.13),(.365,1.145),(.385,1.16),(.385,1.82),(.365,1.837),(.385,1.85),(.385,2.55)],20));return .06
def torch():
    W=wood('manche','floor.walnut',(1.1,.85,.6),.8);o=lathe([(.028,-.32),(.034,-.1),(.042,.2),(.045,.3)],24,cap=True);fil(o,2,3.);tint(o,.4);o.data.materials.append(W);o.data.shade_smooth();o.rotation_euler=(.30,0,0);o.location=(0,-.17,0);bake_tf(o);l=lathe([(.034,-.32),(.047,.3)],7,cap=True);l.rotation_euler=(.30,0,0);l.location=(0,-.17,0);add(o,bake_tf(l))
    c=Mt('charbon');c=c.out(c.n('ShaderNodeBsdfPrincipled',{'Base Color':(.012,.010,.009,1),'Roughness':.95}))
    for z,r in((.20,.075),(.30,.095)):
        for hi in(1,0):
            q=lathe([(r-.014,-.018),(r,-.018),(r,.018),(r-.014,.018)],48 if hi else 9);q.rotation_euler=(.30,0,0);q.location=(0,-.17-math.sin(.3)*z,math.cos(.3)*z);bake_tf(q)
            if hi:HI.append(ironed(q))
            else:LO.append(q)
    for i in range(6):
        a=i*math.tau/6
        for hi in(1,0):
            q=cube((.014,.022,.20) if hi else (.016,.024,.2),(0,0,0),bev=.004 if hi else 0);q.location=(.088*math.cos(a),.088*math.sin(a),.27);q.rotation_euler=(0,.14,a);bake_tf(q);q.rotation_euler=(.30,0,0);q.location=(0,-.17,0);bake_tf(q)
            if hi:HI.append(ironed(q))
            else:LO.append(q)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4,radius=.082);q=bpy.context.object
    for v in q.data.vertices:v.co*=1+noise.noise(v.co*26)*.22
    q.data.materials.append(c);tint(q,.5);q.location=(0,-.17-math.sin(.3)*.30,math.cos(.3)*.30);bake_tf(q);bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=.085,location=q.location);p=bpy.context.object;p.location=(0,-.17-math.sin(.3)*.30,math.cos(.3)*.30);add(q,bake_tf(p))
    strap([.13,.03,.40],[0,.0,-.06]);strap([.035,.19,.035],[0,-.10,-.16]);strap([.035,.19,.035],[0,-.12,.06])
    for z in(-.21,.09):nail((0,-.02,z),.022)
    return .03
def banner():
    n,m=40,60
    def cl(nx,nz):
        V=[];F=[]
        for j in range(nz+1):
            for i in range(nx+1):
                u=i/nx*2-1;t=j/nz;y=-.10-.035*math.sin(u*7+t*1.5)*(.3+t)-.02*math.sin(u*15+3*t);z=-t*1.9-(.24*(1-abs(u))*t**6)+ (0 if t<1 else 0);V.append((u*.55*(1-.03*math.sin(t*3)),y,z))
        for j in range(nz):
            for i in range(nx):q=j*(nx+1)+i;F.append((q,q+nx+1,q+nx+2,q+1))
        me=bpy.data.meshes.new('t');me.from_pydata(V,[],F);me.update();o=bpy.data.objects.new('t',me);bpy.context.collection.objects.link(o);me.shade_smooth();return o
    h=cl(n*2,m*2);l=cl(10,12);m_=Mt('drap');c=oc(m_);s=m_.n('ShaderNodeSeparateXYZ',{0:c});wv=m_.n('ShaderNodeTexNoise',{'Vector':m_.n('ShaderNodeMapping',{'Vector':c,'Scale':(120,1,120)}),'Scale':1,'Detail':3});d=m_.n('ShaderNodeTexNoise',{'Vector':c,'Scale':3,'Detail':10,'Roughness':.7})
    ab=lambda x:m_.n('ShaderNodeMath',{0:x},operation='ABSOLUTE');M=lambda a,b,o:m_.n('ShaderNodeMath',{0:a,1:b},operation=o)
    x=ab((s,0));e=m_.ramp(x,[(.42,(0,0,0)),(.425,(1,1,1)),(.47,(1,1,1)),(.475,(0,0,0))]);zc=M((s,2),.95,'ADD');zz=ab(zc);dist=M(x,zz,'ADD');em=m_.ramp(dist,[(.20,(1,1,1)),(.205,(0,0,0)),(.27,(0,0,0)),(.275,(1,1,1)),(.31,(1,1,1)),(.315,(0,0,0))])
    col=m_.mix(m_.ramp(d,[(.35,(0,0,0)),(.65,(1,1,1))]),(.085,.008,.006),(.21,.020,.012));col=m_.mix(e,col,(.36,.20,.05));col=m_.mix(em,col,(.38,.22,.06));col=m_.mix(m_.ramp(d,[(.52,(0,0,0)),(.72,(.8,)*3)]),col,(.03,.016,.012));b=m_.n('ShaderNodeBump',{'Strength':.4,'Distance':.004,'Height':wv})
    h.data.materials.append(m_.out(m_.n('ShaderNodeBsdfPrincipled',{'Base Color':(col,2),'Roughness':.93,'Normal':b})));tint(h,.5);add(h,l)
    for hi in(1,0):
        q=lathe([(.03,-.68),(.03,.68)],24 if hi else 7,cap=True);q.rotation_euler=(0,math.pi/2,0);q.location=(0,-.10,.02);bake_tf(q);(HI.append(ironed(q)) if hi else LO.append(q))
    for x in(-.68,.68):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=20,ring_count=12,radius=.055,location=(x,-.10,.02));HI.append(ironed(bake_tf(bpy.context.object)));bpy.ops.mesh.primitive_uv_sphere_add(segments=7,ring_count=5,radius=.057,location=(x,-.10,.02));LO.append(bake_tf(bpy.context.object))
    return .025
def shard():# éclats : bois, pierre, os sur une même forme
    S=stone('eclat',a=(.75,.75,.75),b=(.42,.42,.42),moss=0,sc=1.6)
    rock([.9,.5,.36],[0,0,0],mat=S,res=.03,rg=.08,chips=9,lo=.10,tn=.6);return .1
EX={'caisse':crate,'baril':barrel,'poudre':lambda:barrel(True),'planches':slab,'pierre':block,'sol':floor,'mur':lambda:masonry(2.8,2.8),'porte':lambda:masonry(2.8,2.8,True),'pilier':pillar,'torche':torch,'banniere':banner,'eclat':shard}[NAME]()
def join(L,n):bpy.ops.object.select_all(action='DESELECT');[o.select_set(True) for o in L];bpy.context.view_layer.objects.active=L[0];bpy.ops.object.join();o=bpy.context.object;o.name=n;return o
lo=join(LO,NAME) if len(LO)>1 else LO[0];lo.name=NAME;lo.data.materials.clear();lo.data.materials.append(Mt('vide').out(None));act(lo)
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent()
if NAME=='sol':bpy.ops.uv.unwrap()
else:bpy.ops.uv.smart_project(angle_limit=1.15,island_margin=.006)
bpy.ops.object.mode_set(mode='OBJECT')
if NAME in('baril','poudre','pilier','torche','banniere'):bpy.ops.object.shade_smooth_by_angle(angle=math.radians(50))
r=bake(lo,SIZE,None,HI,EX,16,6);m=bpy.data.materials.new(NAME);m.use_nodes=True;t=m.node_tree;b=t.nodes['Principled BSDF'];im={}
for k,i in r.items():
    if k!='col':i=i.resize((SIZE//(2 if k=='rm' else 1),)*2)
    f=f'{H}/out/decor/{NAME}_{k}.png';i.save(f);im[k]=t.nodes.new('ShaderNodeTexImage');im[k].image=bpy.data.images.load(f)
    if k!='col':im[k].image.colorspace_settings.name='Non-Color'
s=t.nodes.new('ShaderNodeSeparateColor');n=t.nodes.new('ShaderNodeNormalMap');L=t.links.new;L(im['col'].outputs[0],b.inputs['Base Color']);L(im['rm'].outputs[0],s.inputs[0]);L(s.outputs[1],b.inputs['Roughness']);L(s.outputs[2],b.inputs['Metallic']);L(im['nm'].outputs[0],n.inputs[1]);L(n.outputs[0],b.inputs['Normal'])
lo.data.materials.clear();lo.data.materials.append(m);[bpy.data.objects.remove(o) for o in HI];act(lo);out=f'{H}/out/decor/{NAME}.glb'
bpy.ops.export_scene.gltf(filepath=out,use_selection=True,export_format='GLB',export_image_format='WEBP',export_image_quality=82,export_yup=True,export_animations=False)
lo.data.calc_loop_triangles();print('OK',NAME,len(lo.data.loop_triangles),'triangles',os.path.getsize(out)//1024,'Ko')
