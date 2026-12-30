import bpy,gzip,json,numpy as np,math,sys,os
from mathutils import Vector
R=os.path.dirname(os.path.abspath(__file__));D=R+'/src/mpfb2/src/mpfb/data/'
M=R+'/src/makehuman/makehuman/data/'
def load():
    V=[];F=[];G=[];UV=[];FU=[];g=''
    for l in open(M+'3dobjs/base.obj'):
        p=l.split()
        if not p:continue
        if p[0]=='v':V.append([float(x) for x in p[1:4]])
        elif p[0]=='vt':UV.append([float(x) for x in p[1:3]])
        elif p[0]=='g':g=p[1]
        elif p[0]=='f':
            q=[x.split('/') for x in p[1:]];F.append([int(x[0])-1 for x in q]);FU.append([int(x[1])-1 for x in q]);G.append(g)
    return np.array(V),F,G,np.array(UV),FU
V,F,G,UV,FU=load();V0=V.copy()
def tg(n,w):
    for l in gzip.open(D+'targets/'+n+'.target.gz','rt'):
        p=l.split()
        if len(p)==4 and p[0][0]!='#':V[int(p[0])]+=w*np.array([float(x) for x in p[1:]])
def both(n,w):tg(n.replace('*','l'),w);tg(n.replace('*','r'),w)
# homme mûr, trapu, massif
tg('macrodetails/caucasian-male-young',.45);tg('macrodetails/caucasian-male-old',.55)
tg('macrodetails/universal-male-young-maxmuscle-maxweight',.5);tg('macrodetails/universal-male-old-maxmuscle-maxweight',.35);tg('macrodetails/universal-male-old-maxmuscle-averageweight',.15)
for n,w in [('head/head-square',.6),('head/head-fat-incr',.25),('head/head-scale-horiz-incr',.55),('head/head-age-incr',.35),
 ('forehead/forehead-nubian-incr',.35),('eyebrows/eyebrows-trans-forward',.9),('eyebrows/eyebrows-trans-down',.7),('eyebrows/eyebrows-angle-down',.45),
 ('nose/nose-volume-incr',.7),('nose/nose-scale-horiz-incr',.9),('nose/nose-point-width-incr',.9),('nose/nose-scale-depth-incr',.45),('nose/nose-hump-incr',.55),('nose/nose-width1-incr',.6),('nose/nose-width2-incr',.6),('nose/nose-flaring-incr',.5),
 ('chin/chin-width-incr',.6),('chin/chin-bones-incr',.5),('mouth/mouth-angles-down',.35),('mouth/mouth-laugh-lines-in',.6)]:tg(n,w)
for n,w in [('cheek/*-cheek-bones-incr',.7),('cheek/*-cheek-volume-incr',.25),('eyes/*-eye-bag-incr',.6),('eyes/*-eye-scale-incr',.35),('eyes/*-eye-height2-decr',.1),('ears/*-ear-scale-incr',.7),('ears/*-ear-lobe-incr',.6),('ears/*-ear-wing-incr',.3)]:both(n,w)
def bl(a):a=np.asarray(a);return np.stack([a[...,0],-a[...,2],a[...,1]],-1)
def mesh(name,v,f,uv=None,fu=None,smooth=True):
    m=bpy.data.meshes.new(name);m.from_pydata([tuple(x) for x in v],[],f);m.update()
    if uv is not None:
        l=m.uv_layers.new();l.data.foreach_set('uv',np.array([uv[i] for q in fu for i in q]).ravel())
    m.shade_smooth() if smooth else None
    o=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(o);return o
def part(name,keep):
    fi=[i for i in range(len(F)) if keep(G[i],F[i])]
    ids=sorted({v for i in fi for v in F[i]});mp={v:i for i,v in enumerate(ids)}
    return mesh(name,bl(V[ids]),[[mp[v] for v in F[i]] for i in fi],UV,[FU[i] for i in fi]),np.array(ids)
def mhclo(name,folder):
    b=M+folder;sc={};vs=[];on=False
    for l in open(b+'.mhclo'):
        p=l.split()
        if not p or p[0][0]=='#':continue
        if p[0].endswith('_scale'):sc[p[0][0]]=abs(V[int(p[1])]['xyz'.index(p[0][0])]-V[int(p[2])]['xyz'.index(p[0][0])])/float(p[3])
        elif p[0]=='verts':on=True
        elif on and len(p)==9:
            i=[int(x) for x in p[:3]];w=[float(x) for x in p[3:6]];o=[float(x) for x in p[6:]]
            vs.append(sum(V[a]*c for a,c in zip(i,w))+np.array(o)*[sc.get('x',1),sc.get('y',1),sc.get('z',1)])
        elif on and len(p)==1 and p[0].isdigit():vs.append(V[int(p[0])].copy())
    f=[];fu=[];uv=[]
    for l in open(b+'.obj'):
        p=l.split()
        if not p:continue
        if p[0]=='vt':uv.append([float(x) for x in p[1:3]])
        if p[0]=='f':q=[x.split('/') for x in p[1:]];f.append([int(x[0])-1 for x in q]);fu.append([int(x[1])-1 for x in q])
    return mesh(name,bl(np.array(vs)),f,uv,fu)
