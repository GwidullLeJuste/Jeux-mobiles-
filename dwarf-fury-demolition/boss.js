// Les mondes : quels monstres y vivent, leur teinte, le boss qui garde la sortie, et le boss final.
// Tout est tiré au sort à partir d'une graine : ordre des mondes, nombre de salles de chacun (4 à 6, la dernière est celle du boss).
// Après les six mondes vient la forteresse elle-même, puis une nouvelle évasion, tirée à nouveau. En duo, l'hôte envoie sa graine.
let G=1,G0=1,PL=[],ev0=0,donjon=0;export const graine=(s,d=0)=>{G=G0=s>>>0||1;donjon=d;PL=[];ev0=0},tirage=()=>[G0,donjon];
const hz=()=>{G=(G+0x6D2B79F5)>>>0;let t=Math.imul(G^G>>>15,1|G);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
function salle(n){n=Math.max(1,n);while(PL.length<n){const o=[0,1,2,3,4,5];for(let i=6;--i;){const k=hz()*(i+1)|0;[o[i],o[k]]=[o[k],o[i]]}if(donjon&&!ev0){o.splice(o.indexOf(0),1);o.unshift(0)}for(const m of o){const l=4+(hz()*3|0);for(let i=0;i<l;i++)PL.push({m,i,b:i==l-1?m+1:0,e:ev0})}PL.push({m:0,i:0,b:7,e:ev0});ev0++}return PL[n-1]}
export const finale=n=>salle(n).b==7,garde=n=>salle(n).b>0,monde=n=>salle(n).m,evasion=n=>salle(n).e,numero=n=>salle(n).b,rang=n=>salle(n).i;
// 0 squelette, 2 costaud, 4 mage, 5 maçon, 6 gobelin, 7 orc, 8 sorcier, 9 ogre, 10 élémentaire, 11 zombie, 12 yéti, 13 araignée. Une liste par salle du monde
export const VIE=[
 [[0],[6,6,0],[0,0,2,6],[0,2,5,6]],
 [[13,13,6],[13,13,6,6],[7,6,13],[9,13,13,6,7]],
 [[11,11,0],[11,0,8],[11,4,0],[11,11,8,4,2]],
 [[10,0,0],[10,6,6,0],[10,2,0,6],[10,10,2,0,4]],
 [[13,13,0],[12,13,0],[13,2,0,4],[12,13,0,2,8]],
 [[6,6,7],[6,5,2,7],[9,6,6,2],[7,9,8,6,5]]];
export const BASE=[0,13,11,0,13,6.5],RENFORT=[[0,0,6],[13,13,6],[11,11,0],[0,0,6],[13,13,0],[6,6,2]];
// teinte des monstres selon le monde
const B_=[.62,1.05,1.7],F_=[1.9,.72,.42],O_=[1.9,1.4,.55];
export const TEINTE=[{},{0:[.95,1.25,.8],1:[.95,1.25,.8]},{0:[.85,1.25,1.05],1:[.85,1.25,1.05],2:[.9,1.1,1.5]},{0:F_,1:F_,2:F_,6:[1.9,.6,.45],4:[1.9,.7,.5]},{0:B_,1:B_,2:B_,4:B_,8:[.6,1.1,1.7],13:[1.6,2.3,3.2]},{0:O_,1:O_,2:O_,5:O_,6:[1.6,1.3,.6],7:[1.35,1.15,.6],9:[1.5,1.25,.65]}];
// Chaque boss a ses coups à lui (OR dit à qui ils sont) ; la forteresse les vole tous.
// k : modèle, s : taille, r : rayon, hp : vie, v : vitesse, t : teinte, a : coups, p : coups sous la moitié de vie, q : derniers coups, m : renforts
export const BOSS=[0,
 {k:9,s:1.45,r:1.15,hp:750,v:1.9,c:'#ffb25e',a:['cage','harpon','saut'],p:['cage','harpon','charge','saut2'],m:0,n:3},
 {k:13,s:4.1,r:1.35,hp:850,v:2.7,t:[1.1,1.05,.85],c:'#e8f0ff',a:['toile','plafond','oeufs'],p:['plafond','toile','oeufs','plafond','bond'],m:13,n:4},
 {k:8,s:1.75,r:.95,hp:780,v:1.9,t:[.75,.5,1.4],c:'#5dff8a',a:['moisson','volee','anneaux'],p:['volee','fuite','moisson','anneaux','volee'],m:11,n:3,loin:1},
 {k:10,s:2.1,r:1.1,hp:950,v:2.1,c:'#ff6a1f',a:['maree','pluie','etoile'],p:['maree','pluie2','etoile','maree'],m:10,n:1,loin:1,tr:1,z:.7},
 {k:12,s:1.55,r:1.25,hp:1050,v:2.2,c:'#7fd8ff',st:1.8,a:['blizzard','cercles','charge'],p:['blizzard','charge','cercles','charge'],m:13,n:3},
 {k:7,s:1.75,r:1.2,hp:1150,v:2,t:[1.9,1.45,.5],c:'#ffd45e',a:['tourbillon','fente','cri'],p:['tourbillon','cri','fente','tourbillon','saut2'],m:6,n:4},
 {k:3,s:1.7,r:1.55,hp:2300,v:1.5,t:[1.5,.75,.55],c:'#ff4a1a',a:['cage','toile','harpon','volee','fente'],p:['plafond','moisson','maree','cercles','harpon'],q:['blizzard','tourbillon','maree','plafond','cage','volee','pluie2'],m:0,n:3}];
const OR={cage:1,harpon:1,toile:2,plafond:2,moisson:3,volee:3,maree:4,pluie2:4,blizzard:5,cercles:5,tourbillon:6,fente:6};
const melange=l=>{l=l.slice();for(let i=l.length;--i>0;){const k=Math.random()*(i+1)|0;[l[i],l[k]]=[l[k],l[i]]}return l};
const GE={3:'Melee_2H_Slam',7:'Melee_2H_Slam',8:'Ranged_Magic_Raise',9:'Cri',10:'Melee_1H_Attack_Chop',12:'Cri',13:'Melee_1H_Attack_Chop'};
export function gardiens(c){const{R,zoneAt,anim,snd,px,ring,burst,clamp,hurt}=c,TAU=6.283,ici=(x,z)=>[clamp(x,-9,9),clamp(z,-11.8,7)];let D=18;
 const vise=(k=.35)=>{const p=c.hero();return ici(p.x+p.vx*k,p.z+p.vz*k)};
 // chaque attaque dessine sa zone au sol avant de tomber, et rend le temps pendant lequel le boss reste ouvert
 const AT={
  saut(e,I,x,z,a,suite,X0,Z0){const[X,Z]=X0==null?vise():[X0,Z0];e.tx=X;e.tz=Z;e.pr=.45;zoneAt('disc',X,Z,2.7,{T:1.2,d:D+4,e,c:I.c});zoneAt('don',X,Z,5.6,{T:.7,dl:1.15,d:D-2,e,c:I.c});e.sn=suite||0;return .2},
  saut2(e,I,x,z,a){return AT.saut(e,I,x,z,a,2)},
  charge(e,I,x,z,a){e.jx=Math.sin(a);e.jz=Math.cos(a);e.ch=.85;zoneAt('lin',x,z,11,{a,w:2.5,T:.9,d:D+3,e,c:I.c,st:I.st});return .1},
  fente(e,I,x,z,a){for(let i=-2;i<3;i++)zoneAt('lin',x,z,10,{a:a+i*.42,w:1.25,T:1,dl:Math.abs(i)*.12,d:D,e,c:I.c});return 1.3},
  etoile(e,I,x,z){const o=R(0,1);for(let i=0;i<6;i++)zoneAt('lin',x,z,8,{a:o+i*TAU/6,w:.9,T:1.1,dl:(i&1)*.55,d:D,e,c:I.c});return 1.7},
  lignes(e,I){const v=R(-.6,.6),s=Math.random()<.5;for(let i=0;i<4;i++)zoneAt('lin',-9.8,-9.2+(s?i:3-i)*4.4+v,19.6,{a:Math.PI/2,w:1.8,T:1.15,dl:i*.4,d:D+1,e,c:I.c});return 1.5},
  pluie(e,I,x,z,a,n=7){if(I.z)n=Math.round(n*.75);for(let i=0;i<n;i++){const[X,Z]=vise(.22*i),q=i%2?ici(X+R(-3.4,3.4),Z+R(-3.4,3.4)):[X,Z];zoneAt('disc',...q,1.35*(I.z||1),{T:.95,dl:i*.25,d:D-3,e,c:I.c,st:I.st})}return 1},
  pluie2(e,I,x,z,a){return AT.pluie(e,I,x,z,a,12)},
  toile(e,I,x,z,a){for(let i=0;i<5;i++){const[X,Z]=vise(.3),q=i?ici(X+Math.sin(i*TAU/4)*2.9,Z+Math.cos(i*TAU/4)*2.9):[X,Z];zoneAt('disc',...q,1.6,{T:1.1,dl:i?.25:0,d:9,st:2.8,e,c:'#e8f0ff'})}return .9},
  anneaux(e,I,x,z){const[X,Z]=vise(.2);zoneAt('disc',X,Z,1.7,{T:1,d:D,e,c:I.c});zoneAt('don',X,Z,4.4,{T:1,dl:.55,d:D-2,e,c:I.c});zoneAt('don',X,Z,8.4,{T:1,dl:1.1,d:D-4,e,c:I.c});return 1.4},
  cercles(e,I,x,z){zoneAt('disc',x,z,3.1,{T:.95,d:D+2,e,c:I.c,st:I.st});for(let k=0;k<2;k++){const n=6+k*4,r=4.4+k*2.8,o=R(0,1);for(let i=0;i<n;i++){const X=x+Math.sin(o+i*TAU/n)*r,Z=z+Math.cos(o+i*TAU/n)*r;if(Math.abs(X)<9.4&&Z>-12&&Z<7.4)zoneAt('disc',X,Z,1.15,{T:.95,dl:.35+k*.35,d:D-3,e,c:I.c,st:I.st})}}return 1.6},
  volee(e,I,x,z,a){c.volley(e,a);if(e.ph)for(const s of[2.1,-2.1])c.volley(e,a+s);return .8},
  fuite(e,I){c.blink(e);e.w=Math.min(e.w,.9);return .3},
  // le Geôlier : des piliers sortent autour de toi, puis il saute dedans ; son crochet te ramène à lui
  cage(e,I,x,z,a){c.degage(e);const[X,Z]=vise(.25),o=R(0,TAU);for(let i=0;i<9;i++){if(i==4)continue;const X_=X+Math.sin(o+i*TAU/9)*2.5,Z_=Z+Math.cos(o+i*TAU/9)*2.5;if(Math.abs(X_)<9.4&&Z_>-11.8&&Z_<7.4)c.pilier(e,X_,Z_)}e.cage=6;e.nx=['saut',X,Z];e.w=.35;return .75},
  harpon(e,I,x,z,a){for(const i of[-1,0,1])zoneAt('lin',x,z,13,{a:a+i*.3,w:.95,T:.7,d:D*.5,e,c:I.c,tire:1});e.nx=['ecrase'];e.w=.25;return .8},
  ecrase(e,I,x,z){zoneAt('disc',x,z,3.7,{T:.75,d:D+6,e,c:I.c});return 1.1},
  // la Tisseuse : elle file au plafond, son ombre te suit, puis elle tombe ; ses oeufs éclosent
  plafond(e,I){e.pl=3.6;e.pn=0;return 0},
  bond(e,I,x,z,a){return AT.saut(e,I,x,z,a,3)},
  oeufs(e,I,x,z){return AT.appel(e,I,x,z)},
  // le Nécromancien : tant que ses morts tiennent debout, presque rien ne le blesse
  moisson(e,I,x,z){if(c.en.some(o=>!o.dead&&o.li==e))return AT.volee(e,I,x,z,e.f);const n=e.bo==7?3:e.ph?4:3;for(let i=0;i<n;i++){let X,Z,t=0;do{const o=i/n*TAU+R(-.4,.4),l=R(3,5);[X,Z]=ici(x+Math.sin(o)*l,z+Math.cos(o)*l)}while(++t<20&&!c.free(X,Z,.5,.2));const f=c.naitre(11,X,Z);if(f){f.li=e;f.rl=2}}e.bou=1;ring(x,z,6,'#5dff8a',.7);snd('golem',.7,{x:px(x),p:.7});return 1.2},
  // le Brasier : des coulées de lave traversent la salle, une toujours sous tes pieds
  maree(e,I,x,z,a){if(c.clock()-(e.mt??-9)<3.2)return AT.pluie(e,I,x,z,a);e.mt=c.clock();const n=e.ph?3:2,w=2,p0=c.hero(),l=[clamp(p0.z,-11,6.4)];for(let t=0;l.length<n&&t<60;t++){const z=R(-11,6.4);if(l.every(q=>Math.abs(q-z)>4.4))l.push(z)}for(const z of l)zoneAt('lin',-9.9,z,19.8,{a:Math.PI/2,w,T:1.3,d:D+2,st:1.6,e,c:'#ff5a14'});snd('fire',.9,{p:.6});return 1.4},
  // Croc-Givre : le vent te pousse pendant que la glace tombe
  blizzard(e,I,x,z,a){const o=R(0,TAU);c.vent(Math.sin(o)*3.3,Math.cos(o)*3.3,5);snd('whoosh',1,{p:.4});snd('ice',.8,{p:.6});return AT.pluie(e,{...I,c:'#7fd8ff',st:1.5},x,z,a,e.ph?13:9)},
  // le Roi des orcs : il tourne sur lui-même en te suivant ; son cri enrage sa garde
  tourbillon(e){e.to=e.ph?4.2:3.2;e.tz_=0;return 0},
  cri(e,I,x,z,a){const s=AT.appel(e,I,x,z);for(const o of c.en)if(!o.dead&&!o.up&&o!=e){o.rg=8;ring(o.b.position.x,o.b.position.z,.9,'#ff4a2a')}e.nx=['fente'];return Math.min(s,.7)},
  appel(e,I,x,z){const n=c.en.filter(o=>!o.dead&&!o.up&&o!=e).length;if(n>6)return AT.anneaux(e,I,x,z);for(let i=0;i<I.n+(e.ph>1?1:0);i++){let X,Z,t=0;do[X,Z]=ici(x+R(-4,4),z+R(-3,4));while(++t<20&&!c.free(X,Z,.5,.2));c.naitre(I.m,X,Z)}ring(x,z,6,I.c||'#b58cff',.6);snd('golem',.7,{x:px(x),p:1.2});return 1.1}};
 function step(e,b,ux,uz,d,dt){D=18*1.08**(-.5*Math.max(0,c.room()-12));const I=BOSS[e.bo],x=b.position.x,z=b.position.z,go=(vx,vz,k=6)=>{const q=1-Math.exp(-k*dt);b.velocity.x+=(vx-b.velocity.x)*q;b.velocity.z+=(vz-b.velocity.z)*q};
  // sous la moitié puis sous le quart de sa vie, il change de coups
  const ph=e.hp<e.mh*.25&&I.q?2:e.hp<e.mh*.55?1:0;if(ph>(e.ph||0)){e.ph=ph;e.w=.5;e.st=1;e.i=0;e.L=null;ring(x,z,8,I.c||'#ff4a2a',.7);burst(x,1.6,z,[I.c||'#ff7a2a','#fff2c0'],26,9,.22);c.shake(.5);snd('golem',1,{x:px(x),p:.8});anim(e.a,GE[e.k],{once:1,re:1,f:1,lk:.9});for(const m of e.a.ms)m.color.multiplyScalar(1.12)}
  e.age=(e.age||0)+dt;if(e.cage>0&&(e.cage-=dt)<=0)c.degage(e);if(e.bou&&!c.en.some(o=>!o.dead&&o.li==e)){e.bou=0;e.st=2.2;ring(x,z,3,'#fff',.5);snd('ice',.8,{x:px(x)});anim(e.a,'Hit_A',{once:1,re:1,f:1})}
  if(e.pl>0){e.pl-=dt;const h=c.hero(),k=1-Math.exp(-2.6*dt);go(0,0,20);if(e.pl>1.1){e.jy=Math.min(13,(3.6-e.pl)*22);b.position.x+=(h.x-x)*k;b.position.z+=(h.z-z)*k;if(e.pn<2&&e.pl<2.9-e.pn*.7){e.pn++;const[X,Z]=vise(.3);zoneAt('disc',X,Z,1.9,{T:.75,d:D-6,st:2.4,e,c:'#e8f0ff'})}if(e.pl-dt<=1.1){[e.tx,e.tz]=vise(.3);zoneAt('disc',e.tx,e.tz,3.3,{T:1.05,d:D+8,e,c:I.c});zoneAt('don',e.tx,e.tz,6.4,{T:.7,dl:1.05,d:D-2,e,c:I.c})}}else{b.position.x=e.tx;b.position.z=e.tz;e.jy=Math.min(13,Math.max(0,e.pl*52));if(e.pl<=0){e.jy=0;e.st=1.2;c.shake(.6);snd('rock',1,{x:px(x),p:.5});burst(e.tx,.4,e.tz,['#8d7d68','#fff2c0'],22,7,.24)}}return 1}
  if(e.to>0){e.to-=dt;e.spin=(e.spin||e.f||0)+17*dt;e.f=e.spin;go(ux*4.7,uz*4.7,3);if((e.tz_-=dt)<=0){e.tz_=.32;zoneAt('disc',x+b.velocity.x*.2,z+b.velocity.z*.2,e.r+1.9,{T:.3,d:D-3,e,c:'#ffd45e'});snd('whoosh',.5,{x:px(x),p:.7})}if(e.to<=0){e.spin=0;e.st=1.9}return 1}
  if(e.sj>0){e.sj-=dt;const k=1-e.sj/.75;e.jy=Math.sin(Math.min(1,k)*Math.PI)*3;b.velocity.x=e.jx;b.velocity.z=e.jz;if(e.sj<=0){e.jy=0;b.velocity.x=b.velocity.z=0;e.st=.7;snd('rock',.9,{x:px(x),p:.6});c.shake(.45);if(e.sn>0){e.w=.15;e.enc=e.sn-1}}return 1}
  if(e.pr>0){go(0,0,12);if((e.pr-=dt)<=0){e.sj=.75;e.jx=(e.tx-x)/.75;e.jz=(e.tz-z)/.75;snd('whoosh',.7,{p:.5,x:px(x)})}return 1}
  if(e.ch>0){go(0,0,12);e.f=Math.atan2(e.jx,e.jz);if((e.ch-=dt)<=0){e.ru=.75;snd('whoosh',.9,{p:.5,x:px(x)});anim(e.a,'Running_A',{ts:2,f:1})}return 1}
  if(e.ru>0){e.ru-=dt;b.velocity.x=e.jx*14;b.velocity.z=e.jz*14;c.puff(x,z);if(e.ru<=0||Math.abs(x)>8.4||z<-11.8||z>7.2){e.ru=0;b.velocity.x=b.velocity.z=0;e.st=1.3;c.shake(.4);snd('rock',.9,{x:px(x),p:.7})}return 1}
  if(e.st>0){go(0,0);return 1}
  const a=e.f=Math.atan2(ux,uz);if(c.open()){go(0,0);return 1}
  e.w=(e.w??1.2)-dt*c.tempo()*(e.ph?1.35:1)*(1+Math.min(.5,e.age*.006));
  if(I.tr&&(e.tra=(e.tra||0)-dt)<0&&c.zn()<20){e.tra=.8;zoneAt('disc',x,z,.85,{T:.5,d:8,st:1.6,e,c:'#ff6a1f'})}
  if(e.w<0&&(e.nx||c.zn()<18)){const u=e.ph||0;if(!e.L)e.L=melange([I.a,I.p,I.q][u]);let n,X0,Z0;if(e.nx){[n,X0,Z0]=e.nx;e.nx=0}else{n=e.L[(e.i=((e.i??-1)+1)%e.L.length)];if(e.enc>0){e.enc--;n='saut'}}const o=e.enc;e.dern=n;e.w=u&&Math.random()<.3?.5:R(.9,1.5);
   // la forteresse prend la couleur et le nom de celui à qui elle vole le coup
   const J=e.bo==7&&OR[n]?{...I,c:BOSS[OR[n]].c,st:BOSS[OR[n]].st,z:BOSS[OR[n]].z}:I;if(J!=I){c.nom(OR[n],J.c);ring(x,z,3.4,J.c,.5);for(const m of e.a.ms){m.emissive?.set(J.c);m.emissiveIntensity=.22}}
   const w0=e.w,s_=AT[n](e,J,x,z,a,0,X0,Z0);if(o>0)e.sn=o;e.st=Math.max(e.st||0,s_);b.velocity.x=b.velocity.z=0;const vif=n=='saut'||n=='charge';anim(e.a,GE[e.k],{once:1,re:1,f:1,lk:vif?.5:Math.min(1.1,s_),ts:vif?1.6:1});if(e.k!=13)snd('golem',.45,{x:px(x),p:e.k==3?.7:1.2});return 1}
  // trop près de lui, il frappe autour
  if(d<e.r+1.3&&e.t<0){zoneAt('cone',x,z,e.r+(I.z?1.9:2.6),{a,T:.7,d:D,e,c:I.c});anim(e.a,GE[e.k],{once:1,re:1,f:1,lk:.8});snd('whoosh',.6,{p:.5,x:px(x)});e.t=2;e.st=.95;return 1}
  const v=(I.loin?d<4.5?-1:d<7?0:1:d<e.r+.7?0:1)*I.v*(e.cl>0?.6:1)*(e.ph?1.2:1),s=I.loin?.5*(e.sd??=Math.random()<.5?-1:1)*I.v:0;go(ux*v+uz*s,uz*v-ux*s,4);anim(e.a,Math.abs(v)+Math.abs(s)>.1?'Walking_A':'Idle_A',{ts:e.k==13?1.3:.9});return 1}
 // bulle du Nécromancien, visible aussi chez l'invité
 function vue(e){if(e.bou&&!e.bm){e.bm=c.bulle('#5dff8a');e.a.g.add(e.bm)}if(e.bm){e.bm.visible=!!e.bou;e.bm.scale.setScalar(1.35+.05*Math.sin(c.clock()*7))}}
 return{step,vue}}
// noms et conseils : un par monde, puis la forteresse. ev : évasion réussie, n : compteur sur l'accueil, f : les trois images de l'évasion
const U=(...a)=>a;
export const BX_={
fr:{b:U(['Le Geôlier','Ses piliers t’enferment. Sors avant qu’il saute'],['La Tisseuse','Elle tombe du plafond. Fuis son ombre'],['Le Nécromancien','Abats ses morts : ils le protègent'],['Le Brasier','La lave monte. Cours vers la bande sûre, ou saute'],['Croc-Givre','Lutte contre le vent, évite la glace'],['Le Roi des orcs','Quand il tourne, fuis. Frappe quand il s’arrête'],['La Forteresse','Elle a volé les coups de tous les autres']),ev:'Évasion n° {0} réussie !',n:'Évasions : {0}',f:U('La forteresse s’écroule. Le ciel, enfin !','Libres ! Vingt ans qu’ils attendaient ce matin.','Mais au loin, une autre se dresse, plus haute, pleine de prisonniers. Tu y retournes.')},
en:{b:U(['The Jailer','His pillars trap you. Get out before he leaps'],['The Weaver','She drops from the ceiling. Flee her shadow'],['The Necromancer','Take down his dead: they shield him'],['The Blaze','The lava rises. Run to the safe strip, or jump'],['Frostfang','Fight the wind, dodge the ice'],['The Orc King','Run when he spins. Strike when he stops'],['The Keep','It has stolen every other boss’s moves']),ev:'Escape no. {0} complete!',n:'Escapes: {0}',f:U('The keep comes crashing down. The sky, at last!','Free! They waited twenty years for this morning.','But far away another one rises, taller, full of prisoners. You are going back.')},
es:{b:U(['El Carcelero','Sus pilares te encierran. Sal antes de que salte'],['La Tejedora','Cae del techo. Huye de su sombra'],['El Nigromante','Derriba a sus muertos: lo protegen'],['La Hoguera','La lava sube. Corre a la franja segura, o salta'],['Colmillo Helado','Lucha contra el viento, esquiva el hielo'],['El Rey orco','Huye cuando gire. Golpea cuando pare'],['La Fortaleza','Ha robado los golpes de todos los demás']),ev:'¡Fuga n.º {0} lograda!',n:'Fugas: {0}',f:U('La fortaleza se derrumba. ¡El cielo, por fin!','¡Libres! Llevaban veinte años esperando esta mañana.','Pero a lo lejos se alza otra, más alta, llena de presos. Vuelves a por ellos.')},
de:{b:U(['Der Kerkermeister','Seine Säulen sperren dich ein. Raus, bevor er springt'],['Die Weberin','Sie fällt von der Decke. Flieh vor ihrem Schatten'],['Der Nekromant','Besiege seine Toten: Sie schützen ihn'],['Die Feuersbrunst','Die Lava steigt. Lauf zum sicheren Streifen oder spring'],['Frostzahn','Kämpf gegen den Wind, weich dem Eis aus'],['Der Orkkönig','Flieh, wenn er wirbelt. Schlag zu, wenn er stoppt'],['Die Festung','Sie hat allen anderen die Angriffe gestohlen']),ev:'Flucht Nr. {0} geschafft!',n:'Fluchten: {0}',f:U('Die Festung stürzt ein. Endlich, der Himmel!','Frei! Zwanzig Jahre haben sie auf diesen Morgen gewartet.','Doch in der Ferne ragt eine andere auf, höher, voller Gefangener. Du gehst zurück.')},
it:{b:U(['Il Carceriere','I suoi pilastri ti chiudono. Esci prima che salti'],['La Tessitrice','Cade dal soffitto. Fuggi dalla sua ombra'],['Il Negromante','Abbatti i suoi morti: lo proteggono'],['Il Rogo','La lava sale. Corri alla striscia sicura, o salta'],['Zannagelo','Resisti al vento, evita il ghiaccio'],['Il Re degli orchi','Scappa quando gira. Colpisci quando si ferma'],['La Fortezza','Ha rubato i colpi di tutti gli altri']),ev:'Evasione n. {0} riuscita!',n:'Evasioni: {0}',f:U('La fortezza crolla. Il cielo, finalmente!','Liberi! Aspettavano questa mattina da vent’anni.','Ma lontano ne sorge un’altra, più alta, piena di prigionieri. Torni indietro.')},
pt:{b:U(['O Carcereiro','Os pilares dele prendem-te. Sai antes que ele salte'],['A Tecedeira','Ela cai do teto. Foge da sombra'],['O Necromante','Derruba os mortos dele: protegem-no'],['A Fogueira','A lava sobe. Corre para a faixa segura, ou salta'],['Presa-Gelada','Luta contra o vento, evita o gelo'],['O Rei dos orcs','Foge quando ele roda. Ataca quando ele parar'],['A Fortaleza','Roubou os golpes de todos os outros']),ev:'Fuga n.º {0} conseguida!',n:'Fugas: {0}',f:U('A fortaleza desmorona-se. O céu, finalmente!','Livres! Esperavam esta manhã há vinte anos.','Mas ao longe ergue-se outra, mais alta, cheia de presos. Voltas para lá.')}};
