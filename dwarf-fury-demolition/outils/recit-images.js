// Affiche de l'écran de chargement. Changer PERSOS puis relancer : node affiche.js sortie.png largeur hauteur
const http=require('http'),fs=require('fs'),{chromium}=require('playwright');const SP='/tmp/claude-0/-home-claude/d0cac01e-2aed-5d0f-b655-2f97c127e4f3/scratchpad';const [,,out,W=1600,H=760]=process.argv;
const U='g/bs/UAL1.glb',MM='jeu/assets/m/rig-medium-combat-melee.glb';
const MV='jeu/assets/m/rig-medium-movement-basic.glb',LG='jeu/assets/m/rig-large-combat-melee.glb';
const MG='jeu/assets/m/rig-medium-general.glb',J_='jeu/assets/m/h-',H_=(f,h,x,z,r,c,t,a,o={})=>({f:J_+f+'.glb',h,x,z,r,c,t,a,...o});
// les quatre images de l'histoire : node recit.js sortie.png largeur hauteur scène(1-4)
const PERSOS=[0,
 [H_('nain',2.15,0,0,.25,'^Idle_B',.4,MG,{hero:1})],
 [H_('nain',2.3,-1.7,1.9,1.5,'Melee_1H_Attack_Slice_Horizontal',.45,MM,{hero:1})],
 [H_('nain',2.15,-1.3,4.6,2.95,'Melee_2H_Idle',.3,MM,{hero:1})],
 [H_('nain',1.9,-1.4,4.4,2.75,'Melee_2H_Idle',.3,MM,{hero:1}),H_('barbare',2.5,-5.75,-3.1,.3,'Melee_Unarmed_Idle',.3,MM),H_('mage',2.4,-2.85,-3.1,.15,'^Idle_B',.2,MG),H_('roi',2.35,0,-3.1,0,'^Idle_A',.3,MG),H_('samourai',2.4,2.85,-3.1,-.15,'^Idle_A',.6,MG),H_('druidesse',2.4,5.75,-3.1,-.3,'^Idle_B',.7,MG)],
 // l'évasion : 5 la forteresse s'écroule, 6 tous dehors au matin, 7 une autre au loin
 [H_('nain',2.15,-1.3,4.6,2.95,'Melee_2H_Idle',.3,MM,{hero:1})],
 [H_('nain',2.1,-.2,4.2,.1,'^Idle_B',.4,MG,{hero:1}),H_('barbare',2.7,-4.7,1.4,.35,'^Idle_A',.3,MG),H_('mage',2.5,-2.7,2.2,.2,'^Idle_B',.2,MG),H_('roi',2.5,3.3,2,-.15,'^Idle_A',.3,MG),H_('samourai',2.5,5.1,1.2,-.3,'^Idle_A',.6,MG),H_('druidesse',2.5,1.6,1,-.1,'^Idle_B',.7,MG)],
 [H_('nain',1.9,-2.6,5.2,2.8,'Melee_2H_Idle',.3,MM,{hero:1})]][+process.argv[5]];
const html=`<body style="margin:0;background:#000"><script type=importmap>{"imports":{"three":"/three/build/three.module.js","three/addons/":"/three/examples/jsm/"}}</script><script type=module>
import*as T from'three';import{GLTFLoader}from'three/addons/loaders/GLTFLoader.js';import{MeshoptDecoder}from'three/addons/libs/meshopt_decoder.module.js';import{RoomEnvironment}from'three/addons/environments/RoomEnvironment.js';import{EffectComposer}from'three/addons/postprocessing/EffectComposer.js';import{RenderPass}from'three/addons/postprocessing/RenderPass.js';import{UnrealBloomPass}from'three/addons/postprocessing/UnrealBloomPass.js';import{OutputPass}from'three/addons/postprocessing/OutputPass.js';
const SC=${+process.argv[5]},P=${JSON.stringify(PERSOS)},W=${+W},H=${+H};let sd=7;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647,R=(a,b)=>a+rn()*(b-a);
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(W,H);document.body.append(r.domElement);r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.25;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
const sc=new T.Scene(),cam=new T.PerspectiveCamera(33,W/H,.1,200);cam.position.set(-.3,1.25,12.6);cam.lookAt(.1,3.1,0);
sc.environment=new T.PMREMGenerator(r).fromScene(new RoomEnvironment(),.04).texture;sc.environmentIntensity=.07;sc.fog=new T.Fog('#1d262e',9,31);
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t};
sc.background=cv(1600,760,x=>{const g=x.createLinearGradient(0,0,0,760);g.addColorStop(0,'#070a10');g.addColorStop(.45,'#1a2430');g.addColorStop(.72,'#3a4146');x.fillStyle=g;x.fillRect(0,0,1600,760);for(let i=0;i<260;i++){const X=R(0,1600),Y=R(0,470),q=R(60,210),k=x.createRadialGradient(X,Y,0,X,Y,q);k.addColorStop(0,i%3?'#05080d1c':'#8fa2b40d');k.addColorStop(1,'#0000');x.fillStyle=k;x.fillRect(0,0,1600,760)}if(SC!=3)return;const m=x.createRadialGradient(1180,150,8,1180,150,330);m.addColorStop(0,'#dfe8ee90');m.addColorStop(.12,'#9fb2c03a');m.addColorStop(1,'#0000');x.fillStyle=m;x.fillRect(0,0,1600,760)});
const L=new GLTFLoader();L.setMeshoptDecoder(MeshoptDecoder);const C={},G=async f=>C[f]??=await L.loadAsync('/m/'+f);
const sun=new T.DirectionalLight('#a9c4dc',2.3);sun.position.set(9,12,-3);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);sun.shadow.normalBias=.03;sun.shadow.radius=4;Object.assign(sun.shadow.camera,{left:-14,right:14,top:12,bottom:-6,far:50});sc.add(sun);
for(const[x,c,i]of[[1.5,'#ff7a30',2.6],[-10,'#6f92b4',1.1]]){const d=new T.DirectionalLight(c,i);d.position.set(x,5,-9);sc.add(d)}
const FT=await new T.TextureLoader().loadAsync('/m/jeu/assets/tex/stone.jpg');FT.wrapS=FT.wrapT=T.RepeatWrapping;FT.repeat.set(16,10);FT.colorSpace=T.SRGBColorSpace;FT.anisotropy=16;const fl=new T.Mesh(new T.PlaneGeometry(200,120).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:'#3c4042',roughness:.95,map:FT,bumpMap:FT,bumpScale:1}));fl.receiveShadow=true;sc.add(fl);
const sh=o=>o.traverse(k=>{if(k.isMesh){k.castShadow=k.receiveShadow=true;k.frustumCulled=false;for(const M of[k.material].flat())if(M.transparent){M.transparent=false;M.alphaTest=.4;M.depthWrite=true}}});
const bx=o=>{const b=new T.Box3(),v=new T.Vector3();o.updateMatrixWorld(true);o.traverse(k=>{if(k.isMesh){const p=k.geometry.attributes.position;for(let n=0;n<p.count;n+=3){k.getVertexPosition(n,v);v.applyMatrix4(k.matrixWorld);b.expandByPoint(v)}}});return b};
window.err=[];let hand=new T.Vector3(-1,2,3);
for(const p of P)try{const g=await L.loadAsync('/m/'+p.f),o=g.scene;sh(o);const b0=bx(o),s=p.h/(b0.max.y-b0.min.y);let an=g.animations;if(p.a)an=(await L.loadAsync('/m/'+p.a)).animations.map(c=>{if(!p.hero)c.tracks=c.tracks.filter(t=>!/\\.position$/.test(t.name)||/^hips\\./.test(t.name));return c});
 if(p.c){const cl=an.find(a=>new RegExp(p.c).test(a.name));if(!cl)err.push(p.f+' '+an.map(a=>a.name));else{const m=new T.AnimationMixer(o);m.clipAction(cl).play();m.update(p.t*cl.duration)}}
 if(p.col)o.traverse(k=>{if(k.isMesh)k.material.color.set(p.col)});const b=bx(o),q=new T.Group();o.position.y-=b.min.y;q.add(o);q.scale.setScalar(s);q.position.set(p.x,0,p.z);q.rotation.y=p.r;sc.add(q);q.updateMatrixWorld(true);
 if(p.hero){const n=[];o.traverse(k=>{if(/handslot/.test(k.name))n.push(k)});n.find(k=>/r$/.test(k.name)).getWorldPosition(hand)}
 if(p.mage){let k;o.traverse(z=>{if(z.name=='hand_l')k=z});const v=new T.Vector3();k.getWorldPosition(v);v.x+=.25;v.z+=.35;const m=new T.Mesh(new T.SphereGeometry(.15,24,16),new T.MeshBasicMaterial({color:new T.Color(1.1,.45,2.6)}));m.position.copy(v);sc.add(m);const l=new T.PointLight('#9a5cff',26,7);l.position.copy(v);sc.add(l);glow(v,2.2,'#a06bff',.85)}
}catch(e){err.push(p.f+' '+e)}
function glow(v,s,c,a){const t=cv(128,128,x=>{const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#fff');g.addColorStop(.3,'#ffffff66');g.addColorStop(1,'#fff0');x.fillStyle=g;x.fillRect(0,0,128,128)});const m=new T.Sprite(new T.SpriteMaterial({map:t,color:c,blending:T.AdditiveBlending,transparent:true,opacity:a,depthWrite:false,fog:false}));m.position.copy(v);m.scale.setScalar(s);sc.add(m)}
// forteresse qui s'écroule
const st=await new T.TextureLoader().loadAsync('/m/jeu/assets/tex/stone.jpg');st.wrapS=st.wrapT=T.RepeatWrapping;st.colorSpace=T.SRGBColorSpace;st.anisotropy=8;const seen=new Map();
const stone=o=>o.traverse(k=>{if(!k.isMesh)return;let m=seen.get(k.material);if(!m){m=k.material.clone();m.color.set('#8d959b');m.roughness=.92;m.metalness=0;m.onBeforeCompile=s=>{s.uniforms.uS={value:st};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\\nvarying vec3 vO;varying vec3 vN;').replace('#include <begin_vertex>','#include <begin_vertex>\\nvO=position;vN=normal;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\\nuniform sampler2D uS;varying vec3 vO;varying vec3 vN;').replace('#include <color_fragment>','#include <color_fragment>\\nvec3 a=pow(abs(normalize(vN)),vec3(4.));a/=a.x+a.y+a.z;vec3 t=texture2D(uS,vO.zy*.3).rgb*a.x+texture2D(uS,vO.xz*.3).rgb*a.y+texture2D(uS,vO.xy*.3).rgb*a.z;float l=dot(t,vec3(.33));diffuseColor.rgb*=clamp(.45+l*2.3,.4,1.5);')};seen.set(k.material,m)}k.material=m});
const put=async(f,x,y,z,s,rx=0,ry=0,rz=0)=>{const o=(await G(f)).scene.clone();sh(o);if(!/banner|barrel/.test(f))stone(o);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.scale.setScalar(s);sc.add(o);return o};const J='jeu/assets/m/';
// fumée, étincelles
const sm=cv(256,256,x=>{for(let i=0;i<60;i++){const a=R(0,6.28),d=R(0,70),q=R(20,52),g=x.createRadialGradient(128+Math.cos(a)*d,128+Math.sin(a)*d,0,128+Math.cos(a)*d,128+Math.sin(a)*d,q);g.addColorStop(0,'#ffffff30');g.addColorStop(1,'#fff0');x.fillStyle=g;x.fillRect(0,0,256,256)}});

const V=(x,y,z)=>new T.Vector3(x,y,z),blg=(await G('jeu/assets/m/boulet.glb')).scene,mk=(await G('jeu/assets/m/maillon.glb')).scene;sh(blg);sh(mk);
const ball=(p,s,r=[.5,.4,1.1])=>{const o=blg.clone();o.position.copy(p);o.scale.setScalar(s);o.rotation.set(...r);sc.add(o)};
const chain=(...pt)=>{const cu=new T.CatmullRomCurve3(pt),n=Math.round(cu.getLength()/.215);for(let i=0;i<=n;i++){const t=i/n,o=mk.clone(),q=new T.Group();q.position.copy(cu.getPointAt(t));q.quaternion.setFromUnitVectors(V(1,0,0),cu.getTangentAt(t));o.rotation.x=i%2?1.57:0;o.scale.setScalar(.15);q.add(o);sc.add(q)}};
const iron=new T.MeshStandardMaterial({color:'#4a4f57',roughness:.45,metalness:.75}),rod=(a,b,r=.055)=>{const l=a.distanceTo(b),m=new T.Mesh(new T.CylinderGeometry(r,r,l,14),iron);m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize());m.castShadow=m.receiveShadow=true;sc.add(m);return m};
const bars=(x0,x1,z,h,st=.42)=>{for(let x=x0;x<=x1+.01;x+=st)rod(V(x,0,z),V(x,h,z));for(const y of[.35,h*.55,h-.1])rod(V(x0,y,z),V(x1,y,z),.045)};
const point=(x,y,z,c,i,d,sh_)=>{const l=new T.PointLight(c,i,d,1.8);l.position.set(x,y,z);l.castShadow=!!sh_;if(sh_){l.shadow.mapSize.set(1024,1024);l.shadow.normalBias=.04}sc.add(l);return l};
const torch=async(x,y,z,i=60)=>{await put(J+'torch-mounted.glb',x,y,z,1);point(x,y+.6,z+.7,'#ff8a3a',i,14);glow(V(x,y+.62,z+.4),1.5,'#ff9a45',.9)};
const smoke=(n,x0,x1,y1,z0,z1,cs,o1=.5)=>{for(let i=0;i<n;i++){const m=new T.Sprite(new T.SpriteMaterial({map:sm,color:cs[i%cs.length],transparent:true,opacity:R(.15,o1),depthWrite:false,rotation:R(0,6)}));const s=R(1.6,4.6);m.scale.set(s,s,1);m.position.set(R(x0,x1),R(.1,y1),R(z0,z1));sc.add(m)}};
const gravats=async(n,f)=>{for(let i=0;i<n;i++){const[x,y,z,s]=f(i);await put(J+['rock-1-j','rock-2-a','rock-1-a'][i%3]+'.glb',x,y,z,s,R(0,6),R(0,6),R(0,6))}};
const WB=bx((await G(J+'wall.glb')).scene).getSize(new T.Vector3()),WH=WB.y,WW=WB.x;window.err.push('mur '+WW.toFixed(2)+' x '+WH.toFixed(2));
const plein=async(x0,n,y0,rows,z,ry=0,cr=3)=>{for(let i=0;i<n;i++)for(let k=0;k<rows;k++)await put(J+(((i*3+k*2)%cr)==1?'wall-cracked':'wall')+'.glb',ry?x0:x0+i*WW,y0+k*WH*.985,ry?z+i*WW:z,1,0,ry)};
const room=async(z,w=5)=>{for(let i=-w;i<=w;i++)for(const y of[0,4])await put(J+['wall','wall-cracked','wall'][Math.abs(i*3+y)%3]+'.glb',i*4,y,z,1)};
let dust=170,DR=[-9,9,0,7,-5,7];
if(SC==1){sc.fog=new T.Fog('#0b1016',8,24);sun.intensity=0;sc.environmentIntensity=.05;
 await plein(-2*WW,5,0,3,-2.8);for(const s of[-1,1])await plein(s*4.7,3,0,3,-1,1.57,5);
 const mo=new T.SpotLight('#a8cdf2',520,22,.34,.5,1.6);mo.position.set(-5.5,8.5,4.5);mo.target.position.set(.2,.6,-.2);mo.castShadow=true;mo.shadow.mapSize.set(2048,2048);mo.shadow.normalBias=.03;sc.add(mo,mo.target);point(3.6,2.6,1.5,'#ff8a3a',9,9);point(0,2.5,5,'#5b7fa8',9,12);
 ball(V(1.75,.5,1),.5);chain(V(.3,.16,.5),V(.75,.1,1.15),V(1.15,.3,1.1));
 await put(J+'candle-triple.glb',-3.1,0,-.9,.9);point(-3.1,1.1,-.5,'#ffa050',10,6);glow(V(-3.1,.95,-.75),1,'#ffa050',.8);await put(J+'barrel-large.glb',3.2,0,-1.2,.8);await gravats(9,i=>[R(-4,4),.08,R(-1.6,2.5),R(.08,.2)]);
 bars(-4.6,4.6,4.4,5,.78);cam.position.set(-.5,1.75,9.6);cam.lookAt(.1,1.2,0);cam.fov=27;smoke(12,-4,4,1,-2,3,['#4a5f78'],.2);dust=70;DR=[-4,4,.3,4,-1,4]}
if(SC==2){sc.fog=new T.Fog('#1a1512',10,30);sun.intensity=1.1;
 await plein(-2.6-3*WW,4,0,3,-3);await plein(6.2,4,0,3,-3);await plein(-2.6+WW-.2,1,WH*1.62,2,-3);await plein(6.2-WW+.2,1,WH*1.62,2,-3);
 await torch(-3.4,2.1,-2.4,50);await torch(6.3,2.1,-2.4,50);
 for(let i=0;i<8;i++){const x=.2+i*.42,k=(x-1.6)/1.6;rod(V(x,0,-1.2+Math.abs(k)*.1),V(x+k*1.5,1.5+Math.abs(k)*1.2,.9-Math.abs(k)*1.2))}
 rod(V(2.6,2.7,2.2),V(3.8,3.5,1.4));rod(V(.6,3.2,1.8),V(1.4,2.3,2.7));rod(V(3.6,1.1,3),V(4.4,2,2.4));
 const bp=V(1.75,1.9,2.7);ball(bp,.72);chain(hand,V((hand.x+bp.x)/2,hand.y+.35,hand.z+(bp.z-hand.z)*.45),bp.clone().add(V(-.75,.35,-.3)));
 await gravats(54,i=>{const a=R(0,6.28),d=R(.9,4.2);return[1.7+Math.cos(a)*d*1.2,Math.max(.1,2+Math.sin(a)*d*.75),R(-2,3),R(.08,.34)]});
 glow(V(1.7,1.9,1.4),6,'#ffb060',.75);point(1.7,2.2,.6,'#ffa050',150,14,1);point(-1.5,2.5,6,'#ff9a55',26,12);smoke(26,-3,6,2.6,-3,1,['#8a6a4c','#6a5648','#57504a'],.45);
 cam.position.set(-.6,1.3,10);cam.lookAt(.5,1.75,0);cam.fov=32;dust=260;DR=[-4,6,0,5,-2,5]}
if(SC==3){sun.intensity=1.6;sc.fog=new T.Fog('#161a20',14,46);
 const z=-13;for(let r=0;r<5;r++)for(let i=-4;i<=4;i++){if(r==0&&i==0)continue;if(r==2&&Math.abs(i)==1)continue;const lg=Math.abs(i)>2?1:0;await put(J+(Math.abs(i*3+r*2)%4==1?'wall-cracked':'wall')+'.glb',i*WW*.99,r*WH*.98+lg*.25*r,z+Math.abs(i)*.35+R(-.12,.12),1,0,-i*.09,-i*.012*r)}
 await put(J+'wall-doorway.glb',0,0,z+.2,1);const ey=2.5*WH;
 for(const s of[-1,1]){const x=s*WW;glow(V(x,ey,z-1),7,'#ff4a12',1);glow(V(x,ey,z-.8),3.4,'#ffb050',1);glow(V(x,ey,z-.6),1.5,'#fff3c8',1);point(x,ey,z+2,'#ff5a1a',240,13);
  const pp=await put(J+'pillar.glb',x+s*2.1,ey+WH*.62,z+1,.95,0,0,s*1.95);
  for(let q=0;q<4;q++)for(let y=0;y<5;y++)await put(J+'wall.glb',s*(4.9*WW-y*y*.16)+Math.cos(q*1.57)*WW*.46,y*WH*.98,z+4+Math.sin(q*1.57)*WW*.46,1,0,q*1.57+1.57,s*.035*y)}
 glow(V(0,1.8,z-.4),6,'#ff7a30',.95);point(0,2,z+2.4,'#ff7a30',160,16);
 for(let i=-4;i<=4;i++){await put(J+'pillar.glb',i*.42,3.35,z+1.05,.22,Math.PI,0,0);await put(J+'pillar.glb',i*.42,0,z+1.05,.2)}
 await gravats(40,i=>[R(-12,12),i%2?.1:R(1,12),R(-11,-6),R(.15,.6)]);smoke(44,-15,15,3.4,-12,-5,['#4b5a68','#3a4652','#7a4a34'],.5);
 const bp=V(1.2,.5,4.9);ball(bp,.5);chain(hand,V((hand.x+bp.x)/2,.55,4.9),bp.clone().add(V(-.6,.2,0)));point(-1,3.4,7,'#ffb070',22,10);
 cam.position.set(0,1.5,12.8);cam.lookAt(0,5.3,-6);cam.fov=42;dust=200;DR=[-9,9,0,10,-9,6]}
if(SC==4){sun.intensity=.7;sc.fog=new T.Fog('#14100e',12,34);
 await plein(-5*WW,11,0,2,-4.6);await plein(-5*WW,11,3.62,2,-2);
 for(const x of[-7.2,-4.3,-1.4,1.4,4.3,7.2])await put(J+'pillar.glb',x,0,-2.1,1.05);for(const x of[-5.75,-2.85,0,2.85,5.75]){bars(x-1.05,x+1.05,-1.9,3.6,.42);point(x,2.5,-1.2,'#ffb070',16,4.5)}
 await torch(-4.3,2.7,-1.35,30);await torch(4.3,2.7,-1.35,30);
 const bp=V(1.15,.42,4.9);ball(bp,.42);chain(hand,V((hand.x+bp.x)/2,.55,4.8),bp.clone().add(V(-.6,.2,0)));point(-1.2,3.2,7.4,'#ffc08a',22,10);smoke(16,-8,8,.9,-1.5,2.5,['#5a4a40','#3a4048'],.3);
 cam.position.set(.1,2.3,12);cam.lookAt(0,1.75,0);cam.fov=32;dust=110;DR=[-7,7,.2,4.4,-2,6]}
const matin=(x,y,z,s=26)=>{sc.background=cv(1600,760,q=>{const g=q.createLinearGradient(0,0,0,760);g.addColorStop(0,'#2b3f63');g.addColorStop(.35,'#8a7f94');g.addColorStop(.56,'#f0a86a');g.addColorStop(.66,'#ffd9a0');g.addColorStop(1,'#caa07a');q.fillStyle=g;q.fillRect(0,0,1600,760);for(let i=0;i<70;i++){const X=R(0,1600),Y=R(30,400);q.fillStyle=i%2?'#ffd8b414':'#4a4a6a18';q.beginPath();q.ellipse(X,Y,R(90,320),R(6,22),0,0,7);q.fill()}});sc.fog=new T.Fog('#e0a982',16,60);glow(V(x,y,z),s,'#ffcf8a',.95);glow(V(x,y,z+.2),s*.35,'#fff3d0',1);sc.environmentIntensity=.3;sun.color.set('#ffd2a0');sun.intensity=2.6};
const fort=async(z,k,casse)=>{const P0=[];for(let r=0;r<5;r++)for(let i=-4;i<=4;i++){if(casse&&r>4-Math.abs(i)*.35-(i+9)%3)continue;const t=casse?R(-.16,.16):0;P0.push([i*WW*.99*k,(r*WH*.98+(casse?R(-.3,.1):0))*k,z+Math.abs(i)*.35,t,-i*.09,t])}for(const[x,y,zz,a,b,c_]of P0)await put(J+'wall.glb',x,y,zz,k,a,b,c_)};
if(SC==5){matin(7,5,-30);await fort(-13,1,1);await gravats(110,i=>{const x=R(-15,15);return[x,i%3?R(0,1.6):R(2,11),R(-14,-6),R(.2,1.1)]});for(let i=0;i<14;i++)await put(J+'wall-cracked.glb',R(-13,13),R(.5,8),R(-12,-7),1,R(0,6),R(0,6),R(0,6));
 smoke(80,-16,16,5.5,-12,-4,['#d8b090','#a88870','#7a665c'],.6);const bp=V(1.2,.5,4.9);ball(bp,.5);chain(hand,V((hand.x+bp.x)/2,.55,4.9),bp.clone().add(V(-.6,.2,0)));point(-1,3.4,7.5,'#ffd0a0',20,10);cam.position.set(0,1.5,12.8);cam.lookAt(0,5,-6);cam.fov=42;dust=160;DR=[-9,9,0,10,-9,6]}
if(SC==6){matin(-5,3.4,-30,22);point(0,4,9,'#ffd8b0',60,16);for(let i=0;i<16;i++)await put(J+'tree-'+[1,3,5][i%3]+'-a.glb',(i%2?1:-1)*R(7,20),0,R(-20,-5),R(1.1,1.9),0,R(0,6)).catch(()=>{});await gravats(16,i=>[(i%2?1:-1)*R(3,9),.05,R(-3,6),R(.1,.35)]);
 const bp=V(1.35,.45,5);ball(bp,.45);chain(hand,V((hand.x+bp.x)/2,.4,5),bp.clone().add(V(-.5,.15,0)));cam.position.set(.1,1.7,11.5);cam.lookAt(0,1.55,0);cam.fov=33;dust=80;DR=[-7,7,.2,5,-2,6]}
if(SC==7){matin(8,4,-44,26);sc.fog=new T.Fog('#c98f78',18,78);await fort(-40,1.35,0);for(const s of[-1,1]){glow(V(s*WW*1.35,2.5*WH*1.35,-39),7,'#ff3a10',1);glow(V(s*WW*1.35,2.5*WH*1.35,-38.8),2.6,'#ffd070',1);for(let y=0;y<6;y++)for(let q=0;q<4;q++)await put(J+'wall.glb',s*4.9*WW*1.35+Math.cos(q*1.57)*WW*.7,y*WH*1.33,-38+Math.sin(q*1.57)*WW*.7,1.5,0,q*1.57+1.57)}
 for(let i=0;i<20;i++)await put(J+'tree-'+[1,3,5][i%3]+'-a.glb',(i%2?1:-1)*R(5,24),0,R(-26,-6),R(1.1,1.9),0,R(0,6)).catch(()=>{});point(-2.4,3.4,8,'#ffc89a',22,10);const bp=V(-.4,.45,5.5);ball(bp,.45);chain(hand,V((hand.x+bp.x)/2,.45,5.5),bp.clone().add(V(-.5,.15,0)));cam.position.set(0,2,13);cam.lookAt(0,5.2,-14);cam.fov=36;dust=70;DR=[-9,9,.2,7,-4,6]}
cam.updateProjectionMatrix();
const pg=new T.BufferGeometry(),pp=[],pc=[];for(let i=0;i<dust;i++){pp.push(R(DR[0],DR[1]),R(DR[2],DR[3]),R(DR[4],DR[5]));const c=new T.Color().setHSL(R(.04,.13),1,R(.5,.75)).multiplyScalar(2.4);pc.push(c.r,c.g,c.b)}pg.setAttribute('position',new T.Float32BufferAttribute(pp,3));pg.setAttribute('color',new T.Float32BufferAttribute(pc,3));const dot=cv(32,32,x=>{const g=x.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'#fff');g.addColorStop(1,'#fff0');x.fillStyle=g;x.fillRect(0,0,32,32)});sc.add(new T.Points(pg,new T.PointsMaterial({size:.09,map:dot,vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false})));
const rt=new T.WebGLRenderTarget(W,H,{type:T.HalfFloatType,samples:4}),co=new EffectComposer(r,rt);co.addPass(new RenderPass(sc,cam));co.addPass(new UnrealBloomPass(new T.Vector2(W,H),.32,.6,.92));co.addPass(new OutputPass());co.render();window.ok=1</script>`;
const s=http.createServer((q,a)=>{const u=decodeURIComponent(q.url.split('?')[0]);if(u=='/')return a.setHeader('content-type','text/html'),a.end(html);const f=u.startsWith('/three/')?SP+'/three/package/'+u.slice(7):u.startsWith('/m/')?__dirname+u.slice(2):'';if(!f||!fs.existsSync(f)){a.statusCode=404;console.log('404',u);return a.end()}if(f.endsWith('.js'))a.setHeader('content-type','application/javascript');fs.createReadStream(f).pipe(a)}).listen(0,async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage({viewport:{width:+W,height:+H}});p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('http://localhost:'+s.address().port);await p.waitForFunction('window.ok',null,{timeout:50000}).catch(()=>console.log('delai'));console.log(await p.evaluate('err'));await p.screenshot({path:out});await b.close();process.exit()});
