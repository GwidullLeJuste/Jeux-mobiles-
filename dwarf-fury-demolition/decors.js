// Les six décors du jeu : donjon, forêt, cimetière, lave, glace, trésor. Cinq salles chacun, puis on recommence.
import * as T from 'three';
// jusqu'où on descend : un muret bien visible ferme la salle juste après
export const BAS=7.6;
// hauteur des portes de côté : le morceau de mur qu'elles remplacent
export const ZP=t=>.4-t;
export const ENV=[
 {bg:'#1b120e',fog:[20,46],hemi:['#c9b4a0','#40302c',.75],sun:['#ffd9a8',3.9],fire:['#ff8a33',58],tex:0,dust:'#ffcf9a',sol:'#8d7d6c',out:0,fx:{wet:.9,mist:.12,rim:.55}},
 {bg:'#9cc4c4',fog:[30,72],hemi:['#cfe8ff','#56642e',.95],sun:['#ffedc4',5],fire:['#ffa24a',16],tex:0,dust:'#fff3b0',sol:'#8a8458',out:1,fx:{wet:0,mist:.13,rim:.4}},
 {bg:'#27325c',fog:[17,48],hemi:['#9fb4ff','#3a3460',1.45],sun:['#cfdcff',5],fire:['#4dffa8',95],tex:2,dust:'#9dffd0',sol:'#6f7494',out:0,fx:{wet:.6,mist:.6,rim:.7}},
 {bg:'#4a170c',fog:[18,50],hemi:['#dcae9c','#8a3a1c',1.5],sun:['#ffdcbc',5.4],fire:['#ff5a18',120],tex:1,dust:'#ff7a2a',sol:'#6b4a42',out:0,fx:{wet:0,mist:.4,rim:.9}},
 {bg:'#2a5f86',fog:[19,52],hemi:['#c4e6ff','#3f7099',1.05],sun:['#eefaff',4],fire:['#58c8ff',48],tex:2,dust:'#ffffff',sol:'#cfe8f6',out:0,fx:{wet:.2,ice:.75,mist:.4,rim:.55}},
 {bg:'#2a1a08',fog:[20,46],hemi:['#e8d2a8','#4e3620',.8],sun:['#ffe6b4',3.5],fire:['#ffa63a',44],tex:3,dust:'#ffe27a',sol:'#a08a62',out:0,fx:{wet:.8,mist:.12,rim:.6}}];
// obstacles que rien ne casse : modèle, hauteur, teinte, lumière propre
export const SOLID=[
 [['pillar',2.5],['column',1.7],['pillar',2.5]],
 [['rk3',1.7],['rkj',2.5],['rk6',1.6],['rk1',1.8]],
 [['rk4',2.5,'#b9bddb'],['column',1.8],['bare1',4,'#6a6484']],
 [['rk4',2.7,'#6b4a42'],['rkj',2.5,'#7a5247'],['rk1',1.7,'#6b4a42']],
 [['gemL',2.6,'#9fe0ff','#1f6fae'],['rk3',1.7,'#bfe6ff'],['gemL',2.1,'#c7b8ff','#4a34a8']],
 [['gbars',1.5],['coins',1.7],['pillar',2.5]]];
const HX=Math.PI/2;
export function decors({G,BX,scene,mat,TEX,DM}){
 const TL=BX.floor.s.x,WH=BX.wall.s.y,mc=new Map(),halls=[],_m=new T.Matrix4();let cur=null;const floors=[],bas=[];let vo=1;let TO=[];
 const tinted=(m,c,e)=>{if(!c&&!e)return m;const k=m.uuid+c+e;if(!mc.has(k)){const q=m.clone();if(DM.has(m))q.map=TEX[c&&c[7]=='s'?1:0];if(c)q.color.set(c.slice(0,7));if(e){q.emissive.set(e);q.emissiveIntensity=1}mc.set(k,q)}return mc.get(k)};
 const seed=(i,j=0)=>{const x=Math.sin(i*127.1+j*311.7)*43758.5;return x-Math.floor(x)};
 // place un modèle à la hauteur voulue, posé au sol
 const at=(k,x,z,h,ry=0,y=0)=>{const b=BX[k],s=h/b.s.y;return mat(x,y-(b.c.y-b.s.y/2)*s,z,ry,[s,s,s])};
 function hall(e){TO=[-1,1].map(s=>[s*TL*.3,3.05,-13.15,1.15]);const g=new T.Group(),put=(k,ms,c,em)=>{if(!ms.length)return;G[k].scene.traverse(o=>{if(!o.isMesh||/door$/.test(o.name)&&k=='door')return;const i=new T.InstancedMesh(o.geometry,tinted(o.material,c,em),ms.length);ms.forEach((m,j)=>i.setMatrixAt(j,_m.multiplyMatrices(m,o.matrixWorld)));i.receiveShadow=true;i.castShadow=/^(tree|bare|pillar|rk|rub|candle|chestL|coins|gbars|gemL|bush)/.test(k);i.frustumCulled=false;g.add(i);if(/^(floor|dirt|dirtR)$/.test(k))floors.push(i)})};
  const inside=e==0||e==5,fl=[],fl2=[],nx=inside?5:6;for(let i=-nx;i<=nx;i++)for(let j=-7;j<5;j++)(!inside&&seed(i,j)>.72?fl2:fl).push(mat(i*TL,0,j*TL+.4,((i*3+j*5)&3)*HX));
  const ft=[0,'#93ad5c','#8d95bd','#8f7c75','#bfe6fa','#ffe9c0s'][e];put(inside?'floor':'dirt',fl,ft);put('dirtR',fl2,ft);
  const zs=ZP(TL);put('door',[mat(-TL,0,-14),mat(TL,0,-14),...[-1,1].map(s=>mat(s*(TL*4-.6),0,zs,s*-HX))],inside?0:[0,0,'#8f98c4','#6b463c','#a5dcf8'][e]);if(!inside)put('pillar',[-1,1].flatMap(s=>[-.5,.5].map(k=>mat(s*(TL*4-.7),0,zs+k*TL,0,[.7,1.1,.7]))),[0,0,'#8f98c4','#6b463c','#a5dcf8'][e]);put('torch',[-1,1].flatMap(s=>[mat(s*TL*.3,2.2,-13.6,0,[1.7,1.7,1.7]),...(inside?[mat(s*10.25,2.2,-6,-s*HX,[1.7,1.7,1.7]),mat(s*10.25,2.2,1,-s*HX,[1.7,1.7,1.7])]:[])]));
  put('wall',[-3,-2,-1,1,2,3].map(i=>mat(i*TL,0,BAS+1.1,2*HX,[1,.3,1])),inside?0:[0,0,'#8f98c4','#6b463c','#a5dcf8'][e]);put('pillar',[-3.5,-1.5,-.5,.5,1.5,3.5].map(i=>mat(i*TL,0,BAS+1.1,0,[.6,.42,.6])));
  if(inside){for(const s of[-1,1])for(const z of[-6,1])TO.push([s*9.8,3.05,z,1.15]);const w={wall:[],wcr:[],wga:[],wsh:[],wca:[]},pk=(s,y)=>y?'wall':s>.86?'wcr':s>.74?'wga':s>.60?'wsh':s>.48?'wca':'wall';
   for(let i=-4;i<=4;i++)for(let y=0;y<3;y++)if(Math.abs(i)!=1||y)w[i?pk(seed(i+e*9,y),y):'wall'].push(mat(i*TL,y*WH,-14));for(const s of[-1,1])for(let j=-6;j<5;j++)for(let y=0;y<2;y++)if(j!=-1||y)w[pk(seed(j*3+s+e*9,y),y)].push(mat(s*(TL*4-.6),y*WH,j*TL+.4,s*-HX));for(const k in w)put(k,w[k]);
   put('banner',[mat(-TL*2,1.2,-13.95,0,[1.2,1.2,1.2]),mat(TL*2,1.2,-13.95,0,[1.2,1.2,1.2]),mat(-TL*3,1.2,-13.95,0,[1.2,1.2,1.2]),mat(TL*3,1.2,-13.95,0,[1.2,1.2,1.2])]);put('pillar',[-1,1].flatMap(s=>[mat(s*TL*.5,0,-13.7,0,[.6,1.05,.6]),mat(s*TL*1.5,0,-13.7,0,[.6,1.05,.6]),mat(s*10.1,0,-13.6),mat(s*10.1,0,-2.5)]));
   put('shield',[at('shield',-10.42,-4.3,1.4,HX,2),at('shield',10.42,3.6,1.4,-HX,2)]);
   if(e==0){put('book',[at('book',-10,-9.6,2.3,HX),at('book',10,-.8,2.3,-HX)]);put('candle',[[-9.7,-7.6],[9.7,-4.4],[-9.6,2.6],[9.5,4.4]].map(([x,z],i)=>at('candle',x,z,.8,i)),0,'#5a3410');put('rub',[at('rub',9.4,-12.4,1.5,-1),at('rub',-9.5,-12.6,1.2,1)])}
   else{put('coins',[-9.5,9.5].flatMap((x,i)=>[-12.3,-8.6,-1.2,4.4].map((z,j)=>at('coins',x+seed(i,j)*.5,z+seed(j,i),1+seed(i,j+3),j))));put('chestL',[at('chestL',-9.4,-5.6,1.3,HX),at('chestL',9.4,-10.2,1.5,-HX),at('chestL',9.4,1.8,1.2,-HX)]);put('gbars',[at('gbars',-9.5,1.6,1.1,.2),at('gbars',4.9,-12.9,1.2,.1),at('gbars',-4.9,-12.9,1,0)])}
  }else{// dehors : un mur de rochers, puis des arbres ou des cristaux derrière
   const rc=[0,0,'#8f98c4','#6b463c','#a5dcf8'][e],R={rk1:[],rk2:[],rk3:[],rkj:[],rk6:[]},K=Object.keys(R),ring=[];for(let z=-14.5;z<10;z+=2.1)for(const s of[-1,1])if(Math.abs(z-zs)>2.3)ring.push([s*(11.5+seed(z,s)*.7),z,s]);for(let x=-12;x<=12;x+=2.2)if(Math.abs(x)>5)ring.push([x,-15.2-seed(x)*.8,0]);
   ring.forEach(([x,z],i)=>{const k=K[Math.floor(seed(i,e)*5)];R[k].push(at(k,x,z,(e==1?1.7:2.4)+seed(i,7)*1.6,seed(i,3)*6))});for(const k of K)put(k,R[k],rc);
   put('wall',[mat(0,0,-14),...(e==2?[mat(-TL*2,0,-14),mat(TL*2,0,-14)]:[])],e==1?0:rc);put('pillar',[-1,1].flatMap(s=>[mat(s*TL*.5,0,-13.7,0,[.6,1.05,.6]),mat(s*TL*1.5,0,-13.7,0,[.6,1.05,.6])]));
   const far=(n,h,sp=1)=>{const a=[];for(let i=0;i<n;i++){const s=i&1?1:-1,b=i%5==4;a.push([b?s*(3+seed(i,1)*10):s*(13.8+seed(i,2)*3.4*sp),b?-18-seed(i,4)*3:-17+(i/n)*27,h*(.8+seed(i,5)*.5),seed(i,6)*6])}return a};
   if(e==1){const f=far(26,5.6);for(const[j,k]of['tree1','tree3','tree5'].entries())put(k,f.filter((_,i)=>i%3==j).map(([x,z,h,r])=>at(k,x,z,h,r)));const g=[],b=[];for(let i=0;i<210;i++){const ed=i%3;g.push(at('grass',ed?(i&1?1:-1)*(8.2+seed(i,1)*2.6):(seed(i,1)-.5)*18,seed(i,2)*22-13.4,.2+seed(i,3)*.3,seed(i,4)*6))}for(let i=0;i<16;i++)b.push(at('bush',(i&1?1:-1)*(9.9+seed(i,8)*.8),-13+i*1.4,.8+seed(i,9)*.6,i));put('grass',g);put('bush',b)}
   if(e==2){put('bare1',far(9,6).map(([x,z,h,r])=>at('bare1',x,z,h,r)),'#5d5a78');put('bare2',far(10,6.5).map(([x,z,h,r])=>at('bare2',-x,z+1,h,r)),'#5d5a78');const t=[];for(let i=0;i<14;i++)t.push(at('rk4',(i&1?1:-1)*(9.3+seed(i,3)*.9),-12.4+i*1.35,1+seed(i,4)*.7,(seed(i,5)-.5)*.8));put('rk4',t,'#a7add0');put('candle',[-1,1].flatMap((s,i)=>[-10.6,-5.2,.2,5].map((z,j)=>at('candle',s*(8.7+seed(j,i)*.5),z+seed(i,j),.55,j))),0,'#1f7a4c');const g=[];for(let i=0;i<60;i++)g.push(at('grass2',(i&1?1:-1)*(7.8+seed(i,1)*2.8),seed(i,2)*21-13,.4+seed(i,3)*.5,i));put('grass2',g,'#5f8a86')}
   if(e==3){put('rk4',far(26,6).map(([x,z,h,r])=>at('rk4',x*.94,z,h,r)),'#54332c');put('rub',[-1,1].flatMap(s=>[-11.6,-6.8,-1,4].map((z,i)=>at('rub',s*(9.6+seed(i,s)*.5),z,1.1+seed(i,2)*.6,i*2+s))),'#8a5a4c')}
   if(e==4){put('gemL',far(26,5).map(([x,z,h,r])=>at('gemL',x*.94,z,h,r)),'#9fe0ff','#175a94');const t=[],u=[];for(let i=0;i<22;i++)(i%3?t:u).push(at('gemL',(i&1?1:-1)*(9.3+seed(i,3)*1.1),-13+i*.95,.5+seed(i,4)*1.1,i));put('gemL',t,'#b6e8ff','#2478b8');put('gemL',u,'#cfc0ff','#5a3fc0')}
  }
  // lave : flaques qui brûlent
  // la porte du bas, d'où l'on vient : elle s'efface quand le héros passe devant
  {const o=G.door.scene.clone(),c=inside?0:[0,0,'#8f98c4','#6b463c','#a5dcf8'][e],l=[];o.traverse(m=>{if(!m.isMesh)return;if(/door$/.test(m.name)){l.push(m);return}m.material=tinted(m.material,c).clone();m.material.transparent=true;m.castShadow=false;bas.push(m.material)});for(const m of l)m.removeFromParent();const q=new T.Group();q.add(o);q.applyMatrix4(mat(0,0,BAS+1.1,2*HX));g.add(q)}
  g.torches=TO;scene.add(g);return g}
 const lavaM=new T.ShaderMaterial({uniforms:{t:{value:0},c:{value:0}},transparent:true,depthWrite:false,vertexShader:'varying vec2 u;varying vec3 w;void main(){u=position.xz;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',fragmentShader:`uniform float t;varying vec2 u;varying vec3 w;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){float r=length(u)+(n(w.xz*1.8)-.5)*.34;if(r>.93)discard;float a=n(w.xz*1.5+vec2(t*.16,-t*.1)),b=n(w.xz*3.4-vec2(t*.12,t*.2));float k=smoothstep(.35,.75,a*.6+b*.4);vec3 c=mix(vec3(1.,.55,.08),vec3(.75,.10,.01),k);c=mix(c,vec3(.10,.03,.02),smoothstep(.62,.72,a*.55+b*.45));c=mix(c,vec3(.13,.05,.04),smoothstep(.80,.92,r));gl_FragColor=vec4(c*vec3(3.2,1.25,.6)*(1.-.75*smoothstep(.62,.72,a*.55+b*.45)),1.);
#include <colorspace_fragment>
}`}),disc=new T.CircleGeometry(1.15,40).rotateX(-HX);
// un trou : le disque montre l'intérieur d'un puits, calculé d'après l'angle de la caméra
 const trouM=[],trouF=c=>new T.ShaderMaterial({uniforms:{c:{value:new T.Color(c)}},transparent:true,depthWrite:false,vertexShader:lavaM.vertexShader+'',fragmentShader:`uniform vec3 c;varying vec2 u;varying vec3 w;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){float l=length(u),g=l+(n(w.xz*3.)-.5)*.16;if(g>1.02)discard;vec3 d=normalize(w-cameraPosition);vec2 p=u*min(1.,.9/l);float a=dot(d.xz,d.xz),b=dot(p,d.xz),q=(-b+sqrt(max(0.,b*b-a*(dot(p,p)-.82))))/a,y=-q*d.y;vec2 k=p+d.xz*q;float t=atan(k.y,k.x)*3.2,o=floor(y*3.2),j=t*1.6+mod(o,2.)*.5,m=min(smoothstep(0.,.07,fract(y*3.2)),smoothstep(0.,.05,fract(j)));vec3 e=c*(.35+.5*h(vec2(floor(j),o)))*(.45+.55*m)*(.75+.35*n(k*9.+y*7.));e*=exp(-y*1.15)*.75;float z=smoothstep(.86,.93,g);e=mix(e,c*(.35+.45*n(w.xz*7.)),z);gl_FragColor=vec4(e,1.-smoothstep(.97,1.02,g));
#include <colorspace_fragment>
}`});
// une plateforme : quatre murets de vraie pierre et des dalles dessus
 const plate=(x,z,w,d,h,e)=>{const g=new T.Group(),c=[0,'#c9c6ba','#8f98c4','#6b463c','#a5dcf8',0][e],pose=(k,l)=>{const B=BX[k];G[k].scene.traverse(o=>{if(!o.isMesh)return;const i=new T.InstancedMesh(o.geometry,tinted(o.material,c),l.length);l.forEach(([X,Y,Z,r,sx,sy,sz],j)=>{const m=new T.Matrix4().compose(new T.Vector3(X,Y,Z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),r),new T.Vector3(sx/B.s.x,sy/B.s.y,sz/B.s.z)).multiply(new T.Matrix4().makeTranslation(-B.c.x,-B.c.y,-B.c.z)).multiply(o.matrixWorld);i.setMatrixAt(j,m)});i.castShadow=i.receiveShadow=true;i.frustumCulled=false;g.add(i)})},m=[],f=[],nx=Math.max(1,Math.round(w/1.5)),nz=Math.max(1,Math.round(d/1.5));
  for(let i=0;i<nx;i++)for(const s of[-1,1])m.push([x+(i+.5)*w/nx-w/2,h/2-.05,z+s*(d/2-.2),s>0?0:2*HX,w/nx,h-.1,.4]);for(let i=0;i<nz;i++)for(const s of[-1,1])m.push([x+s*(w/2-.2),h/2-.05,z+(i+.5)*d/nz-d/2,s*HX,d/nz,h-.1,.4]);
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)f.push([x+(i+.5)*(w+.16)/nx-(w+.16)/2,h-.07,z+(j+.5)*(d+.16)/nz-(d+.16)/2,0,(w+.16)/nx,.16,(d+.16)/nz]);pose('wall',m);pose('floor',f);return g};
 return{plate,voile(z,dt){vo+=((z>2?.3:1)-vo)*Math.min(1,dt*6);for(const m of bas)m.opacity=vo},torches:()=>cur?.torches||[],floors,lavaM,at,tinted,
  set(e){cur&&(cur.visible=false);cur=halls[e]??=hall(e);cur.visible=true},
  pool(x,z,r,k,e){const m=new T.Mesh(disc,k?trouM[e]??=trouF(['#a08a70','#7a6248','#6d7396','#6a4238','#8fc4e6','#b08a4a'][e]):lavaM);m.position.set(x,.045,z);m.scale.setScalar(r);return m}}}
