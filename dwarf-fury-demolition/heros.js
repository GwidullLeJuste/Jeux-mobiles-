// Les héros : un atout permanent et un pouvoir qui se charge en frappant.
// 0 Brok (nain), 1 Grom (barbare), 2 Zara (mage), 3 Nyx (voleuse), 4 Fern (druide), 5 Alden (chevalier)
import * as T from 'three';
export const HK=['hero','h1','h2','h3','h4','h5'],TXN=['engineer','barbarian','mage','rogue','druid','knight'];
// atouts : vie, dégâts, vitesse, dégâts reçus, charge du pouvoir, nombre d'esquives, vie rendue par seconde
export const AT=[{},{hp:1.2,dm:1.25,sp:.95},{hp:.85,ch:1.5},{sp:1.18,da:3},{re:.9},{ar:.72,sp:.96}];
const COL=['#ffc55e','#ff4a2a','#8fd0ff','#c07bff','#7fe07a','#ffe9a0'],DUR=[3,6.5,1.9,1.1,.9,5],NEED=22,{sin,cos,hypot,min,max,random,PI}=Math;
export const PIC=[
 '<path d="M9 11h30M13 19h24M17 27h17M21 35h9M25 42h3"/>',
 '<path d="M24 5c3 9 13 13 13 24a13 13 0 0 1-26 0c0-6 4-9 5-14 3 3 4 5 5 8 2-5 3-11 3-18z"/>',
 '<path d="M28 4L12 27h11l-4 17 17-25H25z"/>',
 '<path d="M42 6L20 28M15 23l10 10M18 30L8 40M36 30l6 6M6 12l6 6"/>',
 '<path d="M24 44V22M24 30C12 30 8 22 8 12c10 0 16 6 16 16M24 24c0-9 6-15 16-15 0 10-6 16-16 16"/>',
 '<path d="M24 4l16 6v12c0 11-7 17-16 22C15 39 8 33 8 22V10zM24 14v18M16 22h16"/>'];
export function heros(c){const{scene,snd,burst,flash,ring,zone,hit,bolt,chill,G,SU}=c;let id=0,ch=0,on=0,n=0,t2=0,tg=[],veg=[];const A=()=>AT[id];
 // tornade : une surface évasée qui tourne, avec des bandes claires
 const cv=document.createElement('canvas');cv.width=128;cv.height=64;const x=cv.getContext('2d');for(let i=0;i<9;i++){x.fillStyle=`rgba(255,240,205,${.25+random()*.6})`;x.fillRect(random()*128,i*7+random()*3,40+random()*60,2+random()*3)}const tx=new T.CanvasTexture(cv);tx.wrapS=T.RepeatWrapping;tx.repeat.set(2,1);
 const lathe=[];for(let i=0;i<=10;i++){const k=i/10;lathe.push(new T.Vector2(.55+1.9*k**1.5,k*2.7))}const tor=new T.Mesh(new T.LatheGeometry(lathe,28),new T.MeshBasicMaterial({map:tx,color:'#ffe3b0',transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending}));
 const bub=new T.Mesh(new T.IcosahedronGeometry(1.45,2),new T.MeshStandardMaterial({color:'#ffe9a0',emissive:'#c98a1a',transparent:true,opacity:.3,roughness:.2,flatShading:true,depthWrite:false})),au=new T.Mesh(new T.RingGeometry(.72,1,40).rotateX(-PI/2),new T.MeshBasicMaterial({transparent:true,depthWrite:false,opacity:.8}));for(const m of[tor,bub,au]){m.visible=false;scene.add(m)}
 const near=(p,r)=>c.en.filter(e=>!e.dead&&hypot(e.a.g.position.x-p.x,e.a.g.position.z-p.z)<r+e.r);
 const F=[
 // Brok tourne : tout ce qui est près est aspiré et cogné
 {tick(dt,p){for(const e of near(p,5.5))if(!e.up&&e.k!=3){const q=e.b.position,l=hypot(p.x-q.x,p.z-q.z)||1;if(l>1.6){e.b.velocity.x=(p.x-q.x)/l*6;e.b.velocity.z=(p.z-q.z)/l*6;e.st=max(e.st||0,.15)}}if((t2-=dt)<=0){t2=.3;zone(p.x,.9,p.z,2.6,c.dmg()*.85,8,'#ffd98d');snd('whoosh',.55,{p:.75+random()*.2,gap:0});c.shake(.12)}}},
 {go(p){zone(p.x,.8,p.z,3,c.dmg()*.8,10,'#ff4a2a');snd('golem',.6,{p:1.5});snd('blast',.5)},tick(dt,p){if(random()<dt*22)burst(p.x+random()-.5,.4,p.z+random()-.5,['#ff5a2a','#ffb13d'],1,2.5,.12)}},
 {go(){snd('cast',.7);t2=.1},tick(dt,p){if((t2-=dt)>0)return;t2=.17;const l=c.en.filter(e=>!e.dead);if(!l.length)return;const e=l[random()*l.length|0],q=e.a.g.position;bolt(new T.Vector3(q.x+random()*2-1,q.y+8,q.z),q.clone().setY(q.y+.8));zone(q.x,q.y+.6,q.z,1.5,c.dmg()*1.7,7,'#bfe6ff');snd('zap',.5,{x:c.px(q.x),gap:.08});c.shake(.14)}},
 // Nyx saute d'un ennemi à l'autre, intouchable
 {go(p){tg=near(p,10).sort((a,b)=>hypot(a.a.g.position.x-p.x,a.a.g.position.z-p.z)-hypot(b.a.g.position.x-p.x,b.a.g.position.z-p.z)).slice(0,8);t2=0;n=0;snd('magic',.5,{p:.7})},tick(dt,p){if((t2-=dt)>0)return;t2=.13;let e=tg[n++];if(!e&&tg.length&&n<9)e=c.boss;if(!e||e.dead){if(n>8||!tg.length)on=min(on,.01);return}const q=e.a.g.position,a=new T.Vector3(p.x,1,p.z),dx=q.x-p.x,dz=q.z-p.z,l=hypot(dx,dz)||1;c.ghost(1);if(!e.up){p.x=max(-9.2,min(9.2,q.x+dx/l*.9));p.z=max(-12.4,min(4.6,q.z+dz/l*.9))}bolt(a,new T.Vector3(q.x,q.y+1,q.z),'#c07bff');flash(q.x,q.y+1,q.z,1,'#c07bff');hit(e,c.dmg()*2.6,dx/l*6,5,dz/l*6);snd('whoosh',.6,{p:1.6,gap:0});snd('hitb',.5,{gap:0});c.stop(.03)}},
 {go(p){snd('rise',.8);snd('magic',.7);c.heal(c.mhp*.35);ring(p.x,p.z,6,'#7fe07a',.7);for(const e of near(p,6)){const q=e.a.g.position;hit(e,c.dmg()*1.6,0,3,0);if(e.dead)continue;chill(e,3);if(!e.up)e.st=max(e.st||0,e.k==3?1.2:3);const g=G.bush.scene.clone();g.position.set(q.x,0,q.z);g.rotation.y=random()*6;g.scale.setScalar(.01);if(!e.up){scene.add(g);veg.push({g,t:3})}}for(let i=0;i<14;i++){const a=i/14*6.28;burst(p.x+sin(a)*3.4,.2,p.z+cos(a)*3.4,['#7fe07a','#3f9a48','#c9f29a'],2,4,.17)}},tick(){}},
 {go(p){zone(p.x,.8,p.z,2.6,c.dmg(),10,'#ffe9a0');snd('anvil',.7)},tick(dt,p){if((t2-=dt)>0)return;const l=near(p,1.5);if(!l.length)return;t2=.4;for(const e of l){const q=e.a.g.position,d=hypot(q.x-p.x,q.z-p.z)||1;hit(e,c.dmg()*.9,(q.x-p.x)/d*12,5,(q.z-p.z)/d*12)}snd('clang',.6,{p:1.2});c.shake(.15)}}];
 return{get id(){return id},get on(){return on},get ch(){return ch},set ch(v){ch=v},get hp(){return A().hp||1},get dm(){return(A().dm||1)*(id==1&&on>0?2:1)},get sp(){return(A().sp||1)*(on>0?[1.15,1.35,1,1,1,1.1][id]:1)},get ar(){return A().ar||1},get da(){return A().da||2},get safe(){return on>0&&(id==5||id==3||id==0&&on>2.6)},get col(){return COL[id]},
  set(i){id=i;ch=on=0;for(const m of[tor,bub,au])m.visible=false},
  clear(){on=0;for(const v of veg)scene.remove(v.g);veg=[]},
  gain(v){if(on<=0&&ch<1){ch=min(1,ch+v*(A().ch||1)/NEED);if(ch>=1){snd('magic',.6,{p:1.25});return 1}}},
  fire(p){if(ch<1||on>0)return 0;ch=0;on=DUR[id];t2=0;flash(p.x,1,p.z,2,COL[id]);ring(p.x,p.z,3,COL[id],.5);F[id].go?.(p);return 1},
  tick(dt,p){if(A().re)c.heal(A().re*dt);if(on>0){on-=dt;F[id].tick(dt,p);if(on<=0)c.end()}for(let i=veg.length;i--;){const v=veg[i];v.t-=dt;v.g.scale.setScalar(max(.01,min(1,(3-v.t)*6,v.t*4)));if(v.t<=0){scene.remove(v.g);veg.splice(i,1)}}},
  draw(p){const k=min(1,on*4,(DUR[id]-on)*6+.2);tor.visible=on>0&&id==0;tor.position.set(p.x,0,p.z);tor.rotation.y=c.clock*9;tor.scale.setScalar(max(.01,k));bub.visible=on>0&&id==5;bub.position.set(p.x,1,p.z);bub.rotation.y=c.clock;bub.scale.setScalar(max(.01,k));au.visible=on>0;au.material.color.set(COL[id]);au.position.set(p.x,.12,p.z);au.scale.setScalar(1+.12*sin(c.clock*10))}}}
