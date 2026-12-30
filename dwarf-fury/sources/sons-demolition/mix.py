import subprocess,numpy as np,glob,os,random
R=44100
def rd(f):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(R),'-f','f32le','-'],capture_output=True).stdout,np.float32).copy()
def rs(a,p):return np.interp(np.arange(0,len(a)-1,p),np.arange(len(a)),a)
def wr(f,a,lufs_peak=.85,br='80k'):
    a=a/np.abs(a).max()*lufs_peak;a[-400:]*=np.linspace(1,0,400);subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(R),'-ac','1','-i','-','-b:a',br,f],input=a.astype(np.float32).tobytes(),check=True)
rng=random.Random(4);g=lambda n:[rd(f) for f in sorted(glob.glob(f'raw/{n}*.wav'))]
W=[x/np.abs(x).max() for n in('wb','tock','tick') for x in g(n)];E=[x/np.abs(x).max() for n in('egg','ice') for x in g(n)];os.makedirs('out',exist_ok=True)
# os qui se disloquent : craquement sec puis petits chocs de bois sec qui s'espacent
for i in range(5):
    o=np.zeros(int(R*.95));e=rs(E[i%len(E)],rng.uniform(.8,1.1))[:int(.3*R)];o[:len(e)]+=e*.8;t=0
    for k in range(rng.randint(9,13)):
        w=rs(rng.choice(W),rng.uniform(.75,1.7));p=int(t*R);w=w[:len(o)-p];o[p:p+len(w)]+=w*rng.uniform(.35,1)*(1-k*.055);t+=rng.uniform(.015,.05)*(1+k*.16)
    wr(f'out/bones_{i+1}.mp3',o)
# golem : grognement d'ours ralenti
for i,b in enumerate(g('bear')[:3]):
    b=rs(b,.62)[:int(2.6*R)];b=np.tanh(b/np.abs(b).max()*2.2);b[-int(.5*R):]*=np.linspace(1,0,int(.5*R));wr(f'out/golem_{i+1}.mp3',b)
# écroulement : grondement grave et pierres qui roulent
th=rs(g('thunder')[0],.8)[:int(2.6*R)];rk=g('rock')
for i in range(2):
    o=th/np.abs(th).max()*.7
    for k in range(6):
        r=rs(rk[k%len(rk)],rng.uniform(.6,.95));p=int(rng.uniform(0,1.2)*R);r=r[:len(o)-p];o[p:p+len(r)]+=r/np.abs(r).max()*.5*(1-p/R*.5)
    o[-int(R*.8):]*=np.linspace(1,0,int(R*.8));wr(f'out/fall_{i+1}.mp3',o)
for n in('fire','wind'):
    a=rd(f'out/{n}.flac');wr(f'out/{n}.mp3',a,.7,'64k')
for f in glob.glob('out/*.mp3'):# mono, léger, longueur utile
    a=rd(f);n=os.path.basename(f)
    if n[:4] in('tom_','kick'):a=a[:int(R*1.3)];a[-R//2:]*=np.linspace(1,0,R//2)
    if n[:5] in('bones','golem','fall_') or n in('fire.mp3','wind.mp3'):continue
    wr(f,a)
