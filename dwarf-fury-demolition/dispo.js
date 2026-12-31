// Place des joysticks et des boutons, au choix du joueur. S.dp (couché) et S.dv (debout) : centre de chaque commande en fraction de l'écran.
const DT={
fr:{r:'Commandes',b:'Placer les joysticks',h:'Fais glisser chaque commande où tu veux',t:'Taille',ts:['Petite','Normale','Grande'],m:'Joysticks',ms:['Sous le pouce','Fixes'],z:'Remettre',o:'OK',n:['Bouger','Frapper','Esquive','Pouvoir','Sauter']},
en:{r:'Controls',b:'Move the joysticks',h:'Drag each control where you want it',t:'Size',ts:['Small','Normal','Large'],m:'Joysticks',ms:['Under thumb','Fixed'],z:'Reset',o:'OK',n:['Move','Attack','Dodge','Power','Jump']},
es:{r:'Controles',b:'Colocar los joysticks',h:'Arrastra cada control donde quieras',t:'Tamaño',ts:['Pequeño','Normal','Grande'],m:'Joysticks',ms:['Bajo el pulgar','Fijos'],z:'Restablecer',o:'OK',n:['Mover','Atacar','Esquivar','Poder','Saltar']},
de:{r:'Steuerung',b:'Joysticks verschieben',h:'Zieh jedes Element dorthin, wo du es willst',t:'Größe',ts:['Klein','Normal','Groß'],m:'Joysticks',ms:['Unterm Daumen','Fest'],z:'Zurücksetzen',o:'OK',n:['Laufen','Angriff','Rolle','Kraft','Springen']},
it:{r:'Comandi',b:'Sposta i joystick',h:'Trascina ogni comando dove vuoi',t:'Dimensione',ts:['Piccola','Normale','Grande'],m:'Joystick',ms:['Sotto il pollice','Fissi'],z:'Ripristina',o:'OK',n:['Muovi','Attacca','Schiva','Potere','Salta']},
pt:{r:'Controlos',b:'Mover os joysticks',h:'Arrasta cada controlo para onde quiseres',t:'Tamanho',ts:['Pequeno','Normal','Grande'],m:'Joysticks',ms:['Sob o polegar','Fixos'],z:'Repor',o:'OK',n:['Mover','Atacar','Esquivar','Poder','Saltar']}};
const ID=['s0','s1','ds','pw','jp'],SC=[.84,1,1.2];
export function dispo({S,save,lc,ptr,dim,rest}){const $=i=>document.getElementById(i),X=DT[lc]||DT.en;let back=null,drag=null;S.dt??=1;const Q=()=>{const[w,h]=dim();return h>w?'dv':'dp'};// une disposition par sens du téléphone
 const G=ID.map((d,i)=>{const e=document.createElement('div');e.className='gh g'+i;e.innerHTML='<b></b>';e.firstChild.textContent=X.n[i];$('dsp').append(e);
  e.addEventListener('pointerdown',v=>{v.preventDefault();const[x,y]=ptr(v),c=centre(d);drag={i,id:v.pointerId,dx:c[0]-x,dy:c[1]-y};e.classList.add('sel')});return e});
 // la commande reste entière à l'écran et ne couvre jamais le bouton pause
 function borne(d,x,y){const[W,H]=dim(),r=$(d).offsetWidth/2*SC[S.dt]+6;x=Math.max(r,Math.min(W-r,x));y=Math.max(r,Math.min(H-r,y));if(!/^s/.test(d)&&x-r<74&&y-r<136)y=136+r;return[x,y]}
 const centre=d=>{const e=$(d),[W,H]=dim(),p=S[Q()]?.[d];return p?borne(d,p[0]*W,p[1]*H):[e.offsetLeft+e.offsetWidth/2,e.offsetTop+e.offsetHeight/2]};
 // joystick au repos : rend son centre
 function pose(d){const e=$(d),st=/^s/.test(d);e.style.left=e.style.top=e.style.right=e.style.bottom='';e.style.scale=SC[S.dt];if(S[Q()]?.[d]){const[x,y]=centre(d);e.style.left=x-(st?0:e.offsetWidth/2)+'px';e.style.top=y-e.offsetHeight/2+'px';e.style.right=e.style.bottom='auto'}const c=centre(d);e.classList.toggle('er',c[0]>dim()[0]-90);e.classList.toggle('el',c[0]<90);return c}
 const boutons=()=>{pose('ds');pose('pw');pose('jp')};
 function ghosts(){G.forEach((g,i)=>{const c=centre(ID[i]);g.style.left=c[0]+'px';g.style.top=c[1]+'px';g.style.scale=SC[S.dt]})}
 addEventListener('pointermove',v=>{if(!drag||v.pointerId!=drag.id)return;const[W,H]=dim(),[x,y]=ptr(v),d=ID[drag.i],c=borne(d,x+drag.dx,y+drag.dy);(S[Q()]??={})[d]=[c[0]/W,c[1]/H];ghosts()});
 const fin=v=>{if(drag&&v.pointerId==drag.id){G[drag.i].classList.remove('sel');drag=null;save();tout()}};addEventListener('pointerup',fin);addEventListener('pointercancel',fin);
 const tout=()=>{rest();boutons();ghosts()};
 function ui(){$('dh').textContent=X.h;$('dl').textContent=X.t;$('dm').textContent=X.m;$('dz').textContent=X.z;$('do').textContent=X.o;const seg=(id,l,v,f)=>{const e=$(id);e.textContent='';l.forEach((n,i)=>{const b=document.createElement('button');b.textContent=n;b.className=i==v?'sel':'';b.setAttribute('aria-pressed',i==v);b.onclick=()=>{f(i);save();ui()};e.append(b)})};
  seg('d1',X.ts,S.dt,i=>{S.dt=i});seg('d2',X.ms,S.jf?1:0,i=>{S.jf=i});tout()}
 $('dz').onclick=()=>{delete S[Q()];S.dt=1;S.jf=0;save();ui()};$('do').onclick=()=>{$('dsp').classList.remove('on');document.documentElement.classList.remove('dspo');back?.()};
 return{noms:X.n,pose,boutons,get k(){return SC[S.dt]},open(f){back=f;document.documentElement.classList.add('dspo');$('dsp').classList.add('on');ui()},nom:X.r,btn:X.b,vu:()=>{if($('dsp').classList.contains('on'))ghosts()}}}
