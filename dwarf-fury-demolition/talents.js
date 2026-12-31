// Les compétences qui changent la façon de jouer. N = niveaux de l'arbre (arbre.js), indices :
// 0-2 forme de l'arme (dans armes.js, une seule par partie) · 4 roulade de l'arme, 5 temps mort, 6 bélier, 7 leurre · 8-11 maîtrise de l'arme · 12 riposte, 13 exécution, 14 dos au mur, 15 second souffle
// Les cases 4 et 8 à 11 changent avec l'arme : ce qui touche au coup porté est ici, le reste dans armes.js.
import * as T from 'three';import{eff}from'./arbre.js';
const{hypot,min,max,sin,random}=Math;
export function talents(c){const{N,scene,root,snd,burst,flash,ring,zone,hit,bolt,chill,px,hb}=c;const L=i=>eff(N[i]);
 // flammes amies au sol
 const DG=new T.CircleGeometry(1,20).rotateX(-Math.PI/2);let fl=[];const pool=[];
 const braise=(x,z,r,t,k)=>{let q=fl.find(q=>hypot(q.x-x,q.z-z)<r*.55);if(q){q.t=max(q.t,t);return}const m=pool.pop()||new T.Mesh(DG,new T.MeshBasicMaterial({color:new T.Color('#ff6a1f').multiplyScalar(1.3),transparent:true,opacity:.4,depthWrite:false,blending:T.AdditiveBlending}));m.position.set(x,.06+random()*.02,z);m.scale.setScalar(r);scene.add(m);fl.push({x,z,r,t,k,m,n:0})};
 let dec=null,decT=0,slow=0,rip=0,rip2=0,nb=0,rv=0,vu=new Set(),dash=0,elan=0,elT=0;const saigne=(e,k)=>{e.bu=Math.max(e.bu||0,3);e.sg=min(3,(e.sg||0)+k)};
 const G={L,braise,get tm(){return slow>0?.28:1},get dec(){return dec},get rip(){return rip>0},get slow(){return slow},
  reset(){this.salle();rip=rip2=nb=rv=decT=elan=0},
  salle(){for(const q of fl){scene.remove(q.m);pool.push(q.m)}fl=[];if(dec)scene.remove(dec.g);dec=null;slow=0},
  // une roulade part
  roule(p){vu.clear();dash=.45;if(N[12])rip=1.1;if(N[7]&&!dec&&decT<=0){const g=c.double();g.position.set(p.x,0,p.z);g.rotation.y=c.ang;scene.add(g);dec={g,x:p.x,z:p.z,t:1.7};decT=3.2;snd('magic',.4,{p:.7})}},
  // coup évité de justesse
  juste(){if(!N[5])return;slow=1.2+.5*L(5);ring(hb.position.x,hb.position.z,7,'#8fe6ff',.6);snd('fall',.35,{p:.6});c.voile(1)},
  // ce que devient un coup d'arme. Rend les dégâts
  coup(e,d){const q=e.a.g.position;
   if(rip>0||rip2>0){if(rip>0){rip=0;rip2=.07;c.stop(.08);snd('clang',.6,{p:.7,x:px(q.x)});flash(q.x,1.1,q.z,1.5,'#fff')}d*=1.6+.5*L(12)}
   if(N[14]&&c.hp<c.mhp*.35)d*=1.25+.35*L(14);
   const p=hb.position,w=c.wpn;
   // boulet : quilles, pointes, élan, séisme
   if(w==0){if(N[8]&&!e.up&&e.k!=3){e.prj=.5;e.pjv=new Set([e])}if(N[9])saigne(e,.45*L(9));if(N[10]){elan=min(6,elan+1);elT=1.1;d*=1+.06*L(10)*elan}if(N[11]&&++nb>=6){nb=0;const x=q.x,z=q.z;c.apres(.02,()=>{zone(x,.6,z,2.7,c.dmg()*1.2*L(11),9,'#e0b27a');burst(x,.2,z,['#8b7a66','#5d5146','#b3a48e'],14,7,.26);snd('rock',.8,{x:px(x),p:.75});c.shake(.3)})}}
   // lames : entailles, soif de sang
   else if(w==2){if(N[8])saigne(e,.3*L(8));if(N[9]&&++nb>=12){nb=0;c.heal(c.mhp*.025*L(9));ring(p.x,p.z,1.5,'#ff5a6a',.3)}}
   // arc : plus c'est loin, plus ça fait mal
   else if(w==4&&N[8])d*=1+min(1,hypot(q.x-p.x,q.z-p.z)/11)*.45*L(8);
   if(N[13]&&e.k!=3&&e.hp-d<e.mh*(.12+.06*L(13))&&e.hp-d>0){d=e.hp+1;c.heal(c.mhp*.012);flash(q.x,1.2,q.z,1.1,'#ff3a3a');burst(q.x,1.1,q.z,['#ff5a4a','#7a0f12'],8,6,.16);snd('lame',.6,{p:.8,x:px(q.x)})}
   return d},
  mort(e){const p=e.a.g.position,x=p.x,y=p.y,z=p.z;if(c.wpn!=5)return;if(N[10]&&random()<.4*L(10))c.recharge();
   if(N[11])c.apres(.06,()=>{for(const o of c.en)if(!o.dead&&hypot(o.a.g.position.x-x,o.a.g.position.z-z)<2.6+o.r){const q=o.a.g.position,l=hypot(q.x-x,q.z-z)||1;hit(o,c.dmg()*.4*L(11),(q.x-x)/l*5,3,(q.z-z)/l*5)}burst(x,y+.9,z,['#ffe0b0','#d9d9e0','#8f8f9a'],16,11,.12);snd('clang',.4,{x:px(x),p:1.5,gap:.06})})},
  // on devait mourir : rend vrai si on se relève
  releve(){if(rv>=N[15])return 0;rv++;const p=hb.position;zone(p.x,.8,p.z,5,c.dmg()*3,16,'#ffb02e');flash(p.x,1,p.z,3,'#ffd23a');ring(p.x,p.z,5.5,'#ffd23a',.7);snd('blast',.9);snd('win',.6);c.shake(.6);return 1},
  tick(dt,p,roule){decT-=dt;rip-=dt;rip2-=dt;dash-=dt;if(slow>0&&(slow-=dt)<=0)c.voile(0);
   for(const e of c.en)if(e.gl>0)e.gl-=dt;
   if(elan&&(elT-=dt)<=0)elan=0;
   // quilles : l'ennemi projeté cogne les autres
   if(N[8]&&c.wpn==0)for(const e of c.en)if(e.prj>0){e.prj-=dt;if(e.dead)continue;const q=e.b.position;for(const o of c.en)if(!o.dead&&!o.up&&!e.pjv.has(o)&&hypot(o.b.position.x-q.x,o.b.position.z-q.z)<e.r+o.r+.35){e.pjv.add(o);const X=o.b.position.x-q.x,Z=o.b.position.z-q.z,l=hypot(X,Z)||1;hit(o,c.dmg()*1.1*L(8),X/l*8,4,Z/l*8);snd('knock',.6,{x:px(q.x),p:1.2,gap:.05})}}
   if(roule){if(N[4]&&c.wpn==2){c.taille(p);for(const e of c.en)if(!e.dead&&!vu.has('t'+e.id)&&e.a.g.position.y<1.4&&hypot(e.a.g.position.x-p.x,e.a.g.position.z-p.z)<e.r+1.5){vu.add('t'+e.id);hit(e,c.dmg()*.8*L(4),0,4,0,1);snd('lame',.5,{p:1.3,gap:.03})}}if(N[6])for(const e of c.en)if(!e.dead&&!vu.has(e)&&e.a.g.position.y<1&&hypot(e.a.g.position.x-p.x,e.a.g.position.z-p.z)<e.r+.85){vu.add(e);const v=hb.velocity,l=hypot(v.x,v.z)||1;hit(e,c.dmg()*1.1*L(6),v.x/l*11,6,v.z/l*11);if(!e.dead)e.st=max(e.st||0,.9);else c.rend();c.stop(.05);c.shake(.2);snd('rock',.5,{x:px(p.x)})}}
   if(dec){dec.t-=dt;dec.g.position.y=.04*sin(c.clock*20);if(dec.t<=0){const{x,z,g}=dec;scene.remove(g);dec=null;zone(x,.8,z,2.4,c.dmg()*1.3*L(7),9,'#8fd0ff');burst(x,1,z,['#dff2ff','#8fd0ff','#4a7dff'],16,7,.2);snd('blast',.6,{x:px(x),p:1.25});c.shake(.2)}}
   for(let i=fl.length;i--;){const q=fl[i];q.t-=dt;q.n-=dt;q.m.material.opacity=min(.45,q.t*.6)*(.8+.2*sin(c.clock*17+i));if(random()<dt*9)burst(q.x+(random()-.5)*q.r,.15,q.z+(random()-.5)*q.r,['#ffb13d','#ff6a1f'],1,1.6,.12);if(q.n<=0){q.n=.3;for(const e of c.en)if(!e.dead&&e.a.g.position.y<1&&hypot(e.a.g.position.x-q.x,e.a.g.position.z-q.z)<q.r+e.r){e.bu=max(e.bu||0,2);hit(e,c.dmg()*q.k,0,1,0)}}if(q.t<=0){scene.remove(q.m);pool.push(q.m);fl.splice(i,1)}}}};
 return G}
