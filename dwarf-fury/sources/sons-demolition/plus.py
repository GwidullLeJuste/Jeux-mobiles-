exec(open('sprite.py').read().split("for i,b in enumerate")[0])
R_=lambda p:[rd(f) for f in sorted(glob.glob(p))];nz=lambda a:a/np.abs(a).max()
for i,a in enumerate(R_('/tmp/m?.wav')):wr(f'out/anvil_{i+1}.mp3',rs(a,.55))
rk=R_('out/rock_*.mp3');dr=R_('out/drop_*.mp3')
# pilier : la pierre gronde en montant puis se cale
for i in range(2):
    a=nz(rs(rk[i],.75))[::-1].copy()[-int(.7*R):];a*=np.linspace(.1,1,len(a))**1.5;b=nz(rs(rk[i+1],.8));o=np.zeros(len(a)+len(b));o[:len(a)]+=a*.8;o[len(a)-300:len(a)-300+len(b)]+=b;wr(f'out/rise_{i+1}.mp3',o[:int(1.9*R)])
def cut(a,s):
    k=np.nonzero(np.abs(a)>.05*np.abs(a).max())[0][0];a=a[k:k+int(s*R)].copy();n=len(a)//3;a[-n:]*=np.linspace(1,0,n);return a
for f,n,s in(('zap','zap',1.6),('mag','cast',1.2),('spark','magic',.8),('ice','ice',.9)):
    for i,a in enumerate(R_(f'raw4/{f}_*.wav')):wr(f'out/{n}_{i+1}.mp3',cut(a,s))
