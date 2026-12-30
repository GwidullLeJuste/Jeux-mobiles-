// Les armes : boulet (dans game.js), hache boomerang, marteau de tonnerre, canon à barils, scies, grappin, ancre géante.
// Chaque arme lit le joystick droit : u = {on, x, y (direction), q (force 0 à 1)}.
import * as T from 'three';import{finish}from'./style.js';
export const IDS=['ball','axe','ham','can','saw','grp','anc'];
// cartes d'amélioration qui n'ont pas de sens pour l'arme (11 = en double)
export const SANS=[[],[],[11],[],[],[11],[11]];
const {sin,cos,hypot,atan2,min,max,PI}=Math,wrap=a=>atan2(sin(a),cos(a));
export function armes(c){const{scene,G,BX,P,snd,burst,flash,ring,zone,hit,brk,px,chain,shake}=c,pos=new T.Vector3(),_a=new T.Vector3(),_b=new T.Vector3();
 let id=0,was=false,ls={x:0,y:-1,q:1},cd=0,S={};
 // modèle ramené à une taille donnée, centré
 const obj=(k,h,cl)=>{const b=BX[k],o=G[k].scene.clone(),i=new T.Group(),g=new T.Group();o.position.set(-b.c.x,-b.c.y,-b.c.z);i.add(o);i.scale.setScalar(h/max(b.s.x,b.s.y,b.s.z));g.add(i);if(cl)o.traverse(m=>{if(m.isMesh){m.material=m.material.clone();m.material.color.set(cl)}});o.traverse(m=>{if(m.isMesh)m.castShadow=true});g.visible=false;scene.add(g);return g};
 const M={axe:[obj('axB',1.25),obj('axB',1.25)],ham:obj('ham',1.9),can:obj('can',1.25),bar:[0,1,2,3].map(()=>obj('barrel',.72,'#ff5a34')),saw:[0,1,2,3].map(()=>obj('cog',1.05,'#dfe6f2')),anc:obj('anc',2.1),hook:obj('anc',.85,'#ffd08a')},all=Object.values(M).flat();
 // visée au sol, crème pour ne pas la confondre avec les attaques rouges des ennemis
 const am=o=>new T.MeshBasicMaterial({color:'#fff1c4',transparent:true,opacity:o,depthWrite:false}),LG=new T.PlaneGeometry(1,1).rotateX(-PI/2).translate(0,0,.5),line=new T.Mesh(LG,am(.34)),disc=new T.Mesh(new T.CircleGeometry(1,40).rotateX(-PI/2),am(.22)),rim=new T.Mesh(new T.RingGeometry(.9,1,40).rotateX(-PI/2),am(.85));for(const m of[line,disc,rim]){m.visible=false;scene.add(m)}
 const aimLine=(x,z,a,l,w=.5)=>{line.visible=true;line.position.set(x,.1,z);line.rotation.y=a;line.scale.set(w,1,l)},aimDisc=(x,z,r,k=1)=>{disc.visible=rim.visible=true;disc.position.set(x,.1,z);rim.position.set(x,.11,z);disc.scale.setScalar(r*k||.01);rim.scale.setScalar(r)};
 const big=()=>1+.22*P[0],far=()=>1+.17*P[1];
 // coup : tout ce qui est à moins de r du point prend les dégâts ; le bois casse, la pierre vole
 function strike(x,y,z,r,d,fx,fz,wait,o={}){let n=0;for(const e of c.en){if(e.dead||e==o.sauf||(e.wc||0)>c.clock)continue;const q=e.a.g.position;if(hypot(q.x-x,q.z-z)<r+e.r&&Math.abs(q.y+.8-y)<1.5+(o.h||0)){e.wc=c.clock+wait;hit(e,c.dmg()*d,fx,5,fz,1);if(d>1)c.explo(q);n++}}
  let w=0;for(const b of c.bl){if(b.dead||(b.wc||0)>c.clock)continue;const q=b.b.position;if(hypot(q.x-x,q.z-z)<r+.5&&Math.abs(q.y-y)<.75+(o.h||0)){b.wc=c.clock+.28;w=1;n++;if(b.k=='tnt'){b.fu=b.fu||.12;continue}b.pv=(b.pv??(b.k=='stone'?5:1.1))-d;if(b.pv<=0){brk(b);continue}const m=b.k=='stone'?.55:.9;b.b.wakeUp();b.b.velocity.x+=fx*m;b.b.velocity.z+=fz*m;b.b.velocity.y+=1.5;snd(b.k=='stone'?'clang':'knock',.45,{x:px(q.x),gap:.08})}}if(w)c.wake();return n}
 const mur=(x,z,r)=>c.sol.find(q=>hypot(q.x-x,q.z-z)<q.r+r),out=(x,z)=>Math.abs(x)>9.7||z<-13||z>7;
 const spark=(x,y,z,v=.5)=>{snd('clang',v,{x:px(x),p:.85,gap:.1});burst(x,y,z,['#fff2c0','#ffb13d','#ff7a1f'],6,6,.1)};
 const W={
 axe:{reset(){S.l=M.axe.map(m=>({m,st:0,r:0}))},n:()=>P[11]?2:1,
  tick(dt,u,p,rel){const R=7*far();if(u.on){const a=atan2(ls.x,ls.y);for(let i=0;i<this.n();i++)aimLine(p.x,p.z,a+(this.n()>1?(i-.5)*.42:0),R*(.35+.65*ls.q),.42*big())}
   if(rel&&S.l[0].st==0){const n=this.n(),a=atan2(ls.x,ls.y);for(let i=0;i<n;i++){const b=a+(n>1?(i-.5)*.42:0),q=S.l[i];if(q.st)continue;Object.assign(q,{st:1,x:p.x,z:p.z,dx:sin(b),dz:cos(b),t:0,R:R*(.35+.65*ls.q)})}snd('whoosh',.8,{p:.9,gap:0});c.swing('Melee_2H_Attack_Spin')}
   S.l.forEach((q,i)=>{if(!q.st)return;let vx,vz;if(q.st==1){const v=20-9*q.t/q.R;vx=q.dx*v;vz=q.dz*v;q.t+=v*dt;const s=mur(q.x,q.z,.3);if(s||out(q.x,q.z)||q.t>=q.R){if(s){spark(q.x,.9,q.z);c.rico(q.x,q.z)}q.st=2;q.v=6}}else{q.v=min(24,q.v+40*dt);const x=p.x-q.x,z=p.z-q.z,l=hypot(x,z)||1;vx=x/l*q.v;vz=z/l*q.v;if(l<.9){q.st=0;snd('tap',.6);return}}
    q.x+=vx*dt;q.z+=vz*dt;q.r+=19*dt;const l=hypot(vx,vz)||1;if(strike(q.x,.95,q.z,.66*big(),1.4,vx/l*11,vz/l*11,.32))c.shake(.12);pos.set(q.x,.9,q.z)});if(!S.l[0].st)pos.set(p.x,.9,p.z)},
  draw(p,a){S.l.forEach((q,i)=>{q.m.visible=i<this.n();q.m.scale.setScalar(big()**.6);if(q.st){q.m.position.set(q.x,.95,q.z);q.m.rotation.set(PI/2,0,q.r)}else{const b=a-1.1*(i?-1:1);q.m.position.set(p.x+sin(b)*.62,1.05,p.z+cos(b)*.62);q.m.rotation.set(0,a,-.35*(i?-1:1))}})}},
 ham:{reset(){S={ch:0,sw:0}},
  tick(dt,u,p,rel){cd-=dt;if(S.sw>0){S.sw-=dt;if(S.sw<=0){const k=S.k,r=S.r;S.sw=0;c.zone(S.x,.5,S.z,r,0,7+6*k,'#ffd76a');strike(S.x,.6,S.z,r,1.15+2.2*k,ls.x*(5+7*k),ls.y*(5+7*k),0,{h:1.4});c.shake(.25+.35*k);snd('rock',.9,{x:px(S.x),p:.7});snd('blast',.35+.4*k,{x:px(S.x),p:.8});if(k>.95){for(let i=0;i<5;i++){const t=i*1.257;c.bolt(_a.set(S.x,5,S.z).clone(),_b.set(S.x+cos(t)*r*.8,.2,S.z+sin(t)*r*.8).clone())}snd('zap',.6);for(const e of c.en)if(!e.dead&&!e.up&&e.k!=3&&hypot(e.b.position.x-S.x,e.b.position.z-S.z)<r+1)e.st=max(e.st||0,1.3)}}return}
   if(u.on&&cd<=0){S.ch=min(1,S.ch+dt/.95);const d=(1.3+ls.q*2.3)*far();S.r=(1.35+1.5*S.ch)*big();S.x=max(-9.3,min(9.3,p.x+ls.x*d));S.z=max(-12.7,p.z+ls.y*d);aimDisc(S.x,S.z,S.r,S.ch);rim.material.color.set(S.ch>=1?'#ffd23a':'#fff1c4');if(S.ch>=1&&!S.full){S.full=1;snd('magic',.35,{p:1.3})}}
   if(rel&&S.ch>0){S.k=S.ch;S.sw=.15;S.ch=0;S.full=0;cd=.32;c.swing('Melee_2H_Attack_Chop');snd('whoosh',.7,{p:.7,gap:0})}pos.set(S.x??p.x,.6,S.z??p.z)},
  draw(p,a){const m=M.ham;m.visible=true;const k=S.sw>0?1-S.sw/.15:0,l=S.sw>0?-.9+2.5*k:-.35-.75*S.ch;m.position.set(p.x+sin(a)*(S.sw>0?1.1*k+.1:-.15)+cos(a)*.5,1.55+S.ch*.55-(S.sw>0?.7*k:0),p.z+cos(a)*(S.sw>0?1.1*k+.1:-.15)-sin(a)*.5);m.rotation.set(0,a,0);m.rotateX(l);m.scale.setScalar((1+.3*S.ch)*big()**.6)}},
 can:{reset(){S={l:[],a:PI,kk:0}},
  tick(dt,u,p){cd-=dt;S.kk=max(0,S.kk-dt*4);if(u.on){let x=p.x+ls.x*ls.q*9.5*far(),z=p.z+ls.y*ls.q*9.5*far(),y=.4,m=2;for(const e of c.en){if(e.dead)continue;const q=e.a.g.position,d=hypot(q.x-x,q.z-z);if(d<m){m=d;S.sn=q}}if(m<2){x=S.sn.x;z=S.sn.z;y=S.sn.y+.4}x=max(-9.5,min(9.5,x));z=max(-13,min(5,z));const r=1.55*big();aimDisc(x,z,r,max(0,1-max(0,cd)/.85));S.a=atan2(x-p.x,z-p.z);
    if(cd<=0){cd=.85;S.kk=1;const n=P[11]?2:1;for(let i=0;i<n;i++){const o=S.l.length<4&&M.bar.find(b=>!S.l.some(q=>q.m==b));if(!o)break;S.l.push({m:o,x0:p.x+sin(S.a)*.8,z0:p.z+cos(S.a)*.8,x:x+(i?1.4*cos(S.a):0),z:z-(i?1.4*sin(S.a):0),y,t:0,T:.42+hypot(x-p.x,z-p.z)*.034,r})}snd('blast',.45,{p:1.5,gap:0});burst(p.x+sin(S.a),1,p.z+cos(S.a),['#cfc6b8','#ffb13d'],6,4,.18);c.shake(.08)}}
   for(let i=S.l.length;i--;){const q=S.l[i];q.t+=dt;if(q.t<q.T)continue;q.m.visible=false;S.l.splice(i,1);flash(q.x,q.y+.5,q.z,q.r,'#ffb25e');ring(q.x,q.z,q.r*1.1,'#ffb25e');burst(q.x,q.y+.4,q.z,['#fff2a8','#ffb13d','#ff6a1f','#5a4a40'],14,8,.22);snd('boom',.6,{x:px(q.x),p:1.15});c.shake(.22);const l=hypot(q.x-q.x0,q.z-q.z0)||1;strike(q.x,q.y+.5,q.z,q.r,1.55,(q.x-q.x0)/l*7,(q.z-q.z0)/l*7,0,{h:.7});pos.set(q.x,.5,q.z)}},
  draw(p,a){const m=M.can;if(!ls.on)S.a+=wrap(a-S.a)*.15;m.visible=true;const k=S.kk*.28;m.position.set(p.x+sin(S.a)*(.62-k)+cos(S.a)*.42,.62,p.z+cos(S.a)*(.62-k)-sin(S.a)*.42);m.rotation.set(0,S.a,0);for(const q of S.l){const k=q.t/q.T;q.m.visible=true;q.m.position.set(q.x0+(q.x-q.x0)*k,1+(q.y-1)*k+sin(k*PI)*(1.6+q.T*2.6),q.z0+(q.z-q.z0)*k);q.m.rotation.set(q.t*9,S.a,0)}}},
 saw:{reset(){S={a:0,r:1.5}},n:()=>P[11]?4:3,
  tick(dt,u,p){const R=u.on?1.5+ls.q*2.5*far():1.55;S.r+=(R-S.r)*(1-Math.exp(-7*dt));S.a+=dt*(5.4-S.r*.45);const n=this.n(),v=6;S.p=[];for(let i=0;i<n;i++){const t=S.a+i*2*PI/n,x=p.x+sin(t)*S.r,z=p.z+cos(t)*S.r;S.p.push([x,z]);strike(x,.75,z,.42*big(),.62,cos(t)*v,-sin(t)*v,.26);if(mur(x,z,.35)&&!((S.sp||0)>c.clock)){S.sp=c.clock+.18;spark(x,.7,z,.22);c.rico(x,z)}}if(u.on&&!((S.ws||0)>c.clock)){S.ws=c.clock+.36;snd('whoosh',.22,{p:1.5,gap:.2})}pos.set(S.p[0][0],.7,S.p[0][1])},
  draw(p){M.saw.forEach((m,i)=>{const q=S.p&&S.p[i],t=S.a+i*2*PI/this.n();m.visible=i<this.n();m.position.set(q?p.x+sin(t)*S.r:p.x+sin(t)*1.5,.75,q?p.z+cos(t)*S.r:p.z+cos(t)*1.5);m.rotation.set(0,c.clock*16,0);m.scale.setScalar(big()**.8)})}},
 grp:{reset(){S={st:0}},
  tick(dt,u,p,rel){const R=8.5*far();cd-=dt;
   if(S.st==0){if(u.on)aimLine(p.x,p.z,atan2(ls.x,ls.y),R*(.4+.6*ls.q),.3);if(rel&&cd<=0){S={st:1,x:p.x,z:p.z,dx:ls.x,dz:ls.y,t:0,R:R*(.4+.6*ls.q)};snd('chain',.6);snd('whoosh',.6,{p:1.2,gap:0});c.swing('Melee_1H_Attack_Chop')}}
   else if(S.st==1){const v=26;S.x+=S.dx*v*dt;S.z+=S.dz*v*dt;S.t+=v*dt;const e=c.en.find(e=>!e.dead&&hypot(e.a.g.position.x-S.x,e.a.g.position.z-S.z)<e.r+.55*big()&&e.a.g.position.y<2.6);if(e){if(e.k==3||e.up){hit(e,c.dmg()*(e.up?3:2.4),S.dx*8,5,S.dz*8,1);S.st=3;c.shake(.15)}else{S.st=2;S.e=e;S.a=atan2(S.x-p.x,S.z-p.z);S.w=0;S.r=hypot(S.x-p.x,S.z-p.z);S.t=0;S.mv=0;e.cg=null;snd('clang',.6,{p:1.3});snd('chain',.5)}}
    else{const n=strike(S.x,.9,S.z,.4*big(),1.3,S.dx*9,S.dz*9,.3),s=mur(S.x,S.z,.25);if(s)spark(S.x,.9,S.z);if(n||s||S.t>S.R||out(S.x,S.z))S.st=3}}
   else if(S.st==2){const e=S.e;S.t+=dt;if(e.dead){S.st=3;return}const R=2.7*far();S.r+=(R-S.r)*(1-Math.exp(-9*dt));if(u.on){S.mv=1;const d=wrap(atan2(ls.x,ls.y)-S.a);S.w+=(max(-9,min(9,d*11))-S.w)*(1-Math.exp(-7*dt))}else S.w*=Math.exp(-2*dt);S.a+=S.w*dt;S.x=max(-9.4,min(9.4,p.x+sin(S.a)*S.r));S.z=max(-12.6,p.z+cos(S.a)*S.r);this.hold(e);const v=Math.abs(S.w)*S.r;if(v>5){const s=Math.sign(S.w);if(strike(S.x,.9,S.z,.7*big(),.5+v*.075,cos(S.a)*s*11,-sin(S.a)*s*11,.35,{sauf:e})){hit(e,c.dmg()*.4,0,0,0);c.shake(.16)}}if(mur(S.x,S.z,.4)&&v>6&&!((S.sp||0)>c.clock)){S.sp=c.clock+.4;spark(S.x,.9,S.z);c.rico(S.x,S.z);S.w*=-.5;hit(e,c.dmg()*.8,0,0,0)}
    if(rel&&S.mv||S.t>4.5){const v=S.w*S.r,tx=cos(S.a)*v+ls.x*9,tz=-sin(S.a)*v+ls.y*9,l=hypot(tx,tz)||1;Object.assign(S,{st:4,dx:tx/l,dz:tz/l,t:0});snd('whoosh',.8,{p:.8,gap:0})}}
   else if(S.st==4){const e=S.e;S.t+=dt;if(!e.dead){S.x=max(-9.4,min(9.4,S.x+S.dx*19*dt));S.z=max(-12.6,min(4.8,S.z+S.dz*19*dt));this.hold(e);const n=strike(S.x,.9,S.z,.95*big(),2.5,S.dx*12,S.dz*12,.4,{sauf:e});if(n||S.t>.42||mur(S.x,S.z,.4)){hit(e,c.dmg()*3.4,S.dx*7,6,S.dz*7,1);ring(S.x,S.z,1.5,'#ffd08a');c.shake(.25);snd('rock',.5,{x:px(S.x)});S.st=3}}else S.st=3}
   else{const x=p.x-S.x,z=p.z-S.z,l=hypot(x,z);if(l<1){S={st:0};cd=.12}else{const v=min(l,30*dt);S.x+=x/l*v;S.z+=z/l*v}}
   pos.set(S.st?S.x:p.x,.9,S.st?S.z:p.z)},
  hold(e){e.b.position.x=S.x;e.b.position.z=S.z;e.b.velocity.x=e.b.velocity.z=0;e.st=max(e.st||0,.15)},
  draw(p,a){const m=M.hook;m.visible=true;m.scale.setScalar(big()**.6);if(S.st){m.position.set(S.x,1,S.z);m.rotation.set(PI/2,0,0);m.rotation.z=-atan2(S.x-p.x,S.z-p.z);if(S.st!=4)chain(_a.set(p.x+sin(a)*.4,1.1,p.z+cos(a)*.4),_b.set(S.x,1,S.z))}else{const b=a-1.1;m.position.set(p.x+sin(b)*.65,.95,p.z+cos(b)*.65);m.rotation.set(0,a,PI)}}},
 anc:{reset(){S={a:PI*.6,w:0,r:2}},
  tick(dt,u,p){const R=u.on?(2.9+ls.q*1.7)*far():2;S.r+=(R-S.r)*(1-Math.exp(-(u.on?3:2)*dt));if(u.on){const d=wrap(atan2(ls.x,ls.y)-S.a),t=max(-1,min(1,d*2.2));S.w+=(t*(4.6+.5*P[3])-S.w)*(1-Math.exp(-2.6*dt))}else S.w*=Math.exp(-2.2*dt);S.a+=S.w*dt;const x=p.x+sin(S.a)*S.r,z=p.z+cos(S.a)*S.r,v=Math.abs(S.w)*S.r,s=Math.sign(S.w);S.x=x;S.z=z;pos.set(x,.8,z);
   if(v>3.2){const h=strike(x,1,z,1.05*big(),.9+v*.17,cos(S.a)*s*(6+v*.6),-sin(S.a)*s*(6+v*.6),.5,{h:.6});if(h){c.shake(.28);c.stop(.045);snd('rock',.6,{x:px(x),p:.7,gap:.1})}for(const k of[.45,.72])strike(p.x+sin(S.a)*S.r*k,1,p.z+cos(S.a)*S.r*k,.3,.4,cos(S.a)*s*5,-sin(S.a)*s*5,.5);if(!((S.ws||0)>c.clock)){S.ws=c.clock+.42;snd('whoosh',min(.8,v*.06),{p:.5,x:px(x)})}if(Math.random()<dt*20)burst(x,.1,z,['#d9cbb4','#b3a48e'],1,2,.14)}
   const q=mur(x,z,.5);if(q&&v>2){spark(x,1,z,.8);c.rico(x,z);c.shake(.3);const g=wrap(atan2(q.x-p.x,q.z-p.z)-S.a);S.w=-(Math.sign(g)||1)*2.2;S.a-=(Math.sign(g)||1)*.06}},
  draw(p,a){const m=M.anc;m.visible=true;const x=p.x+sin(S.a)*S.r,z=p.z+cos(S.a)*S.r;m.position.set(x,.75,z);m.rotation.set(0,S.a+PI/2,0);m.rotateZ(1.15);m.scale.setScalar(big());chain(_a.set(p.x+sin(a)*.4,1.1,p.z+cos(a)*.4),_b.set(p.x+sin(S.a)*(S.r-.55),1,p.z+cos(S.a)*(S.r-.55)))}}};
 return{pos,skin(i){for(const m of all)if(!M.bar.includes(m))finish(m,i)},get id(){return id},get s(){return S},
  set(i){id=i;for(const m of all)m.visible=false;line.visible=disc.visible=rim.visible=false;was=false;cd=0;S={};if(i)W[IDS[i]].reset()},
  // une nouvelle salle : l'arme revient en main
  clear(){if(id){for(const m of M.bar)m.visible=false;W[IDS[id]].reset();was=false;cd=0}},
  tick(dt,u,p){line.visible=disc.visible=rim.visible=false;if(!id)return;if(u.on){const q=u.q||1;ls={x:u.x/q,y:u.y/q,q:min(1,q),on:1}}else ls.on=0;W[IDS[id]].tick(dt,u,p,was&&!u.on);was=u.on},
  lift(){was=false},
  draw(p,a){if(id)W[IDS[id]].draw(p,a)}}}
