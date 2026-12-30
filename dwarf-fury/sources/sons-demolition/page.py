import json,base64
b=lambda f:base64.b64encode(open('../wt/dwarf-fury-demolition/assets/f/'+f,'rb').read()).decode()
J=open('choix/j.json').read()
H='''<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>Sons de Dwarf Fury</title>
<meta name="claude:search" content="Sons de Dwarf Fury : page d'écoute pour choisir les bruitages du jeu. Pour chaque moment (boule sur un squelette, bois cassé, pierre, explosion, golem, tambours), trois versions à toucher pour les entendre, puis un bouton pour copier ses choix.">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>
@font-face{font-family:GG;src:url(data:font/woff2;base64,%s)}@font-face{font-family:Gr;src:url(data:font/woff2;base64,%s)}
*{box-sizing:border-box;margin:0;-webkit-tap-highlight-color:transparent}body{background:#241510;color:#ffeccb;font:600 19px/1.3 Gr,serif;padding:calc(20px + env(safe-area-inset-top)) 16px calc(150px + env(safe-area-inset-bottom))}
main{max-width:560px;margin:auto}h1{font:44px/1 GG,serif;color:#ffc55e;margin-bottom:8px}h2{font:30px/1 GG,serif;color:#ffd98d;margin:26px 0 10px}
.r{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px}button{font:inherit;color:inherit;border:0}
.r button{min-height:104px;padding:10px 6px;border-radius:14px;background:#4a2f1f;box-shadow:inset 0 0 0 2px #7a4a26,0 4px 0 #160a05;font-size:17px;line-height:1.15;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:5px}
.r b{font:34px/1 GG,serif;color:#ffd98d}.r small{font-size:16px;color:#ffb35c}.r button.on{background:#f08a24;color:#2a1206;box-shadow:0 4px 0 #96480c}.on b,.on small{color:#2a1206}.r button.play b{animation:p .35s ease-in-out infinite alternate}@keyframes p{to{transform:scale(1.18)}}@media(prefers-reduced-motion:reduce){.r button.play b{animation:none}}
button:focus-visible{outline:3px solid #ffd477;outline-offset:3px}
footer{position:fixed;left:0;right:0;bottom:0;background:#160a05;padding:12px 16px calc(14px + env(safe-area-inset-bottom))}footer div{max-width:560px;margin:auto}#t{text-align:center;margin-bottom:9px;user-select:all;-webkit-user-select:all;overflow-wrap:anywhere}#cp{width:100%%;padding:15px;border-radius:14px;background:#ffd56b;color:#2a1206;font-size:21px;box-shadow:0 4px 0 #a5781c}
</style></head><body><main><h1>Choisis les sons</h1><p>Touche une version pour l'écouter. La dernière touchée devient ton choix. Au départ, ce sont ceux que je te propose.</p><div id="l"></div></main>
<footer><div><p id="t"></p><button id="cp">Copier mes choix</button></div></footer><script>
const D=%s;
const M=[['os','La boule tape un squelette',['Os secs','Gros coup sourd','Craquement'],1],['air','La boule vole',['Souffle lourd','Lame rapide','Souffle profond'],2],['bois','Le bois casse',['Caisse','Choc lourd','Claquement sec'],1],['pierre','La pierre casse',['Roche','Bloc qui tombe','Éclats'],1],['poudre','Un tonneau explose',['Explosion','Énorme, longue','Coup de canon'],2],['golem','Le golem crie',['Ours','Lion géant','Monstre'],1],['tambours','La musique du combat',['Tambours','Lents, avec enclume','Rapides'],1]];
let AC,src,cur,c=M.map(m=>m[3]);try{const s=JSON.parse(localStorage.getItem('dfsons')||'null');if(s&&s.length==M.length)c=s}catch(e){}
const buf={},n={},$=i=>document.getElementById(i);
async function play(i,j,el){AC??=new(window.AudioContext||webkitAudioContext)();AC.resume();const k=M[i][0],t=D[k][j],q=n[k+j]=((n[k+j]??-1)+1)%%t.length,id=k+j+q;if(!buf[id]){const s=atob(t[q]),u=new Uint8Array(s.length);for(let x=0;x<s.length;x++)u[x]=s.charCodeAt(x);buf[id]=await AC.decodeAudioData(u.buffer)}
if(src){src.onended=null;try{src.stop()}catch(e){}}cur?.classList.remove('play');src=AC.createBufferSource();src.buffer=buf[id];src.connect(AC.destination);src.start();cur=el;el.classList.add('play');src.onended=()=>el.classList.remove('play')}
const txt=()=>'Sons : '+c.map((v,i)=>i+1+'ABC'[v]).join(' ');
function up(){$('t').textContent=txt();document.querySelectorAll('.r').forEach((r,i)=>[...r.children].forEach((b,j)=>{b.classList.toggle('on',c[i]==j);b.setAttribute('aria-pressed',c[i]==j)}));try{localStorage.setItem('dfsons',JSON.stringify(c))}catch(e){}}
M.forEach((m,i)=>{const h=document.createElement('h2');h.textContent=i+1+'. '+m[1];const r=document.createElement('div');r.className='r';m[2].forEach((n,j)=>{const b=document.createElement('button');b.innerHTML='<b>'+'ABC'[j]+'</b><span>'+n+'</span>'+(j==0?'<small>actuel</small>':m[3]==j?'<small>proposé</small>':'');b.onclick=()=>{c[i]=j;up();play(i,j,b)};r.append(b)});$('l').append(h,r)});up();
$('cp').onclick=async()=>{let ok=1;try{await navigator.clipboard.writeText(txt())}catch(e){ok=0;const s=getSelection();s.selectAllChildren($('t'))}$('cp').textContent=ok?'Copié ! Colle-le dans la discussion':'Recopie la ligne au-dessus';setTimeout(()=>$('cp').textContent='Copier mes choix',3500)};
</script></body></html>'''%(b('grenze-gotisch-latin-900-normal.woff2'),b('grenze-latin-600-normal.woff2'),J)
import os;os.makedirs('/home/claude/sons',exist_ok=True);open('/home/claude/sons/index.html','w').write(H);print(len(H))
