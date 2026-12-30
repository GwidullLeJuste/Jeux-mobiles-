# Cuit les pièces de menus (plaques, cadres, planches, parchemin) à partir de textures photo CC0 Poly Haven.
import numpy as np, os
from PIL import Image
G='/home/claude/jm/dwarf-fury/assets/tex/'
def load(p,c='RGB'): return np.asarray(Image.open(p).convert(c)).astype(float)/255
det={n:load(G+n+'.jpg')[...,2] for n in['stone','wood','cloth','metal']}
src={'stone':load('src/floor.concrete_0_0.png'),'wood':load('src/floor.walnut_0_0.png'),'leather':load('src/fabric.leather_0_0.png')}
wr=load('src/floor.walnut_0_2.png')[...,0]
def tile(a,h,w,s=1.,ox=0,oy=0):
    y=((np.arange(h)*s+oy)%a.shape[0]).astype(int);x=((np.arange(w)*s+ox)%a.shape[1]).astype(int);return a[y][:,x]
def blur(a,s):
    r=int(3*s+1);k=np.exp(-np.arange(-r,r+1)**2/(2*s*s));k/=k.sum()
    p=np.pad(a,((r,r),(r,r)),'edge');p=np.apply_along_axis(lambda v:np.convolve(v,k,'valid'),0,p);return np.apply_along_axis(lambda v:np.convolve(v,k,'valid'),1,p)
def sdf(h,w,r,m=0,cut=False): # distance vers l'intérieur d'un rectangle arrondi (ou à coins coupés), marge m
    y,x=np.mgrid[0:h,0:w]+.5;qx=abs(x-w/2)-(w/2-m-r);qy=abs(y-h/2)-(h/2-m-r)
    if cut:
        bx=abs(x-w/2)-(w/2-m);by=abs(y-h/2)-(h/2-m);return -np.maximum(np.maximum(bx,by),(bx+by+r)/2**.5)
    return -(np.hypot(np.maximum(qx,0),np.maximum(qy,0))+np.minimum(np.maximum(qx,qy),0)-r)
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def lit(H,alb,metal,gloss=24,ks=.5,amb=.42,warm=(1.18,.98,.74),ao=None):
    gy,gx=np.gradient(H);n=np.dstack([-gx,-gy,np.ones_like(H)]);n/=np.linalg.norm(n,axis=2,keepdims=True)
    def L(v): v=np.array(v,float);return v/np.linalg.norm(v)
    k=L((-.35,-.75,.8));f=L((.5,.8,.6));d=np.clip((n@k),0,1)[...,None];d2=np.clip((n@f),0,1)[...,None]
    hv=L(k+np.array([0,0,1]));sp=(np.clip(n@hv,0,1)**gloss)[...,None]
    env=(.5-.5*n[...,1:2])                       # ciel chaud en haut, froid en bas
    c=alb*(amb+d*np.array(warm)*.95+d2*np.array((.12,.17,.3)))
    if metal: c=alb*(.22+.75*env*np.array(warm)+.55*d*np.array(warm))+alb*sp*1.1*np.array(warm)+sp*ks*.35
    else: c=c+sp*ks*.12
    if ao is not None: c=c*ao[...,None]
    return c
def save(n,c,a=None,q=88):
    c=np.clip(c,0,1)
    if a is None: Image.fromarray((c*255).astype('uint8')).save('out/'+n+'.jpg',quality=q);return
    Image.fromarray((np.dstack([c,np.clip(a,0,1)])*255).astype('uint8')).save('out/'+n+'.png',optimize=True)
def metalalb(h,w,rgb,k=.9,o=0,rust=0):
    k*=.55;g=blur(tile(det['metal'],h,w,1,o,o*2),.8);b=blur(tile(det['stone'],h,w,.8,o*3,o),1.4);a=np.array(rgb)*(1+(g-.5)*k+(b-.5)*k*.6)[...,None]
    if rust: t=(sm(.58,.8,b)*rust)[...,None];a=a*(1-t)+np.array((.34,.16,.07))*(1+(g-.5))[...,None]*t
    return a,g,b
def rivet(H,cx,cy,r,h):
    y,x=np.mgrid[0:H.shape[0],0:H.shape[1]]+.5;d=np.hypot(x-cx,y-cy);m=d<r;H[m]=np.maximum(H[m],0)+h*np.sqrt(np.clip(1-(d[m]/r)**2,0,1))*r/6
    return 1-.55*np.exp(-np.clip(d-r,0,99)**2/14)*(d>=r)
# --- fonds répétables
g=tile(det['stone'],512,512);H=(np.asarray(g)-.5)*3.2;s=src['stone'];l=s.mean(2,keepdims=True);save('pierre',lit(H,(l*.75+s*.25)*np.array((.98,1,1.1))*1.12,0,10,.2),q=82)
w=src['wood'];H=(tile(det['wood'],512,512,1)-.5)*1.4+(wr-wr.mean())*5;save('bois',lit(H,w*np.array((.92,.74,.58)),0,14,.4),q=84)
# --- cadre de fer (centre vide)
N=280;d=sdf(N,N,46,2,True);W=34
prof=np.minimum(sm(0,9,d),sm(W,W-9,d))*7;al,g,b=metalalb(N,N,(.40,.40,.43),.95,31,.55);H=prof+(g-.5)*.9+(b-.5)*1.3
ao=np.ones((N,N))
for x in(33,N-33):
    for y in(33,N-33): ao*=rivet(H,x,y,11,6)
c=lit(H,al,1,26,.6,ao=ao);A=sm(0,1.5,d)*sm(W,W-1.5,d)
# coin plein sous le rivet
q=sdf(N,N,46,2,True);yy,xx=np.mgrid[0:N,0:N];cor=np.minimum(xx,N-1-xx)+np.minimum(yy,N-1-yy)
A=np.maximum(A,(cor<96)*sm(0,1.5,q)*sm(96,94,cor));sh=np.exp(-np.clip(d-W,0,99)/9)*.75*(d>=W)*(1-A);Af=A+sh;save('cadre',c*(A/np.maximum(Af,1e-6))[...,None],Af)
# --- plaques de boutons
def plate(n,rgb,w=360,h=120,r=26,o=0,k=.8,rust=0,riv=True,bev=9,sink=True,cut=True,gl=30):
    d=sdf(h,w,r,2,cut);al,g,b=metalalb(h,w,rgb,k,o,rust);H=sm(0,bev,d)*7
    if sink: H-=sm(bev+5,bev+12,d)*2.6
    H=H+(g-.5)*.9+(b-.5)*1.1;ao=.9+.1*sm(2,16,d)
    if riv:
        for x in(24,w-24): ao=ao*rivet(H,x,h/2,7,5)
    save(n,lit(H,al,1,gl,.6,ao=ao),sm(0,1.5,d))
plate('or',(.66,.42,.17),o=11);plate('fer',(.33,.35,.40),o=57,rust=.2);plate('rouge',(.60,.09,.07),o=90,k=.6,gl=40);plate('eteint',(.19,.185,.19),o=140,rust=.35)
plate('laiton',(.56,.38,.18),200,72,16,o=200,riv=False,bev=6);plate('plaque',(.135,.135,.155),300,110,22,o=170,rust=.2,riv=False,bev=8,k=1.1)
# --- planche ferrée pour les lignes
h,w=180,560;d=sdf(h,w,14,2,True);al=tile(src['wood'],h,w,.62,40,72)*np.array((1.0,.8,.62));Hw=(tile(det['wood'],h,w,.62,40,72)-.5)*2.2+sm(0,10,d)*6
c=lit(Hw,al,0,14,.5,ao=.62+.38*sm(2,26,d));im,g,b=metalalb(h,w,(.33,.33,.36),.95,77,.5)
Wb=13;H=np.minimum(sm(0,6,d),sm(Wb,Wb-5,d))*5+(g-.5)*1.6+(b-.5)*1.4;xx=np.arange(w)[None]*np.ones((h,1));ex=np.minimum(xx,w-1-xx);yy2=np.minimum(np.mgrid[0:h,0:w][0],h-1-np.mgrid[0:h,0:w][0]);tri=ex+yy2
M=np.maximum(sm(Wb,Wb-1.5,d),sm(46,44.5,tri));H=np.where(tri<46,np.minimum(sm(0,6,d),sm(46,40,tri))*5+(g-.5)*1.6+(b-.5)*1.4,H);ao=np.ones((h,w))
for x in(17,w-17):
    for y in(17,h-17): ao*=rivet(H,x,y,6,5)
m=lit(H,im,1,26,.6,ao=ao);sha=1-.55*np.exp(-np.clip(np.minimum(d-Wb,(tri-46)*.7),0,99)/7)
save('planche',c*sha[...,None]*(1-M[...,None])+m*M[...,None],sm(0,1.5,d))
# --- niche creusée pour les images
N=200;d=sdf(N,N,24,2,True);al,g,b=metalalb(N,N,(.42,.41,.42),.9,21,.4);W=15;H=np.minimum(sm(0,6,d),sm(W,W-6,d))*5+(g-.5)*1.5
m=lit(H,al,1,26,.6);yy,xx=np.mgrid[0:N,0:N]/N;st=tile(src['stone'],N,N,1,200,200).mean(2)
gl=np.exp(-((xx-.5)**2+(yy-.62)**2)*7);inn=(np.array((.10,.09,.12))+gl[...,None]*np.array((.62,.30,.09))*.75)*(.55+st[...,None]*1.9)*(1-.75*np.exp(-np.clip(d-W,0,99)/12))[...,None]
M=sm(W,W-1.5,d)[...,None];save('niche',inn*(1-M)+m*M,sm(0,1.5,d))
# --- parchemin
h,w=260,560;rng=np.random.default_rng(5);nz=blur(rng.normal(size=(h,w)),5);nz/=nz.std();n2=blur(rng.normal(size=(h,w)),1.6);n2/=n2.std();d=sdf(h,w,18,9)+nz*1.7+n2*.5
b=tile(det['stone'],h,w,1.1);l=tile(det['cloth'],h,w,1);al=np.array((.80,.70,.53))*(1+(b-.5)*.42+(l-.5)*.16)[...,None];bu=np.exp(-np.clip(d,0,99)/13)[...,None];al=al*(1-bu*.62)+np.array((.28,.13,.05))*bu*.62
H=(b-.5)*.7+(l-.5)*.6+blur(rng.normal(size=(h,w)),18)*26+sm(0,3,d)*2;save('parchemin',lit(H,al,0,8,.1,amb=.3),sm(0,1.6,d))
# --- jauge
h,w=60,240;d=sdf(h,w,14,1,True);al,g,b=metalalb(h,w,(.38,.38,.42),.9,8,.3);W=10;H=np.minimum(sm(0,5,d),sm(W,W-5,d))*5+(g-.5)*1.4;m=lit(H,al,1,26,.6);A=sm(0,1.5,d)*sm(W,W-1.5,d);sh=np.exp(-np.clip(d-W,0,99)/7)*.7*(d>=W)*(1-A);Af=A+sh;save('jauge',m*(A/np.maximum(Af,1e-6))[...,None],Af)
# --- métal des lettres
al,g,b=metalalb(256,512,(.80,.56,.26),.9,64);yy=np.mgrid[0:256,0:512][0]/256;H=(g-.5)*1.2+(b-.5)*1.4;save('lettres',lit(H,al,1,20,.5)*1.12)
