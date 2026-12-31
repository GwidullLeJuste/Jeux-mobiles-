# Fabrique les armes de fortune (assets/m/a-*.glb) avec des objets de prison : python3 outils/armes-prison.py <dossier des packs KayKit>
# Pièces de base : KayKit (CC0) : porte, pioche, trousseau, livre. Bois éclaté, tuyaux, chiffons et clous ajoutés ici. Puis relancer paquets.mjs.
import json,struct,sys,numpy as np
from math import sin,cos,pi
K=sys.argv[1]+'/';OUT='assets/m/'
# couleurs de la palette dungeon_texture.png (u,v)
BOIS=(.27,.14);SOMBRE=(.54,.2);FRAIS=(.16,.475);FER=(.03,.1);ACIER=(.14,.1);NOIR=(.4,.2);CHIFFON=(.42,.73);CUIR=(.54,.19);PAPIER=(.06,.86)
def glb(p,nom=None):
    b=open(p,'rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);B=b[28+n:]
    def acc(i):
        a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];t={5126:'f4',5120:'i1',5122:'i2',5123:'u2',5125:'u4',5121:'u1'}[a['componentType']];c={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']];s=v.get('byteStride') or c*np.dtype(t).itemsize;o=v.get('byteOffset',0)+a.get('byteOffset',0)
        r=np.array([np.frombuffer(B,t,c,o+s*k) for k in range(a['count'])]);return r/float(np.iinfo(t).max) if a.get('normalized') else r
    P=[]
    for x in j['nodes']:
        if x.get('mesh') is None or nom and x['name']!=nom:continue
        for q in j['meshes'][x['mesh']]['primitives']:
            A=q['attributes'];P.append((acc(A['POSITION']).astype(float),acc(A['NORMAL']).astype(float),acc(A['TEXCOORD_0']).astype(float),acc(q['indices']).ravel().astype(int)))
    return P[0]
def pose(m,t=(0,0,0),r=(0,0,0),s=1):
    p,n,u,i=m;s=np.ones(3)*s;x,y,z=r
    R=np.array([[cos(z),-sin(z),0],[sin(z),cos(z),0],[0,0,1]])@np.array([[cos(y),0,sin(y)],[0,1,0],[-sin(y),0,cos(y)]])@np.array([[1,0,0],[0,cos(x),-sin(x)],[0,sin(x),cos(x)]])
    n=(n/s)@R.T;return((p*s)@R.T+np.array(t),n/np.linalg.norm(n,axis=1,keepdims=True),u,i)
def tris(T,c):
    p=np.array(T,float).reshape(-1,3);n=np.repeat(np.cross(p[1::3]-p[::3],p[2::3]-p[::3]),3,0);l=np.linalg.norm(n,axis=1);k=np.repeat((l[::3]>1e-9),3);p,n,l=p[k],n[k],l[k]
    return(p,n/l[:,None],np.tile(np.array(c,float),(len(p),1)),np.arange(len(p)))
# anneaux de points (même nombre) reliés, bouts fermés
def tube(A,c,bout=1):
    A=[np.array(a,float) for a in A];T=[];n=len(A[0])
    for a,b in zip(A,A[1:]):
        for k in range(n):
            q=(k+1)%n;T+=[a[k],a[q],b[q],a[k],b[q],b[k]]
    if bout:
        for a,s in((A[0],-1),(A[-1],1)):
            m=a.mean(0)
            for k in range(n):q=(k+1)%n;T+=[m,a[k],a[q]] if s>0 else [m,a[q],a[k]]
    return tris(T,c)
rect=lambda y,x0,x1,z0,z1,j=0:[(x0,y+j,z1),(x1,y-j,z1),(x1,y+j,z0),(x0,y-j,z0)]
def rond(p0,p1,r,c,n=8,r1=None,bout=1):
    p0,p1=np.array(p0,float),np.array(p1,float);d=p1-p0;d/=np.linalg.norm(d);a=np.cross(d,[0,1,0] if abs(d[1])<.9 else [1,0,0]);a/=np.linalg.norm(a);b=np.cross(d,a);A=[2*pi*k/n for k in range(n)]
    return tube([[p+(a*cos(t)+b*sin(t))*q for t in A] for p,q in((p0,r),(p1,r if r1 is None else r1))],c,bout)
def clou(p,d,l=.2,r=.018):p,d=np.array(p,float),np.array(d,float);d/=np.linalg.norm(d);return[rond(p,p+d*l,r,ACIER,6,.004),rond(p-d*.02,p,r*2.1,ACIER,6)]
def fini(nom,M):
    p=np.concatenate([m[0] for m in M]).astype('f4');n=np.concatenate([m[1] for m in M]).astype('f4');u=np.concatenate([m[2] for m in M]).astype('f4');o=0;I=[]
    for m in M:I.append(m[3]+o);o+=len(m[0])
    i=np.concatenate(I).astype('u2');assert o<65536;D=[p.tobytes(),n.tobytes(),u.tobytes(),i.tobytes()+b'\0'*(-len(i)*2%4)];v=[];q=0
    for d,t in zip(D,(34962,34962,34962,34963)):v.append({'buffer':0,'byteOffset':q,'byteLength':len(d),'target':t});q+=len(d)
    j={'asset':{'version':'2.0'},'scene':0,'scenes':[{'nodes':[0]}],'nodes':[{'name':nom,'mesh':0}],'meshes':[{'primitives':[{'attributes':{'POSITION':0,'NORMAL':1,'TEXCOORD_0':2},'indices':3,'material':0}]}],'materials':[{'name':'texture','pbrMetallicRoughness':{'baseColorTexture':{'index':0},'metallicFactor':0,'roughnessFactor':1}}],'textures':[{'source':0,'sampler':0}],'samplers':[{'magFilter':9729,'minFilter':9987}],'images':[{'uri':'dungeon_texture.png'}],'bufferViews':v,'buffers':[{'byteLength':q}],
    'accessors':[{'bufferView':0,'componentType':5126,'count':o,'type':'VEC3','min':p.min(0).tolist(),'max':p.max(0).tolist()},{'bufferView':1,'componentType':5126,'count':o,'type':'VEC3'},{'bufferView':2,'componentType':5126,'count':o,'type':'VEC2'},{'bufferView':3,'componentType':5123,'count':len(i),'type':'SCALAR'}]}
    t=json.dumps(j).encode();t+=b' '*(-len(t)%4);b=b''.join(D);open(OUT+nom+'.glb','wb').write(struct.pack('<4sII',b'glTF',2,28+len(t)+len(b))+struct.pack('<I4s',len(t),b'JSON')+t+struct.pack('<I4s',len(b),b'BIN\0')+b);print(nom,o,p.min(0).round(2),p.max(0).round(2))
link=lambda t,r=(0,0,0),s=.13:(lambda m:pose((m[0],m[1],np.tile(np.array(FER),(len(m[0]),1)),m[3]),t,r,s))(glb('assets/m/maillon.glb'))
def chif(y0,y1,x,z,n=4):
    A=[]
    for k in range(2*n+1):
        w=1.13 if k%2 else 1;A.append(rect(y0+(y1-y0)*k/2/n,-x*w,x*w,-z*w,z*w,.012 if k%4<2 else -.012))
    return[tube(A,CHIFFON)]
# LAMES : deux éclats de planche taillés, poignée en chiffon, clous plantés
E=[tube([rect(-.42,-.085,.085,-.035,.035,.02),rect(.1,-.1,.1,-.04,.04),rect(.85,-.125,.12,-.042,.042,.02)],BOIS),tube([rect(.83,-.125,.02,-.042,.042),rect(1.2,-.115,-.01,-.034,.034,.03),rect(1.5,-.09,-.05,-.012,.012,.02),rect(1.62,-.075,-.07,-.003,.003)],FRAIS),tube([rect(.83,.02,.12,-.042,.036),rect(1.02,.05,.118,-.03,.026,.03),rect(1.2,.1,.108,-.004,.004)],FRAIS)]
fini('a-eclat',E+chif(-.33,.12,.11,.055,5)+clou((-.12,.62,.0),(1,.15,.0),.42)+clou((.12,.45,.01),(-1,.25,0),.42)+clou((0,.98,-.05),(.1,.3,1),.2))
# PORTE : celle du donjon, avec un guichet à barreaux
d=glb(K+'kaykit-dungeon/wall-doorway.glb','wall_doorway_door');z=np.sort(np.abs(d[0][:,2]));S=.49;P=[pose(d,(-.82*S,-1.375*S,0),(0,0,0),(S,S,S*.8))]
zf=float(sys.argv[2]) if len(sys.argv)>2 else .045
for s in(1,-1):
    P+=[pose(tube([rect(-.14,-.2,.2,-.012,.012),rect(.14,-.2,.2,-.012,.012)],NOIR),(0,.3,s*zf))]
    for x in(-.12,0,.12):P.append(rond((x,.14,s*(zf+.025)),(x,.46,s*(zf+.025)),.019,ACIER,6))
    for y in(.14,.46):P.append(pose(tube([rect(-.028,-.24,.24,-.025,.025),rect(.028,-.24,.24,-.025,.025)],FER),(0,y,s*(zf+.012))))
    for x in(-.22,.22):P.append(pose(tube([rect(-.18,-.028,.028,-.025,.025),rect(.18,-.028,.028,-.025,.025)],FER),(x,.3,s*(zf+.012))))
P+=[link((-.5,.42,0),(0,0,pi/2),.09),link((-.53,.3,0),(pi/2,0,pi/2),.09),link((-.5,-.4,0),(0,0,pi/2),.09)]
fini('a-porte',P)
# PIOCHE de bagnard au bout de la chaîne
p=glb(K+'kaykit-dungeon/pickaxe.glb');fini('a-pioche',[pose(p,s=(1,.8,1.15)),link((0,-.5,0),(0,0,pi/2),.17),link((0,-.72,0),(0,pi/2,pi/2),.17)]+[pose(c,(0,0,0)) for c in chif(-.12,.2,.09,.09,3)])
# ARC : une latte de lit pliée, doublée au milieu, une corde
def latte(L,w,t,dz=0,c=BOIS,n=12,pointe=.35):
    A=[]
    for k in range(n+1):
        x=-L+2*L*k/n;a=abs(x)/.98;Z=-.34+.36*a*a+dz;h=w*(1-pointe*(abs(x)/L)**3);A.append([(x,-h,Z+t),(x,-h,Z-t),(x,h,Z-t),(x,h,Z+t)])
    return tube(A,c)
B=[latte(.98,.062,.022),latte(.5,.05,.02,-.042,SOMBRE,8),latte(.28,.045,.018,.04,FRAIS,6)]
def tour(x,l,h,c):
    a=abs(x)/.98;Z=-.34+.36*a*a;return pose(tube([[(x+s*l,-h,Z+h*.95),(x+s*l,-h,Z-h*.95),(x+s*l,h,Z-h*.95),(x+s*l,h,Z+h*.95)] for s in(-1,1)],c))
B+=[tour(x,.035,.078,CHIFFON) for x in(-.1,-.03,.04,.11)]+[tour(x,.03,.07,CHIFFON) for x in(-.44,.44)]+[tour(x,.018,.062,FER) for x in(-.9,.9)]
B+=[rond((-.93,0,.0),(0,0,.035),.011,FRAIS,5),rond((0,0,.035),(.93,0,.0),.011,FRAIS,5)]
fini('a-arc',B)
# FLÈCHE : un bout de bois, un gros clou, un chiffon
fini('a-fleche',[pose(tube([rect(-.6,-.022,.022,-.022,.022),rect(0,-.027,.02,-.02,.025),rect(.45,-.022,.022,-.022,.022)],BOIS),r=(pi/2,0,0)),rond((0,0,.42),(0,0,.5),.05,FER,6),rond((0,0,.45),(0,0,.76),.04,ACIER,6,.003)]+[pose(tube([rect(-.6,0.02,.12,-.008,.008,.02),rect(-.36,.02,.05,-.008,.008)],CHIFFON),r=(pi/2,0,a)) for a in(0,2.1,4.2)])
# FUSIL : deux bouts de tuyau sanglés sur une planche
F=[]
for x in(-.075,.075):
    F+=[rond((x,.1,-.12),(x,.1,1.12),.07,FER,10),rond((x,.1,1.06),(x,.1,1.15),.088,ACIER,10),rond((x,.1,1.151),(x,.1,1.153),.058,NOIR,10),rond((x,.1,-.2),(x,.1,-.1),.085,ACIER,8)]
R=lambda m:pose(m,r=(pi/2,0,0))
F+=[R(tube([[(-.09,y,-a),(.09,y,-a),(.09,y,-b),(-.09,y,-b)] for y,a,b in((-.56,-.3,-.02),(-.3,-.2,.03),(-.05,-.07,.04),(.62,-.06,.03),(.7,-.02,.02))],BOIS))]
F+=[pose(tube([rect(-.26,-.055,.055,-.05,.06),rect(0,-.06,.06,-.06,.07)],SOMBRE),(0,-.02,-.05),(.3,0,0))]
for zz in(.1,.52,.86):F.append(R(tube([rect(zz-.03,-.175,.175,-.19,.075 if zz<.8 else -.01),rect(zz+.03,-.175,.175,-.19,.075 if zz<.8 else -.01)],FER)))
F+=[R(tube([rect(zz-.035,-.165,.165,-.18,.085,.01),rect(zz+.035,-.165,.165,-.18,.085,.01)],CHIFFON)) for zz in(.62,.69)]
F+=clou((0,.2,-.1),(0,1,-.5),.16,.022)+[link((0,-.18,-.42),(0,pi/2,0),.07)]
fini('a-tuyau',F)
# REGISTRE des prisonniers : reliure en cuir, jours comptés en bâtons, bout de chaîne
r=glb('assets/m/spellbook-open.glb');u=[PAPIER if z>.005 and abs(x)<.38 and abs(y)<.27 else CUIR for x,y,z in r[0]]
r=(r[0],r[1],np.array(u,float),r[3])
def toucher(x,y):
    best=None;T=r[0][r[3]].reshape(-1,3,3)
    for a,b,c in T:
        m=np.array([[b[0]-a[0],c[0]-a[0]],[b[1]-a[1],c[1]-a[1]]])
        if abs(np.linalg.det(m))<1e-9:continue
        s,t=np.linalg.solve(m,[x-a[0],y-a[1]])
        if s>=-1e-6 and t>=-1e-6 and s+t<=1.000001:
            z=a[2]+s*(b[2]-a[2])+t*(c[2]-a[2]);best=z if best is None else max(best,z)
    return best
Rg=[r]
def trait(x0,y0,x1,y1):
    a,b=toucher(x0,y0),toucher(x1,y1)
    if a is not None and b is not None:Rg.append(rond((x0,y0,a+.004),(x1,y1,b+.004),.0075,NOIR,4))
for cx in(-.3,-.17,.1,.23):
    for cy in(.13,0,-.13):
        for k in range(4):trait(cx+k*.022,cy-.04,cx+k*.022,cy+.04)
        trait(cx-.015,cy-.03,cx+.08,cy+.03)
fini('a-registre',Rg+[link((-.42,-.2,0),(0,0,.4),.07),link((-.5,-.28,0),(pi/2,0,.8),.07),link((-.55,-.37,0),(0,0,1.2),.07)])
# TROUSSEAU du geôlier
k=glb(K+'kaykit-dungeon/keyring.glb');fini('a-cles',[pose(k,(0,.42,0),(-pi/2,0,0),.85)])

# GAMELLE : l'assiette en fer du cachot, creusée, un anneau pour l'accrocher, deux rivets et une bosse
def acier(m,c=ACIER):return(m[0],m[1],np.tile(np.array(c),(len(m[0]),1)),m[3])
g=glb(K+'kaykit-dungeon/plate.glb');g=pose(acier(g),(0,-.1,0),(0,0,0),(1,1.7,1))
fini('a-gamelle',[g,link((.55,-.0,0),(pi/2,0,0),.1),rond((.4,.11,.07),(.4,.16,.07),.028,FER,6),rond((.4,.11,-.07),(.4,.16,-.07),.028,FER,6),rond((-.12,-.02,.1),(-.12,.03,.1),.1,FER,7,.05)])
