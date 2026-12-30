// Les mondes : quels monstres y vivent, leur teinte, le boss qui garde la sortie, et le boss final.
// Tout est tiré au sort à partir d'une graine : ordre des mondes, nombre de salles de chacun (4 à 6, la dernière est celle du boss).
// Après les six mondes vient la forteresse elle-même, puis une nouvelle évasion, tirée à nouveau. En duo, l'hôte envoie sa graine.
let G=1,G0=1,PL=[],ev0=0,donjon=0;export const graine=(s,d=0)=>{G=G0=s>>>0||1;donjon=d;PL=[];ev0=0},tirage=()=>[G0,donjon];
const hz=()=>{G=(G+0x6D2B79F5)>>>0;let t=Math.imul(G^G>>>15,1|G);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
function salle(n){while(PL.length<n){const o=[0,1,2,3,4,5];for(let i=6;--i;){const k=hz()*(i+1)|0;[o[i],o[k]]=[o[k],o[i]]}if(donjon&&!ev0){o.splice(o.indexOf(0),1);o.unshift(0)}for(const m of o){const l=4+(hz()*3|0);for(let i=0;i<l;i++)PL.push({m,i,b:i==l-1?m+1:0,e:ev0})}PL.push({m:0,i:0,b:7,e:ev0});ev0++}return PL[n-1]}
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
// k : modèle, s : taille, r : rayon, hp : vie, v : vitesse, t : teinte, a : attaques, p : attaques sous la moitié de vie, m : renforts
export const BOSS=[0,
 {k:9,s:1.45,r:1.15,hp:430,v:1.7,a:['saut','fente','charge'],p:['saut2','fente','charge','appel'],m:0,n:2},
 {k:13,s:4.1,r:1.35,hp:520,v:2.5,t:[1.1,1.05,.85],a:['toile','saut','appel'],p:['toile','saut2','charge','appel'],m:13,n:3},
 {k:8,s:1.75,r:.95,hp:520,v:1.8,t:[.75,.5,1.4],a:['volee','anneaux','appel'],p:['volee','fuite','anneaux','lignes','appel'],m:11,n:2,loin:1,c:'#5dff8a'},
 {k:10,s:2.1,r:1.1,hp:580,v:2,a:['pluie','etoile','anneaux'],p:['pluie2','etoile','charge','appel'],m:10,n:1,loin:1,c:'#ff6a1f'},
 {k:12,s:1.55,r:1.25,hp:640,v:2.1,a:['charge','cercles','saut'],p:['charge','cercles','pluie','saut2'],m:13,n:3,c:'#7fd8ff',st:1.8},
 {k:7,s:1.75,r:1.2,hp:700,v:1.9,t:[1.9,1.45,.5],a:['fente','etoile','appel'],p:['fente','saut2','lignes','appel'],m:6,n:4,c:'#ffd45e'},
 {k:3,s:1.7,r:1.55,hp:1150,v:1.35,t:[1.5,.75,.55],a:['etoile','pluie','fente'],p:['lignes','saut2','pluie2','appel'],q:['cercles','lignes','charge','pluie2','etoile'],m:0,n:3,c:'#ff4a1a'}];
// un coup de plus, tiré au sort, se glisse dans la série de chaque boss
const EXTRA=['saut','charge','fente','etoile','lignes','pluie','anneaux','cercles'],melange=l=>{l=l.slice();for(let i=l.length;--i>0;){const k=Math.random()*(i+1)|0;[l[i],l[k]]=[l[k],l[i]]}return l};
const GE={3:'Melee_2H_Slam',7:'Melee_2H_Slam',8:'Ranged_Magic_Raise',9:'Cri',10:'Melee_1H_Attack_Chop',12:'Cri',13:'Melee_1H_Attack_Chop'};
export function gardiens(c){const{R,zoneAt,anim,snd,px,ring,burst,clamp,hurt}=c,TAU=6.283,ici=(x,z)=>[clamp(x,-9,9),clamp(z,-11.8,7)];let D=15;
 const vise=(k=.35)=>{const p=c.hero();return ici(p.x+p.vx*k,p.z+p.vz*k)};
 // chaque attaque dessine sa zone au sol avant de tomber, et rend le temps pendant lequel le boss reste ouvert
 const AT={
  saut(e,I,x,z,a,suite){const[X,Z]=vise();e.tx=X;e.tz=Z;e.pr=.45;zoneAt('disc',X,Z,2.7,{T:1.2,d:D+4,e,c:I.c});zoneAt('don',X,Z,5.6,{T:.7,dl:1.15,d:D-2,e,c:I.c});e.sn=suite||0;return .2},
  saut2(e,I,x,z,a){return AT.saut(e,I,x,z,a,2)},
  charge(e,I,x,z,a){e.jx=Math.sin(a);e.jz=Math.cos(a);e.ch=.85;zoneAt('lin',x,z,11,{a,w:2.5,T:.9,d:D+3,e,c:I.c,st:I.st});return .1},
  fente(e,I,x,z,a){for(let i=-2;i<3;i++)zoneAt('lin',x,z,10,{a:a+i*.42,w:1.25,T:1,dl:Math.abs(i)*.12,d:D,e,c:I.c});return 1.3},
  etoile(e,I,x,z){const o=R(0,1);for(let i=0;i<8;i++)zoneAt('lin',x,z,12,{a:o+i*TAU/8,w:1.15,T:1.1,dl:(i&1)*.55,d:D,e,c:I.c});return 1.7},
  lignes(e,I){const v=R(-.6,.6),s=Math.random()<.5;for(let i=0;i<4;i++)zoneAt('lin',-9.8,-9.2+(s?i:3-i)*4.4+v,19.6,{a:Math.PI/2,w:1.8,T:1.15,dl:i*.4,d:D+1,e,c:I.c});return 1.5},
  pluie(e,I,x,z,a,n=7){for(let i=0;i<n;i++){const[X,Z]=vise(.22*i),q=i%2?ici(X+R(-3.4,3.4),Z+R(-3.4,3.4)):[X,Z];zoneAt('disc',...q,1.35,{T:.95,dl:i*.25,d:D-3,e,c:I.c,st:I.st})}return 1},
  pluie2(e,I,x,z,a){return AT.pluie(e,I,x,z,a,12)},
  toile(e,I,x,z,a){for(let i=0;i<5;i++){const[X,Z]=vise(.3),q=i?ici(X+Math.sin(i*TAU/4)*2.9,Z+Math.cos(i*TAU/4)*2.9):[X,Z];zoneAt('disc',...q,1.6,{T:1.1,dl:i?.25:0,d:9,st:2.8,e,c:'#e8f0ff'})}return .9},
  anneaux(e,I,x,z){const[X,Z]=vise(.2);zoneAt('disc',X,Z,1.7,{T:1,d:D,e,c:I.c});zoneAt('don',X,Z,4.4,{T:1,dl:.55,d:D-2,e,c:I.c});zoneAt('don',X,Z,8.4,{T:1,dl:1.1,d:D-4,e,c:I.c});return 1.4},
  cercles(e,I,x,z){zoneAt('disc',x,z,3.1,{T:.95,d:D+2,e,c:I.c,st:I.st});for(let k=0;k<2;k++){const n=6+k*4,r=4.4+k*2.8,o=R(0,1);for(let i=0;i<n;i++){const X=x+Math.sin(o+i*TAU/n)*r,Z=z+Math.cos(o+i*TAU/n)*r;if(Math.abs(X)<9.4&&Z>-12&&Z<7.4)zoneAt('disc',X,Z,1.15,{T:.95,dl:.35+k*.35,d:D-3,e,c:I.c,st:I.st})}}return 1.6},
  volee(e,I,x,z,a){c.volley(e,a);if(e.ph)for(const s of[2.1,-2.1])c.volley(e,a+s);return .8},
  fuite(e,I){c.blink(e);e.w=Math.min(e.w,.9);return .3},
  appel(e,I,x,z){const n=c.en.filter(o=>!o.dead&&!o.up&&o!=e).length;if(n>5)return AT[I.a[0]](e,I,x,z,e.f);for(let i=0;i<I.n+(e.ph>1?1:0);i++){let X,Z,t=0;do[X,Z]=ici(x+R(-4,4),z+R(-3,4));while(++t<20&&!c.free(X,Z,.5,.2));c.naitre(I.m,X,Z)}ring(x,z,6,I.c||'#b58cff',.6);snd('golem',.7,{x:px(x),p:1.2});return 1.1}};
 function step(e,b,ux,uz,d,dt){D=15*1.08**(-.5*Math.max(0,c.room()-12));const I=BOSS[e.bo],x=b.position.x,z=b.position.z,go=(vx,vz,k=6)=>{const q=1-Math.exp(-k*dt);b.velocity.x+=(vx-b.velocity.x)*q;b.velocity.z+=(vz-b.velocity.z)*q};
  // sous la moitié puis sous le quart de sa vie, il change de coups
  const ph=e.hp<e.mh*.25&&I.q?2:e.hp<e.mh*.55?1:0;if(ph>(e.ph||0)){e.ph=ph;e.w=.5;e.st=1;e.i=0;ring(x,z,8,I.c||'#ff4a2a',.7);burst(x,1.6,z,[I.c||'#ff7a2a','#fff2c0'],26,9,.22);c.shake(.5);snd('golem',1,{x:px(x),p:.8});anim(e.a,GE[e.k],{once:1,re:1,f:1,lk:.9});for(const m of e.a.ms)m.color.multiplyScalar(1.12)}
  if(e.sj>0){e.sj-=dt;const k=1-e.sj/.75;e.jy=Math.sin(Math.min(1,k)*Math.PI)*3;b.velocity.x=e.jx;b.velocity.z=e.jz;if(e.sj<=0){e.jy=0;b.velocity.x=b.velocity.z=0;e.st=.7;snd('rock',.9,{x:px(x),p:.6});c.shake(.45);if(e.sn>0){e.w=.15;e.enc=e.sn-1}}return 1}
  if(e.pr>0){go(0,0,12);if((e.pr-=dt)<=0){e.sj=.75;e.jx=(e.tx-x)/.75;e.jz=(e.tz-z)/.75;snd('whoosh',.7,{p:.5,x:px(x)})}return 1}
  if(e.ch>0){go(0,0,12);e.f=Math.atan2(e.jx,e.jz);if((e.ch-=dt)<=0){e.ru=.75;snd('whoosh',.9,{p:.5,x:px(x)});anim(e.a,'Running_A',{ts:2,f:1})}return 1}
  if(e.ru>0){e.ru-=dt;b.velocity.x=e.jx*14;b.velocity.z=e.jz*14;c.puff(x,z);if(e.ru<=0||Math.abs(x)>8.4||z<-11.8||z>7.2){e.ru=0;b.velocity.x=b.velocity.z=0;e.st=1.3;c.shake(.4);snd('rock',.9,{x:px(x),p:.7})}return 1}
  if(e.st>0){go(0,0);return 1}
  const a=e.f=Math.atan2(ux,uz);if(c.open()){go(0,0);return 1}
  e.w=(e.w??1.4)-dt*c.tempo()*(e.ph?1.3:1);
  if(e.w<0&&c.zn()<14){const u=e.ph||0;if(e.lp!==u){e.lp=u;const B=[I.a,I.p,I.q][u],x_=EXTRA.filter(q=>!B.includes(q));e.L=melange([...B,x_[Math.random()*x_.length|0]])}const l=e.L;let n=l[(e.i=(e.i??-1)+1)%l.length];if(e.enc>0){e.enc--;n='saut'}e.w=R(1.5,2.3);const o=e.enc;const s=AT[n](e,I,x,z,a);if(o>0)e.sn=o;e.st=Math.max(e.st||0,s);b.velocity.x=b.velocity.z=0;if(n!='saut'&&n!='charge')anim(e.a,GE[e.k],{once:1,re:1,f:1,lk:Math.min(1.1,s)});else anim(e.a,GE[e.k],{once:1,re:1,f:1,lk:.5,ts:1.6});if(e.k!=13)snd('golem',.45,{x:px(x),p:e.k==3?.7:1.2});return 1}
  // trop près de lui, il frappe autour
  if(d<e.r+1.3&&e.t<0){zoneAt('cone',x,z,e.r+2.6,{a,T:.7,d:D,e,c:I.c});anim(e.a,GE[e.k],{once:1,re:1,f:1,lk:.8});snd('whoosh',.6,{p:.5,x:px(x)});e.t=2;e.st=.95;return 1}
  const v=(I.loin?d<4.5?-1:d<7?0:1:d<e.r+.7?0:1)*I.v*(e.cl>0?.6:1)*(e.ph?1.2:1),s=I.loin?.5*(e.sd??=Math.random()<.5?-1:1)*I.v:0;go(ux*v+uz*s,uz*v-ux*s,4);anim(e.a,Math.abs(v)+Math.abs(s)>.1?'Walking_A':'Idle_A',{ts:e.k==13?1.3:.9});return 1}
 return{step}}
// noms et conseils : un par monde, puis la forteresse. ev : évasion réussie, n : compteur sur l'accueil, f : les trois images de l'évasion
const U=(...a)=>a;
export const BX_={
fr:{b:U(['Le Geôlier','Quand il saute, éloigne-toi du cercle'],['La Tisseuse','Ses toiles te ralentissent'],['Le Nécromancien','Il relève les morts. Casse ses orbes'],['Le Brasier','Reste entre les lignes de feu'],['Croc-Givre','Esquive sa charge, puis frappe'],['Le Roi des orcs','Il appelle sa garde. Vise-le'],['La Forteresse','C’est elle qui te retient. Abats-la !']),ev:'Évasion n° {0} réussie !',n:'Évasions : {0}',f:U('La forteresse s’écroule. Le ciel, enfin !','Libres ! Vingt ans qu’ils attendaient ce matin.','Mais au loin, une autre se dresse, plus haute, pleine de prisonniers. Tu y retournes.')},
en:{b:U(['The Jailer','When he leaps, get out of the circle'],['The Weaver','Her webs slow you down'],['The Necromancer','He raises the dead. Break his orbs'],['The Blaze','Stand between the lines of fire'],['Frostfang','Dodge his charge, then strike'],['The Orc King','He calls his guard. Go for him'],['The Keep','It is what holds you here. Bring it down!']),ev:'Escape no. {0} complete!',n:'Escapes: {0}',f:U('The keep comes crashing down. The sky, at last!','Free! They waited twenty years for this morning.','But far away another one rises, taller, full of prisoners. You are going back.')},
es:{b:U(['El Carcelero','Cuando salte, sal del círculo'],['La Tejedora','Sus telarañas te frenan'],['El Nigromante','Levanta a los muertos. Rompe sus orbes'],['La Hoguera','Quédate entre las líneas de fuego'],['Colmillo Helado','Esquiva su embestida y golpea'],['El Rey orco','Llama a su guardia. Ve a por él'],['La Fortaleza','Es ella quien te retiene. ¡Derríbala!']),ev:'¡Fuga n.º {0} lograda!',n:'Fugas: {0}',f:U('La fortaleza se derrumba. ¡El cielo, por fin!','¡Libres! Llevaban veinte años esperando esta mañana.','Pero a lo lejos se alza otra, más alta, llena de presos. Vuelves a por ellos.')},
de:{b:U(['Der Kerkermeister','Wenn er springt, raus aus dem Kreis'],['Die Weberin','Ihre Netze bremsen dich'],['Der Nekromant','Er weckt die Toten. Zerschlag seine Kugeln'],['Die Feuersbrunst','Bleib zwischen den Feuerlinien'],['Frostzahn','Weich seinem Ansturm aus, dann schlag zu'],['Der Orkkönig','Er ruft seine Wache. Ziel auf ihn'],['Die Festung','Sie hält dich fest. Reiß sie nieder!']),ev:'Flucht Nr. {0} geschafft!',n:'Fluchten: {0}',f:U('Die Festung stürzt ein. Endlich, der Himmel!','Frei! Zwanzig Jahre haben sie auf diesen Morgen gewartet.','Doch in der Ferne ragt eine andere auf, höher, voller Gefangener. Du gehst zurück.')},
it:{b:U(['Il Carceriere','Quando salta, esci dal cerchio'],['La Tessitrice','Le sue ragnatele ti rallentano'],['Il Negromante','Risveglia i morti. Rompi le sue sfere'],['Il Rogo','Resta tra le linee di fuoco'],['Zannagelo','Schiva la carica, poi colpisci'],['Il Re degli orchi','Chiama le guardie. Punta su di lui'],['La Fortezza','È lei che ti trattiene. Abbattila!']),ev:'Evasione n. {0} riuscita!',n:'Evasioni: {0}',f:U('La fortezza crolla. Il cielo, finalmente!','Liberi! Aspettavano questa mattina da vent’anni.','Ma lontano ne sorge un’altra, più alta, piena di prigionieri. Torni indietro.')},
pt:{b:U(['O Carcereiro','Quando saltar, sai do círculo'],['A Tecedeira','As teias dela abrandam-te'],['O Necromante','Ele levanta os mortos. Quebra as esferas'],['A Fogueira','Fica entre as linhas de fogo'],['Presa-Gelada','Esquiva a investida e depois ataca'],['O Rei dos orcs','Ele chama a guarda. Vai atrás dele'],['A Fortaleza','É ela que te prende. Deita-a abaixo!']),ev:'Fuga n.º {0} conseguida!',n:'Fugas: {0}',f:U('A fortaleza desmorona-se. O céu, finalmente!','Livres! Esperavam esta manhã há vinte anos.','Mas ao longe ergue-se outra, mais alta, cheia de presos. Voltas para lá.')}};
