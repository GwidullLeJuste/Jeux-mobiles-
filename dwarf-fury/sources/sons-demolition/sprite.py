import re,json
src=open('mix.py').read().split("rng=random")[0];exec(src)
M={};o=[];t=0;gap=np.zeros(int(.12*R))
for f in sorted(glob.glob('out/*.mp3')):
    n=re.sub(r'(_\d+)?\.mp3$','',os.path.basename(f));a=rd(f)
    k=np.nonzero(np.abs(a)>.004)[0]
    if n not in('fire','wind'):a=a[k[0]:k[-1]+1]
    a=a/np.abs(a).max()*.85;M.setdefault(n,[]).append([round(t/R,4),round(len(a)/R,4)]);o+= [a,gap];t+=len(a)+len(gap)
D='../wt/dwarf-fury-demolition/assets/snd/'
for f in glob.glob(D+'*.mp3'):os.remove(f)
wr(D+'sons.mp3',np.concatenate(o),.85,'96k');json.dump(M,open(D+'sons.json','w'),separators=(',',':'));print(t/R,'s',os.path.getsize(D+'sons.mp3'),{k:len(v) for k,v in M.items()})
