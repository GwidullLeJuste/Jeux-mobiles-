// Les compétences qui changent la façon de jouer. N = niveaux de l'arbre (arbre.js), indices :
// 0-2 forme de l'arme (dans armes.js, une seule par partie) · 4 leurre, 5 temps mort, 6 bélier, 7 sillage · 8 flamme, 9 gel, 10 foudre, 11 choc thermique · 12 riposte, 13 exécution, 14 dos au mur, 15 second souffle
import * as T from 'three';import{eff}from'./arbre.js';
const{hypot,min,max,sin,random}=Math;
export function talents(c){const{N,scene,root,snd,burst,flash,ring,zone,hit,bolt,chill,px,hb}=c;const L=i=>eff(N[i]);
 // flammes amies au sol
 const DG=new T.CircleGeometry(1,20).rotateX(-Math.PI/2);let fl=[];const pool=[];
 const braise=(x,z,r,t,k)=>{let q=fl.find(q=>hypot(q.x-x,q.z-z)<r*.55);if(q){q.t=max(q.t,t);return}const m=pool.pop()||new T.Mesh(DG,new T.MeshBasicMaterial({color:new T.Color('#ff6a1f').multiplyScalar(1.3),transparent:true,opacity:.4,depthWrite:false,blending:T.AdditiveBlending}));m.position.set(x,.06+random()*.02,z);m.scale.setScalar(r);scene.add(m);fl.push({x,z,r,t,k,m,n:0})};
 let dec=null,decT=0,slow=0,rip=0,rip2=0,nb=0,rv=0,vu=new Set(),dash=0;
 const G={L,braise,get tm(){return slow>0?.28:1},get dec(){return dec},get rip(){return rip>0},get slow(){return slow},
  reset(){this.salle();rip=rip2=nb=rv=decT=0},
  salle(){for(const q of fl){scene.remove(q.m);pool.push(q.m)}fl=[];if(dec)scene.remove(dec.g);dec=null;slow=0},
  // une roulade part
  roule(p){vu.clear();dash=.45;if(N[12])rip=1.1;if(N[4]&&!dec&&decT<=0){const g=c.double();g.position.set(p.x,0,p.z);g.rotation.y=c.ang;scene.add(g);dec={g,x:p.x,z:p.z,t:1.7};decT=3.2;snd('magic',.4,{p:.7})}},
  // coup évité de justesse
  juste(){if(!N[5])return;slow=1.2+.5*L(5);ring(hb.position.x,hb.position.z,7,'#8fe6ff',.6);snd('fall',.35,{p:.6});c.voile(1)},
  // ce que devient un coup d'arme. Rend les dégâts
  coup(e,d){const q=e.a.g.position;
   if(rip>0||rip2>0){if(rip>0){rip=0;rip2=.07;c.stop(.08);snd('clang',.6,{p:.7,x:px(q.x)});flash(q.x,1.1,q.z,1.5,'#fff')}d*=1.6+.5*L(12)}
   if(N[14]&&c.hp<c.mhp*.35)d*=1.25+.35*L(14);
   const gele=e.cl>0&&e.gl>0,brule=e.bu>0;if(N[8])e.bu=max(e.bu||0,3);
   if(N[9]&&!e.up){e.fr=(e.fr||0)+1;if(e.fr>=4){e.fr=0;const t=(e.k==3?.6:1.3)*(.7+.3*L(9));e.st=max(e.st||0,t);e.gl=t;chill(e,t+.6);burst(q.x,1,q.z,['#e8f8ff','#9fe4ff'],9,4,.16);snd('ice',.5,{x:px(q.x)})}else chill(e,.8)}
   if(N[11]&&gele&&(brule||N[8])){e.gl=0;e.bu=0;const x=q.x,z=q.z;c.apres(.03,()=>{zone(x,.9,z,2.3,c.dmg()*1.6*L(11),10,'#ffd0ff');burst(x,1,z,['#e8f8ff','#ffb13d','#ff6a1f'],16,8,.2);snd('blast',.6,{x:px(x),p:1.2});c.shake(.25)})}
   if(N[10]&&++nb>=5){nb=0;const vu=new Set([e]);let f=q.clone().setY(q.y+1),a=e;for(let i=0;i<2+N[10];i++){let b=null,m=5;for(const o of c.en)if(!o.dead&&!vu.has(o)){const l=o.a.g.position.distanceTo(f);if(l<m){m=l;b=o}}if(!b)break;vu.add(b);const t=b.a.g.position.clone();t.y+=1;bolt(f,t);const v=b;c.apres(.05*(i+1),()=>!v.dead&&hit(v,c.dmg()*.7*L(10),0,4,0));f=t}snd('zap',.45,{x:px(q.x)})}
   if(N[13]&&e.k!=3&&e.hp-d<e.mh*(.12+.06*L(13))&&e.hp-d>0){d=e.hp+1;c.heal(c.mhp*.012);flash(q.x,1.2,q.z,1.1,'#ff3a3a');burst(q.x,1.1,q.z,['#ff5a4a','#7a0f12'],8,6,.16);snd('lame',.6,{p:.8,x:px(q.x)})}
   return d},
  mort(e){const p=e.a.g.position;if(N[8]&&e.bu>0)for(const o of c.en)if(!o.dead&&o!=e&&hypot(o.a.g.position.x-p.x,o.a.g.position.z-p.z)<2.4+.4*L(8)){o.bu=3;burst(o.a.g.position.x,1,o.a.g.position.z,['#ffb13d','#ff6a1f'],4,3,.14)}},
  // on devait mourir : rend vrai si on se relève
  releve(){if(rv>=N[15])return 0;rv++;const p=hb.position;zone(p.x,.8,p.z,5,c.dmg()*3,16,'#ffb02e');flash(p.x,1,p.z,3,'#ffd23a');ring(p.x,p.z,5.5,'#ffd23a',.7);snd('blast',.9);snd('win',.6);c.shake(.6);return 1},
  tick(dt,p,roule){decT-=dt;rip-=dt;rip2-=dt;dash-=dt;if(slow>0&&(slow-=dt)<=0)c.voile(0);
   for(const e of c.en)if(e.gl>0)e.gl-=dt;
   if(roule){if(N[7])braise(p.x,p.z,.75,1.8+.5*L(7),.32*L(7));if(N[6])for(const e of c.en)if(!e.dead&&!vu.has(e)&&e.a.g.position.y<1&&hypot(e.a.g.position.x-p.x,e.a.g.position.z-p.z)<e.r+.85){vu.add(e);const v=hb.velocity,l=hypot(v.x,v.z)||1;hit(e,c.dmg()*1.1*L(6),v.x/l*11,6,v.z/l*11);if(!e.dead)e.st=max(e.st||0,.9);else c.rend();c.stop(.05);c.shake(.2);snd('rock',.5,{x:px(p.x)})}}
   if(dec){dec.t-=dt;dec.g.position.y=.04*sin(c.clock*20);if(dec.t<=0){const{x,z,g}=dec;scene.remove(g);dec=null;zone(x,.8,z,2.4,c.dmg()*1.3*L(4),9,'#8fd0ff');burst(x,1,z,['#dff2ff','#8fd0ff','#4a7dff'],16,7,.2);snd('blast',.6,{x:px(x),p:1.25});c.shake(.2)}}
   for(let i=fl.length;i--;){const q=fl[i];q.t-=dt;q.n-=dt;q.m.material.opacity=min(.45,q.t*.6)*(.8+.2*sin(c.clock*17+i));if(random()<dt*9)burst(q.x+(random()-.5)*q.r,.15,q.z+(random()-.5)*q.r,['#ffb13d','#ff6a1f'],1,1.6,.12);if(q.n<=0){q.n=.3;for(const e of c.en)if(!e.dead&&e.a.g.position.y<1&&hypot(e.a.g.position.x-q.x,e.a.g.position.z-q.z)<q.r+e.r){e.bu=max(e.bu||0,2);hit(e,c.dmg()*q.k,0,1,0)}}if(q.t<=0){scene.remove(q.m);pool.push(q.m);fl.splice(i,1)}}}};
 return G}
