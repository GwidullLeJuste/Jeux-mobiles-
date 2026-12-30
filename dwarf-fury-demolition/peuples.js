// Gobelins, orcs et sorciers : qui ils sont et comment ils se battent
//  gobelin (6) : petit et vif, vient en bande, saute de côté quand le boulet arrive, lance des bombes qui font aussi mal à ses alliés
//  orc (7)     : colosse, ne recule presque pas, fend le sol en trois lignes, pousse un cri qui enrage ceux qui l'entourent
//  sorcier (8) : garde ses distances, disparaît quand on s'approche, lance des orbes lents que le boulet peut briser
import*as T from'three';
export const INFO={6:{m:'e6',w:'dagger',hp:17,sc:.9,mass:2.6,r:.42,v:3.5,c:['#6f8f3a','#4a3522','#86a552']},7:{m:'e7',w:'gaxe',ws:.72,hp:150,sc:1.12,mass:16,r:.72,v:1.75,c:['#5f6d48','#3b2a20','#7b7f86']},8:{m:'e8',w:'staff',hp:62,sc:1,mass:4,r:.5,v:1.7,c:['#7a1a35','#2a1f2c','#d8a040']}};
export function peuples(c){
 const{R,px,snd,ring,flash,burst,zoneAt,anim,hurt,glow,clamp,boom}=c;let orbs=[],bombs=[];const sph=new T.SphereGeometry(1,14,10),bomM=new T.MeshStandardMaterial({color:'#17171a',roughness:.45,metalness:.6}),discG=new T.CircleGeometry(1,32).rotateX(-Math.PI/2);
 const in_=(x,z)=>[clamp(x,-9.2,9.2),clamp(z,-12,4.3)];
 function clear(){orbs=[];bombs=[]}
 function bomb(e){const p=c.hero(),f=e.a.g.position,[x,z]=in_(p.x+p.vx*.5+R(-.7,.7),p.z+p.vz*.5+R(-.7,.7)),g=new T.Group(),b=new T.Mesh(sph,bomM),s=new T.Mesh(sph,glow('#ffb13d',1)),m=new T.Mesh(discG,new T.MeshBasicMaterial({color:'#ff2a1a',transparent:true,opacity:.34,depthWrite:false}));b.scale.setScalar(.24);b.castShadow=true;s.scale.setScalar(.08);s.position.y=.3;g.add(b,s);m.position.set(x,.07,z);c.root().add(g,m);bombs.push({g,s,m,x0:f.x,y0:f.y+1,z0:f.z,x,z,t:0});snd('whoosh',.35,{x:px(f.x),p:1.3})}
 function volley(e,a){const n=c.room()>10?5:3,f=e.a.g.position;for(let i=0;i<n;i++){const t=a+(i-(n-1)/2)*.42,g=new T.Group(),o=new T.Mesh(sph,glow('#5dff8a',.95)),h=new T.Mesh(sph,glow('#1fae55',.35));o.scale.setScalar(.17);h.scale.setScalar(.36);g.add(o,h);g.position.set(f.x+Math.sin(t)*.7,1.15,f.z+Math.cos(t)*.7);c.root().add(g);orbs.push({g,h,vx:Math.sin(t)*4.4,vz:Math.cos(t)*4.4,l:4.2})}snd('cast',.7,{x:px(f.x),p:1.15})}
 function blink(e){const b=e.b.position,p=c.hero();burst(b.x,1,b.z,['#5dff8a','#7a1a35','#2a1f2c'],12,4,.14);ring(b.x,b.z,1.6,'#5dff8a');for(let i=0;i<14;i++){const a=R(0,6.28),r=R(5.5,8),[x,z]=in_(p.x+Math.sin(a)*r,p.z+Math.cos(a)*r);if(Math.hypot(x-p.x,z-p.z)>4.6&&c.free(x,z,.5,.2)){b.x=x;b.z=z;break}}e.b.velocity.set(0,0,0);flash(b.x,1.1,b.z,1.1,'#5dff8a');snd('magic',.5,{x:px(b.x),p:.7});e.bk=R(3.4,5);e.st=.35}
 // renvoie 1 quand il s'occupe lui-même de son tour
 function step(e,b,ux,uz,d,dt){if(e.k<6)return 0;const x=b.position.x,z=b.position.z,rg=e.rg>0?1.45:1,go=(vx,vz,k=8)=>{const q=1-Math.exp(-k*dt);b.velocity.x+=(vx-b.velocity.x)*q;b.velocity.z+=(vz-b.velocity.z)*q};e.rg=(e.rg||0)-dt;e.at2=(e.at2??R(1.2,3))-dt*rg;e.f=Math.atan2(ux,uz);const a=e.f;
  if(e.hop>0){e.hop-=dt;return 1}if(e.st>0){go(0,0);return 1}
  const sl=(e.cl>0?.5:1)*rg;
  if(e.k==6){e.hc=(e.hc||0)-dt;if(e.hc<=0)for(const B of c.balls){if(!B.on)continue;const q=B.b.position,v=B.b.velocity,rx=x-q.x,rz=z-q.z,l=Math.hypot(rx,rz),s=Math.hypot(v.x,v.z);if(l<2.6&&s>8&&(rx*v.x+rz*v.z)/(l*s||1)>.55){e.hc=R(2.2,3.4);if(Math.random()<.55){const g=v.x*rz-v.z*rx>0?-1:1,nx=v.z/s*g,nz=-v.x/s*g;b.velocity.x=nx*7.5;b.velocity.z=nz*7.5;e.hop=.3;anim(e.a,'Jump_Full_Short',{once:1,re:1,f:1,lk:.3,ts:2.4});c.puff(x,z);return 1}}}
   if(e.at2<0&&d>3.4&&d<9.5&&!c.open()){bomb(e);anim(e.a,'Throw',{once:1,re:1,f:1,lk:.6,ts:1.5});e.at2=R(3.2,5.2);e.st=.45;return 1}
   if(d<1&&e.t<0){e.t=1.5;anim(e.a,'Melee_1H_Attack_Chop',{once:1,re:1,f:1,lk:.35,ts:2});e.stab=.2}
   if(e.stab>0&&(e.stab-=dt)<=0){if(d<1.35)hurt(6*1.09**(c.room()-1));b.velocity.x=-ux*8;b.velocity.z=-uz*8;e.hop=.32;return 1}
   // la bande encercle au lieu de foncer tout droit
   const w=e.sd??=R(-1,1)>0?1:-1,k=d>2.2?.75*Math.sin(c.clock()*1.3+x)*.5+.55*w:0,v=d<.9?0:e.v*sl;go((ux+uz*k)*v,(uz-ux*k)*v);anim(e.a,v?'Running_A':'Idle_A',{ts:1.35});return 1}
  if(e.k==7){e.cr=(e.cr??R(3,5))-dt;if(e.cr<0&&!c.open()){const q=c.en.filter(o=>o!=e&&!o.dead&&!o.up&&o.k!=3&&Math.hypot(o.b.position.x-x,o.b.position.z-z)<7);if(q.length){for(const o of q){o.rg=5;ring(o.b.position.x,o.b.position.z,.9,'#ff4a2a')}e.rg=3;ring(x,z,7,'#ff4a2a',.6);c.shake(.3);snd('golem',.8,{x:px(x),p:1.25});anim(e.a,'Ranged_Magic_Summon',{once:1,re:1,f:1,lk:1,ts:1.3});e.cr=R(9,12);e.st=.9;return 1}e.cr=1.5}
   if(e.at2<0&&d<7.5&&!c.open()&&c.zn()<8){const D=17,n=d<2.4?0:1;if(n)for(const i of[-1,0,1])zoneAt('lin',x,z,8,{a:a+i*.36,w:1.05,T:.95,d:D,e,c:'#ff7a2a'});else zoneAt('disc',x,z,2.7,{T:.75,d:D,e,c:'#ff7a2a'});anim(e.a,'Melee_2H_Slam',{once:1,re:1,f:1,lk:1.15});snd('whoosh',.6,{p:.5,x:px(x)});e.at2=R(3.2,4.6);e.st=1.15;return 1}
   const v=d<1.5?0:e.v*sl;go(ux*v,uz*v,5);anim(e.a,v?'Walking_A':'Idle_A',{ts:1.35*sl});return 1}
  e.bk=(e.bk??1)-dt;if(d<3.3&&e.bk<0&&!c.open()){blink(e);return 1}
  if(e.at2<0&&d<12&&!c.open()){if(c.room()>6&&Math.random()<.35){const p=c.hero();zoneAt('don',p.x,p.z,3.4,{T:1.15,d:13,e,c:'#5dff8a'})}else volley(e,a);anim(e.a,'Ranged_Magic_Raise',{once:1,re:1,f:1,lk:.9});e.at2=R(2.8,4.2);e.st=.8;return 1}
  const v=(d<5?-1:d<8?0:1)*e.v*sl,s=d<8.5?.7*(e.sd??=Math.random()<.5?-1:1):0;go(ux*v+uz*s*e.v,uz*v-ux*s*e.v,5);anim(e.a,Math.abs(v)+Math.abs(s)>.1?'Walking_A':'Idle_A');return 1}
 function tick(dt){const p=c.hero(),mul=1.09**(c.room()-1);
  for(let i=bombs.length;i--;){const s=bombs[i];s.t+=dt;const k=Math.min(1,s.t/.8);s.g.position.set(s.x0+(s.x-s.x0)*k,s.y0*(1-k)+.24+Math.sin(k*Math.PI)*2.4,s.z0+(s.z-s.z0)*k);if(k<1)s.g.rotation.x+=dt*9;s.s.scale.setScalar(.07+.05*Math.sin(s.t*40));s.m.scale.setScalar(1.75*Math.min(1,s.t/1.1));s.m.material.opacity=.3+.2*Math.sin(s.t*(s.t>.8?34:14));if(s.t>1.45){c.root().remove(s.g,s.m);bombs.splice(i,1);boom(s.x,.5,s.z,1.75,8,1);if(Math.hypot(p.x-s.x,p.z-s.z)<1.95)hurt(12*mul)}}
  for(let i=orbs.length;i--;){const o=orbs[i],g=o.g.position;o.l-=dt;const dx=p.x-g.x,dz=p.z-g.z,l=Math.hypot(dx,dz)||1;o.vx+=dx/l*3.2*dt;o.vz+=dz/l*3.2*dt;const s=Math.hypot(o.vx,o.vz);o.vx*=4.4/s;o.vz*=4.4/s;g.x+=o.vx*dt;g.z+=o.vz*dt;o.h.scale.setScalar(.34+.05*Math.sin(o.l*18));let x=0;if(l<.6){hurt(9*mul);x=1}else for(const B of c.balls)if(B.on&&Math.hypot(B.b.position.x-g.x,B.b.position.z-g.z)<B.b.shapes[0].radius+.42)x=2;if(!x&&(o.l<=0||c.block(g.x,g.z)))x=3;if(x){c.root().remove(o.g);orbs.splice(i,1);flash(g.x,g.y,g.z,x==2?.8:.5,'#5dff8a');if(x==2){snd('ice',.4,{x:px(g.x),p:1.3});c.spark(g.x,g.y,g.z)}}}}
 return{step,bomb,tick,clear,n:()=>[orbs.length,bombs.length]}}
