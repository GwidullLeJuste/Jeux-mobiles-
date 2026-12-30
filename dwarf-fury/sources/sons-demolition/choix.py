import json,base64
exec(open('sprite.py').read().split("for i,b in enumerate")[0])
r3=lambda n:[rd(f) for f in sorted(glob.glob(f'raw3/{n}_*.wav'))];cu=lambda n:[rd(f) for f in sorted(glob.glob(f'out/{n}*.mp3'))]
nz=lambda a:a/np.abs(a).max()
def tr(a,th=.02):
    k=np.nonzero(np.abs(a)>th*np.abs(a).max())[0];return a[k[0]:]
def mx(*L,n=None):
    n=n or max(int(o*R)+len(a) for a,g,o in L);O=np.zeros(n)
    for a,g,o in L:
        p=int(o*R);a=nz(tr(a))[:n-p];O[p:p+len(a)]+=a*g
    k=min(n//4,int(.12*R));O[-k:]*=np.linspace(1,0,k);return np.tanh(nz(O)*1.25)
kn,bo,rk,wd,wo,bm,gl,bs=[cu(n) for n in('knock','bones','rock','wood','whoosh','boom','golem','blast')]
pu,sl,eg,sw,dp,tp,sm,pl,ld,hu,sh,li,el,me,ha,ic=[r3(n) for n in('punch','slap','egg','sword','deep','trap','slam','plate','land','huge','shot','lion','eleph','metal','ham','ice')]
c=lambda a,s:a[:int(s*R)]
V={ # deux ou trois prises par version : (A actuel, B, C)
'os':[[mx((kn[i],.9,0),(bo[i],.6,.01)) for i in range(3)],[mx((pu[i],1,0),(rs(bo[i],.9),.75,.02),(rs(kn[i],.6),.5,0)) for i in range(3)],[mx((sl[i%2],.8,0),(c(ic[i],.6),.7,.01),(rs(bo[i],1.2),.55,.05)) for i in range(3)]],
'air':[[mx((wo[i],1,0)) for i in range(3)],[mx((rs(sw[i],.8),1,0)) for i in range(3)],[mx((rs(dp[i%2],1.9+.15*i),1,0),(rs(wo[i],.8),.5,.12)) for i in range(3)]],
'bois':[[mx((wd[i],1,0)) for i in range(3)],[mx((rs(ld[i%2],1.1),.8,0),(rs(wd[i],.82),1,0),(rs(wd[i+1],1.15),.5,.09)) for i in range(3)],[mx((rs(tp[i%2],.9),1,0),(wd[i],.5,.03)) for i in range(3)]],
'pierre':[[mx((rk[i],1,0)) for i in range(3)],[mx((rs(ld[i%2],.8),.8,0),(rs(rk[i],.7),1,0),(rs(rk[i+1],.95),.6,.13),(rs(ha[i%2],.6),.35,.2)) for i in range(3)],[mx((rs(pl[i],.5),.9,0),(rk[i],.7,0)) for i in range(3)]],
'poudre':[[mx((bm[i],1,0),n=int(2.6*R)) for i in range(2)],[mx((c(hu[i],3.2),1,0),(bs[i],.5,0)) for i in range(2)],[mx((rs(sh[i],.7),1,0),(rs(c(bm[i],2.4),.7),.7,.03),(rs(wd[i],.8),.4,.15),n=int(2.6*R)) for i in range(2)]],
'golem':[[mx((gl[i],1,0)) for i in range(2)],[mx((rs(c(li[i],2.4),.68),1,0),(rs(rk[i],.5),.35,.1),n=int(2.9*R)) for i in range(2)],[mx((rs(el[i],.42),1,0),(gl[i],.5,.1),n=int(2.9*R)) for i in range(2)]]}
K,To,Ri=cu('kick'),cu('tom'),cu('rim')
def mus(pats,bpm,bars=2):
    d=60/bpm/4;O=np.zeros(int((16*bars*d+1.2)*R))
    for S,g,ps,pat in pats:
        for b in range(bars):
            for i,ch in enumerate(pat):
                if ch=='.':continue
                a=nz(rs(S[(i+b)%len(S)],ps[i%len(ps)]))*g*(1 if i%8==0 else .75);p=int((b*16+i)*d*R);a=a[:len(O)-p];O[p:p+len(a)]+=a
    # écho de salle
    ir=np.random.default_rng(1).normal(size=int(R*1.3));ir=np.convolve(ir,np.ones(9)/9,'same')*np.linspace(1,0,len(ir))**3;N=2**int(np.ceil(np.log2(len(O)+len(ir))));w=np.fft.irfft(np.fft.rfft(O,N)*np.fft.rfft(ir,N),N)[:len(O)];O=nz(O)+nz(w)*.3;O[-R//2:]*=np.linspace(1,0,R//2);return nz(O)
V['tambours']=[[mus([(K,1,[1],'x.....x.x.......'),(To,.5,[1,1.26,1.12],'....o.....o..o..'),(Ri,.14,[1],'..r...r...r...r.')],96)],
[mus([(K,1,[.85],'x.....x...x.....'),(To,.6,[.8,.8,1],'....o..o....o.oo'),([rs(me[0],.55),rs(me[1],.55)],.22,[1],'....m.......m...')],84)],
[mus([(K,1,[1],'x..x..x.x..x..x.'),(To,.55,[1,1.26,1.5],'..o.oo.o..o.oooo'),(Ri,.2,[1],'r.r.r.r.r.r.r.r.')],120)]]
os.makedirs('choix',exist_ok=True);J={}
for k,vs in V.items():
    J[k]=[]
    for i,t in enumerate(vs):
        J[k].append([]) 
        for j,a in enumerate(t):
            f=f'choix/{k}_{"ABC"[i]}{j+1}.mp3';wr(f,a,.85,'64k');J[k][-1].append(base64.b64encode(open(f,'rb').read()).decode())
json.dump(J,open('choix/j.json','w'));print(os.path.getsize('choix/j.json'),{k:[round(len(t[0])/R,2) for t in v] for k,v in V.items()})
