import subprocess,sys,numpy as np
# boucle.py source sortie début fin fondu(s) : boucle propre, volume égalisé à -16 LUFS, marge circulaire de 0,25 s
def go(src,out,a,b,f,lufs=-16,br='112k'):
    R=44100;x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',src,'-ac','2','-ar',str(R),'-f','f32le','-'],capture_output=True).stdout,'f4').reshape(-1,2).copy()
    # retire le silence des bouts
    e=np.abs(x).max(1)>.004;i=np.flatnonzero(e);x=x[i[0]:i[-1]+1];x=x[int(a*R):int(b*R) if b else None]
    n=int(f*R)
    if n:
        u=np.linspace(0,1,n)[:,None];y=x[:-n].copy();y[:n]=x[:n]*np.sqrt(u)+x[-n:]*np.sqrt(1-u)
    else:y=x
    m=int(.25*R);z=np.concatenate([y[-m:],y,y[:m]]);w=z.astype('f4').tobytes();I=['ffmpeg','-v','info','-hide_banner','-f','f32le','-ar',str(R),'-ac','2','-i','-']
    L=float(subprocess.run(I+['-af','ebur128','-f','null','-'],input=w,capture_output=True).stderr.decode().split('I:')[-1].split('LUFS')[0])
    subprocess.run(I+['-af',f'volume={lufs-L}dB,alimiter=limit=0.89:level=0','-b:a',br,'-map_metadata','-1','-y',out],input=w,capture_output=True)
    return round(len(y)/R,3)
if __name__=='__main__':
    P=[l.split('|') for l in open(sys.argv[1]).read().strip().split('\n')]
    from concurrent.futures import ThreadPoolExecutor
    with ThreadPoolExecutor(4) as p:
        for o,d in p.map(lambda l:(l[0],go('dl/'+l[1],l[0],float(l[2]),float(l[3]),float(l[4]))),P):print(o,d)
