# Musiques originales de Tumble Keep, jouées par la banque MuseScore General (MIT).
# usage : python compose.py <banque.sf3> <dossier de sortie>  ->  mp3 bouclables (0,25 s de marge circulaire de chaque côté)
import sys,random,subprocess,os,numpy as np,tinysoundfont as tsf
from scipy.signal import fftconvolve
from scipy.io import wavfile
SF,OUT=sys.argv[1:3];SR=44100;N={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def m(s):
    i=1;v=N[s[0]]
    if s[1]=='#':v+=1;i=2
    elif s[1]=='b':v-=1;i=2
    return v+12*(int(s[i:])+1)
def ch(s):# accord -> demi-tons depuis la racine, racine en octave 3
    r=s[:2] if len(s)>1 and s[1] in'#b' else s[0];q=s[len(r):]
    return m(r+'3'),{'':(0,4,7),'m':(0,3,7),'5':(0,7,12)}[q]
class P:
    def __init__(s,bpm,bars,seed):s.b=60/bpm;s.L=bars*4*s.b;s.ev=[];s.r=random.Random(seed);s.i={};s.bars=bars
    def ins(s,n,prog,vol,pan,bank=0):s.i[n]=(len(s.i),prog,vol,pan,bank)
    def n(s,i,beat,p,d,v):
        t=max(0,beat*s.b+s.r.uniform(-.006,.006));v=max(.05,min(1,v*s.r.uniform(.92,1.06)));c=s.i[i][0];s.ev+=[(t,1,c,p,v),(t+d*s.b,0,c,p,0)]
    def mel(s,i,bar,notes,v,tr=0,leg=.92):
        b=bar*4
        for x in notes.split():
            p,d=x.split(':');d=float(d)
            if p!='r':s.n(i,b,m(p)+tr,d*leg,v*(1.08 if b%4==0 else 1))
            b+=d
    def render(s,name,lufs):
        y=tsf.Synth(samplerate=SR,gain=-6);f=y.sfload(SF)
        for c,pr,vo,pa,bk in s.i.values():
            y.program_select(c,f,bk,pr,bk==128);y.control_change(c,7,int(vo*127));y.control_change(c,10,int((pa+1)*63.5))
        out=[];cur=0;tot=int((s.L+4)*SR)
        def gen(k):
            if k>0:out.append(np.frombuffer(bytes(y.generate(k)),dtype=np.float32).reshape(-1,2).copy())
        for t,on,c,p,v in sorted(s.ev,key=lambda e:(e[0],e[1])):
            k=int(t*SR);gen(k-cur);cur=max(cur,k)
            y.noteon(c,p,int(v*127)) if on else y.noteoff(c,p)
        gen(tot-cur);a=np.concatenate(out)
        rng=np.random.default_rng(4);n=int(2.1*SR);e=np.exp(-np.arange(n)/SR*3.1)[:,None];ir=rng.standard_normal((n,2))*e;ir[:int(.018*SR)]=0
        k=np.fft.rfft(ir,axis=0);fr=np.fft.rfftfreq(n,1/SR);k*=(1/(1+(fr/3200)**2)*(fr**2/(fr**2+180**2)))[:,None];ir=np.fft.irfft(k,n,axis=0);ir/=np.sqrt((ir**2).sum(0))
        w=np.stack([fftconvolve(a[:,c],ir[:,c]) for c in(0,1)],1);a=np.pad(a,((0,len(w)-len(a)),(0,0)))+.33*w
        L=int(round(s.L*SR));z=np.zeros((L,2))
        for o in range(0,len(a),L):q=a[o:o+L];z[:len(q)]+=q# la fin résonne sur le début : boucle sans couture
        g=int(.25*SR);x=np.concatenate([z[-g:],z,z[:g]]);x/=np.abs(x).max()
        wavfile.write('/tmp/_t.wav',SR,(x*.9).astype(np.float32))
        q=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i','/tmp/_t.wav','-af','ebur128=framelog=quiet','-f','null','-'],capture_output=True,text=True).stderr
        I=float([l for l in q.split('\n') if ' I:' in l][-1].split()[1]);gdb=lufs-I;x=x*.9*10**(gdb/20)
        c=.72;ab=np.abs(x);x=np.where(ab>c,np.sign(x)*(c+(.89-c)*np.tanh((ab-c)/(.89-c))),x)
        wavfile.write('/tmp/_t.wav',SR,x.astype(np.float32));f=f'{OUT}/{name}.mp3'
        subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/_t.wav','-codec:a','libmp3lame','-b:a','112k',f],check=True)
        print(name,'durée',round(s.L,4),'I',I,'crête',round(float(np.abs(x).max()),2),os.path.getsize(f)//1024,'Ko')
R=range
# ---- thème : écran titre, 120 à la noire, 24 mesures ----
A=['D','G','D','A','Bm','G','Em','D'];Bb=['Bm','G','D','A','Bm','C','G','A'];ACC=A+Bb+A
TA='D5:1 A4:.5 D5:.5 F#5:1 E5:.5 D5:.5 G5:1.5 F#5:.5 E5:1 B4:1 D5:.75 D5:.25 F#5:.5 G5:.5 A5:1.5 F#5:.5 E5:2 A4:.5 B4:.5 C#5:.5 E5:.5 D5:1 F#5:.5 B5:.5 A5:1 F#5:1 G5:.75 A5:.25 B5:.5 A5:.5 G5:1 E5:1 F#5:.5 E5:.5 D5:.5 E5:.5 C#5:1 A4:1 D5:3 r:1'
TB='F#5:1.5 E5:.5 D5:1 B4:1 G5:1.5 F#5:.5 D5:2 A5:1 F#5:.5 D5:.5 A4:1 D5:1 E5:3 r:1 B5:1.5 A5:.5 F#5:1 D5:1 C6:1 G5:.5 E5:.5 G5:2 B5:1 A5:.5 G5:.5 D5:1 G5:1 A5:1 B5:.5 C#6:.5 A5:2'
def acc(b):return ch(ACC[b])
def half(b,x):# mesure 7 du thème : Em puis A
    return ch('A') if b%16==6 and x>=2 else acc(b)
def titre():
    p=P(120,24,1)
    for a in[('tp',56,.80,.12),('br',61,.62,-.12),('co',60,.80,-.4),('tb',57,.46,.4),('tu',58,.80,.1),('st',48,.95,-.25),('pz',45,1,.35),('pi',72,.5,.3),('ob',68,.6,.2),('ti',47,.95,0),('ta',116,.75,0),('gl',9,.4,.5)]:p.ins(*a)
    p.ins('dr',48,.85,0,128)
    p.mel('tp',0,TA,.82);p.mel('br',0,TA,.6);p.mel('co',8,TB,.86,-12);p.mel('ob',8,TB,.62);p.mel('tp',12,' '.join(TB.split()[14:]),.68)
    p.mel('tp',16,TA,.9);p.mel('br',16,TA,.75);p.mel('pi',16,TA,.6,12);p.mel('co',16,TA,.75,-12)
    for b in R(24):
        s=b//8;q=s!=1
        for h in(0,2):
            r,t=half(b,h);r2=r-12 if r-12>=36 else r
            for x in t:p.n('co' if q else 'st',b*4+h,r+x+(0 if r<57 else -12)+(0 if q else 12),1.9,.42 if q else .5)
            p.n('tu',b*4+h,r2,.8,.8 if q else .5);p.n('tb',b*4+h,r2+12,.45,.72 if q else .4);p.n('ti',b*4+h,r2 if r2>=38 else r2+12,.8,.75 if q and h==0 else .4)
            if q:p.n('tb',b*4+h+1.5,r2+t[2]+(0 if r2<48 else -12)+(12 if r2<44 else 0),.4,.6)
            for e in R(4):# cordes en croches, sautillantes
                if q:
                    if e%2 or s==2:[p.n('st',b*4+h+e*.5,r+12+x,.28,.6 if e%2 else .48) for x in t]
                else:p.n('pz',b*4+h+e*.5,r+12+(t[0],t[1],t[2],t[1]+12)[e],.4,.62)
            if s==2:[p.n('gl',b*4+h+e*.5,r+36+t[(e*2)%3],.4,.4) for e in R(4)]
        if q:
            for x,v in zip((0,.75,1,1.5,2,2.5,2.75,3,3.5),(.8,.32,.55,.4,.75,.3,.35,.6,.42)):p.n('dr',b*4+x,38,.2,v)
            p.n('dr',b*4,36,.5,.9);p.n('dr',b*4+2,36,.5,.7);p.n('dr',b*4+2.5,36,.4,.45)
            for x in(0,1.5,2,3):p.n('ta',b*4+x,45 if x in(0,2) else 50,.5,.6)
        else:
            p.n('dr',b*4,36,.5,.5)
            for x in(1,2.5,3):p.n('dr',b*4+x,54,.2,.35)
        if b%8==7:# relance
            for i in R(8):p.n('dr',b*4+2+i*.25,38,.2,.35+.07*i)
            for i in R(4):p.n('ti',b*4+3+i*.25,45,.3,.5+.1*i)
    for b in(0,8,16):p.n('dr',b*4,49,3,.85 if b!=8 else .5)
    p.n('dr',20*4,57,3,.6);p.render('titre',-19)
# ---- menus : le même thème et la même durée, en douceur (se fond dans l'écran titre) ----
def menu():
    p=P(120,24,2)
    for a in[('fl',73,.8,.15),('gu',24,1,-.3),('ha',46,.8,.4),('pz',45,1,0),('vc',42,.6,-.15),('st',48,.36,.2),('cl',71,.6,-.2)]:p.ins(*a)
    p.ins('dr',0,.4,.1,128)
    p.mel('fl',0,TA,.62);p.mel('cl',8,TB,.6,-12);p.mel('fl',12,' '.join(TB.split()[14:]),.45);p.mel('fl',16,TA,.62);p.mel('cl',16,TA,.42,-12)
    for b in R(24):
        for h in(0,2):
            r,t=half(b,h);r1=r if r<57 else r-12;pat=(0,t[2],12,t[2]) if b%2 else (0,t[2],12+t[1],12)
            for e,x in enumerate(pat):p.n('gu',b*4+h+e*.5,r1+x,.9,.62 if e==0 else .45)
            p.n('pz',b*4+h,r1-12 if r1>=48 else r1,.8,.7);p.n('vc',b*4+h,r1,1.95,.35)
            if b>=8:[p.n('st',b*4+h,r1+12+x,1.95,.34) for x in t]
        if b%2==0:
            r,t=acc(b)
            for i in R(6):p.n('ha',b*4+i*.25,r+12*(1+i//3)+t[i%3],1.5,.4)
        for x in(1,3):p.n('dr',b*4+x,54,.2,.35)
    p.render('menu',-21)
# ---- pendant les parties : 100 à la noire, 16 mesures, un fond et une couche de combat superposable ----
CB=['Dm','Dm','Bb','C','Dm','Gm','Bb','A']*2
MM='D4:2 A4:1 G4:.5 F4:.5 E4:1.5 D4:.5 A3:2 D4:1 F4:1 Bb4:1.5 A4:.5 G4:3 r:1 A4:2 D5:1 C5:.5 A4:.5 Bb4:1.5 A4:.5 G4:2 F4:1 G4:1 D4:2 E4:3 r:1'
def fond():
    p=P(100,16,3)
    for a in[('vc',42,.85,-.25),('cb',43,.8,.15),('gu',24,.7,.35),('st',48,.5,.1),('ob',68,.62,.2),('co',60,.55,-.35),('ta',116,.5,0),('ha',46,.5,.5)]:p.ins(*a)
    for b in R(16):
        r,t=ch(CB[b]);r1=r if r<57 else r-12
        for e,x in enumerate((0,0,t[2],0,12,0,t[2],t[1])):p.n('vc',b*4+e*.5,r1+x,.3,.62 if e%4==0 else .42)
        p.n('cb',b*4,r1-12 if r1>=40 else r1,1.6,.6);p.n('cb',b*4+2.5,r1-12 if r1>=40 else r1,1.2,.45)
        for x in t:p.n('st',b*4,r1+12+x,3.9,.36)
        for e,x in((1,12),(1.5,12+t[1]),(3,12+t[2]),(3.5,12+t[1])):p.n('gu',b*4+e,r1+x,.8,.42)
        p.n('ta',b*4,41,.8,.5);p.n('ta',b*4+2.5,41,.6,.32)
        if b%4==3:[p.n('ha',b*4+2+i*.25,r1+24+t[i%3]+12*(i//3),1,.36) for i in R(6)]
    p.mel('ob',8,MM,.55);p.mel('co',8,MM,.4,-12);p.render('fond',-22)
def combat():
    p=P(100,16,4)
    for a in[('co',60,.85,-.3),('tb',57,.5,.35),('br',61,.5,.1),('st',48,1,-.1),('ti',47,.85,0),('ta',116,.95,0)]:p.ins(*a)
    p.ins('dr',48,.75,0,128)
    p.mel('co',0,MM,.78);p.mel('co',8,MM,.8);p.mel('br',8,MM,.62,12)
    for b in R(16):
        r,t=ch(CB[b]);r1=r if r<57 else r-12
        for x in(0,1.5,3):[p.n('tb',b*4+x,r1+y,.35,.72 if x==0 else .55) for y in(0,t[2])]
        for e in R(16):p.n('st',b*4+e*.25,r1+12+(0,12,t[2],12)[e%4],.18,.6 if e%4==0 else .4)
        for x,k,v in((0,41,.95),(.75,45,.55),(1.5,45,.7),(2,41,.85),(2.75,48,.5),(3,45,.7),(3.5,48,.6)):p.n('ta',b*4+x,k,.6,v)
        for x,v in((1,.6),(1.75,.3),(3,.65),(3.25,.3),(3.5,.4)):p.n('dr',b*4+x,38,.2,v)
        p.n('dr',b*4,36,.6,.8);p.n('ti',b*4,r1 if r1>=38 else r1+12,1,.7)
        if b%8==7:[p.n('dr',b*4+2+i*.25,38,.2,.35+.07*i) for i in R(8)]
    for b in(0,8):p.n('dr',b*4,49,3,.6)
    p.render('combat',-20)
# ---- boss : 144 à la noire, 20 mesures, chœur et cloches ----
def boss():
    p=P(144,20,5);C=['Dm','Dm','Eb','Dm','Bb','Gm','A','A','Dm','Dm','Eb','Dm','Bb','C','Dm','Dm','Gm','Eb','A','A']
    for a in[('ch',52,.95,0),('co',60,.85,-.35),('tb',57,.55,.35),('tu',58,.85,.1),('st',48,1,-.15),('cl',14,.6,.3),('ti',47,.95,0),('ta',116,1,0),('br',61,.6,.15)]:p.ins(*a)
    p.ins('dr',48,.8,0,128)
    M='D5:3 Eb5:1 D5:2 A4:2 Bb4:3 A4:1 F4:4 D5:2 F5:2 G5:3 D5:1 E5:4 C#5:4 A5:3 Bb5:1 A5:2 F5:2 G5:3 F5:1 D5:4 F5:2 D5:2 E5:2 G5:2 A5:4 F5:4 G5:3 Bb5:1 G5:2 Eb5:2 E5:4 C#5:2 E5:2'
    p.mel('co',0,M,.8,-12);p.mel('ch',0,M,.75);p.mel('br',8,M.split('C#5:4 ',1)[1],.7)
    for b in R(20):
        r,t=ch(C[b]);r1=r if r<57 else r-12
        for x in t:p.n('ch',b*4,r1+12+x,3.9,.5)
        for e in R(16):p.n('st',b*4+e*.25,r1+12+(0,1 if b%4==1 else 0,t[2],12)[e%4],.17,.72 if e%4==0 else .46)
        for x in(0,.75,1.5,2.5,3):[p.n('tb',b*4+x,r1+y,.3,.8 if x==0 else .62) for y in(0,t[2])]
        for x in(0,2.5):p.n('tu',b*4+x,r1-12 if r1>=40 else r1,.7,.8)
        for x,k,v in((0,41,1),(.5,45,.5),(.75,45,.6),(1.5,41,.85),(2,48,.6),(2.5,41,.85),(3,45,.7),(3.25,45,.6),(3.5,48,.75)):p.n('ta',b*4+x,k,.5,v)
        for x,v in((1,.75),(2.25,.3),(3,.75),(3.75,.4)):p.n('dr',b*4+x,38,.2,v)
        p.n('dr',b*4,36,.6,.9);p.n('ti',b*4,r1 if r1>=38 else r1+12,.8,.8)
        if b%4==0:p.n('dr',b*4,49,3,.65);p.n('cl',b*4,r1+24 if r1<48 else r1+12,4,.75)
        if b%8==7 or b==19:[p.n('ti',b*4+2+i*.25,45,.3,.45+.07*i) for i in R(8)]
    p.render('boss',-19)
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True)
    for f in(titre,menu,fond,combat,boss):f()
