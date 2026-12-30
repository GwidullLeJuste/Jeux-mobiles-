// Les six décors du jeu : donjon, forêt, cimetière, lave, glace, trésor. Cinq salles chacun, puis on recommence.
import * as T from 'three';
export const ENV=[
 {bg:'#241613',fog:[20,46],hemi:['#ffe9cf','#5a4048',1.35],sun:['#ffe0b0',3],fire:['#ff8a33',40],tex:0,dust:'#ffcf9a'},
 {bg:'#9fcfd6',fog:[26,64],hemi:['#eaf7ff','#7a8a4e',1.55],sun:['#fff0cf',3.5],fire:['#ffb45a',14],tex:0,dust:'#fff3b0'},
 {bg:'#1c2446',fog:[15,42],hemi:['#a8bcff','#322c52',1.5],sun:['#c3d0ff',3.1],fire:['#63ffb4',46],tex:2,dust:'#9dffd0'},
 {bg:'#2c0d07',fog:[17,44],hemi:['#ffb898','#8a2008',1.35],sun:['#ffc79a',3],fire:['#ff4d12',60],tex:1,dust:'#ff7a2a'},
 {bg:'#1b4666',fog:[17,46],hemi:['#d8f2ff','#3f7099',1.6],sun:['#eefaff',2.7],fire:['#58c8ff',44],tex:2,dust:'#ffffff'},
 {bg:'#2e1d08',fog:[20,46],hemi:['#fff3d6','#6a4a2a',1.25],sun:['#fff0cf',3],fire:['#ffb02e',46],tex:3,dust:'#ffe27a'}];
// obstacles que rien ne casse : modèle, hauteur, teinte, lumière propre
export const SOLID=[
 [['pillar',2.5],['column',1.7],['pillar',2.5]],
 [['rk3',1.7],['rkj',2.5],['rk6',1.6],['rk1',1.8]],
 [['rk4',2.5,'#b9bddb'],['column',1.8],['bare1',4]],
 [['rk4',2.7,'#6b4a42'],['rkj',2.5,'#7a5247'],['rk1',1.7,'#6b4a42']],
 [['gemL',2.6,'#9fe0ff','#1f6fae'],['rk3',1.7,'#bfe6ff'],['gemL',2.1,'#c7b8ff','#4a34a8']],
 [['gbars',1.5],['coins',1.7],['pillar',2.5]]];
const HX=Math.PI/2;
export function decors({G,BX,scene,mat,TEX,DM}){
 const TL=BX.floor.s.x,WH=BX.wall.s.y,mc=new Map(),halls=[],_m=new T.Matrix4();let cur=null;
 const tinted=(m,c,e)=>{if(!c&&!e)return m;const k=m.uuid+c+e;if(!mc.has(k)){const q=m.clone();if(DM.has(m))q.map=TEX[c&&c[7]=='s'?1:0];if(c)q.color.set(c.slice(0,7));if(e){q.emissive.set(e);q.emissiveIntensity=1}mc.set(k,q)}return mc.get(k)};
 const seed=(i,j=0)=>{const x=Math.sin(i*127.1+j*311.7)*43758.5;return x-Math.floor(x)};
 // place un modèle à la hauteur voulue, posé au sol
 const at=(k,x,z,h,ry=0,y=0)=>{const b=BX[k],s=h/b.s.y;return mat(x,y-(b.c.y-b.s.y/2)*s,z,ry,[s,s,s])};
 function hall(e){const g=new T.Group(),put=(k,ms,c,em)=>{if(!ms.length)return;G[k].scene.traverse(o=>{if(!o.isMesh||/door$/.test(o.name)&&k=='door')return;const i=new T.InstancedMesh(o.geometry,tinted(o.material,c,em),ms.length);ms.forEach((m,j)=>i.setMatrixAt(j,_m.multiplyMatrices(m,o.matrixWorld)));i.receiveShadow=true;i.frustumCulled=false;g.add(i)})};
  const inside=e==0||e==5,fl=[],fl2=[],nx=inside?5:6;for(let i=-nx;i<=nx;i++)for(let j=-7;j<5;j++)(!inside&&seed(i,j)>.72?fl2:fl).push(mat(i*TL,0,j*TL+.4,((i*3+j*5)&3)*HX));
  const ft=[0,'#93ad5c','#8d95bd','#9a6a5c','#bfe6fa','#ffe9c0s'][e];put(inside?'floor':'dirt',fl,ft);put('dirtR',fl2,ft);
  put('door',[mat(-TL,0,-14),mat(TL,0,-14)]);put('torch',[-1,1].flatMap(s=>[mat(s*TL*.3,2.2,-13.6,0,[1.7,1.7,1.7]),...(inside?[mat(s*10.25,2.2,-6,-s*HX,[1.7,1.7,1.7]),mat(s*10.25,2.2,1,-s*HX,[1.7,1.7,1.7])]:[])]));
  if(inside){const w={wall:[],wcr:[],wga:[],wsh:[],wca:[]},pk=(s,y)=>y?'wall':s>.86?'wcr':s>.74?'wga':s>.60?'wsh':s>.48?'wca':'wall';
   for(let i=-4;i<=4;i++)for(let y=0;y<3;y++)if(Math.abs(i)!=1||y)w[i?pk(seed(i+e*9,y),y):'wall'].push(mat(i*TL,y*WH,-14));for(const s of[-1,1])for(let j=-6;j<5;j++)for(let y=0;y<2;y++)w[pk(seed(j*3+s+e*9,y),y)].push(mat(s*(TL*4-.6),y*WH,j*TL+.4,s*-HX));for(const k in w)put(k,w[k]);
   put('banner',[mat(-TL*2,1.2,-13.95,0,[1.2,1.2,1.2]),mat(TL*2,1.2,-13.95,0,[1.2,1.2,1.2]),mat(-TL*3,1.2,-13.95,0,[1.2,1.2,1.2]),mat(TL*3,1.2,-13.95,0,[1.2,1.2,1.2])]);put('pillar',[-1,1].flatMap(s=>[mat(s*TL*.5,0,-13.7,0,[.6,1.05,.6]),mat(s*TL*1.5,0,-13.7,0,[.6,1.05,.6]),mat(s*10.1,0,-13.6),mat(s*10.1,0,-2.5)]));
   put('shield',[at('shield',-10.42,-4.3,1.4,HX,2),at('shield',10.42,3.6,1.4,-HX,2)]);
   if(e==0){put('book',[at('book',-10,-9.6,2.3,HX),at('book',10,-.8,2.3,-HX)]);put('candle',[[-9.7,-7.6],[9.7,-4.4],[-9.6,2.6],[9.5,4.4]].map(([x,z],i)=>at('candle',x,z,.8,i)),0,'#5a3410');put('rub',[at('rub',9.4,-12.4,1.5,-1),at('rub',-9.5,-12.6,1.2,1)])}
   else{put('coins',[-9.5,9.5].flatMap((x,i)=>[-12.3,-8.6,-1.2,4.4].map((z,j)=>at('coins',x+seed(i,j)*.5,z+seed(j,i),1+seed(i,j+3),j))));put('chestL',[at('chestL',-9.4,-5.6,1.3,HX),at('chestL',9.4,-10.2,1.5,-HX),at('chestL',9.4,1.8,1.2,-HX)]);put('gbars',[at('gbars',-9.5,1.6,1.1,.2),at('gbars',4.9,-12.9,1.2,.1),at('gbars',-4.9,-12.9,1,0)])}
  }else{// dehors : un mur de rochers, puis des arbres ou des cristaux derrière
   const rc=[0,0,'#8f98c4','#6b463c','#a5dcf8'][e],R={rk1:[],rk2:[],rk3:[],rkj:[],rk6:[]},K=Object.keys(R),ring=[];for(let z=-14.5;z<10;z+=2.1)for(const s of[-1,1])ring.push([s*(11.5+seed(z,s)*.7),z,s]);for(let x=-12;x<=12;x+=2.2)if(Math.abs(x)>5)ring.push([x,-15.2-seed(x)*.8,0]);
   ring.forEach(([x,z],i)=>{const k=K[Math.floor(seed(i,e)*5)];R[k].push(at(k,x,z,(e==1?1.7:2.4)+seed(i,7)*1.6,seed(i,3)*6))});for(const k of K)put(k,R[k],rc);
   put('wall',[mat(0,0,-14),...(e==2?[mat(-TL*2,0,-14),mat(TL*2,0,-14)]:[])],e==1?0:rc);put('pillar',[-1,1].flatMap(s=>[mat(s*TL*.5,0,-13.7,0,[.6,1.05,.6]),mat(s*TL*1.5,0,-13.7,0,[.6,1.05,.6])]));
   const far=(n,h,sp=1)=>{const a=[];for(let i=0;i<n;i++){const s=i&1?1:-1,b=i%5==4;a.push([b?s*(3+seed(i,1)*10):s*(13.8+seed(i,2)*3.4*sp),b?-18-seed(i,4)*3:-17+(i/n)*27,h*(.8+seed(i,5)*.5),seed(i,6)*6])}return a};
   if(e==1){const f=far(26,5.6);for(const[j,k]of['tree1','tree3','tree5'].entries())put(k,f.filter((_,i)=>i%3==j).map(([x,z,h,r])=>at(k,x,z,h,r)));const g=[],b=[];for(let i=0;i<210;i++){const ed=i%3;g.push(at('grass',ed?(i&1?1:-1)*(8.2+seed(i,1)*2.6):(seed(i,1)-.5)*18,seed(i,2)*22-13.4,.2+seed(i,3)*.3,seed(i,4)*6))}for(let i=0;i<16;i++)b.push(at('bush',(i&1?1:-1)*(9.9+seed(i,8)*.8),-13+i*1.4,.8+seed(i,9)*.6,i));put('grass',g);put('bush',b)}
   if(e==2){put('bare1',far(9,6).map(([x,z,h,r])=>at('bare1',x,z,h,r)),'#5d5a78');put('bare2',far(10,6.5).map(([x,z,h,r])=>at('bare2',-x,z+1,h,r)),'#5d5a78');const t=[];for(let i=0;i<14;i++)t.push(at('rk4',(i&1?1:-1)*(9.3+seed(i,3)*.9),-12.4+i*1.35,1+seed(i,4)*.7,(seed(i,5)-.5)*.8));put('rk4',t,'#a7add0');put('candle',[-1,1].flatMap((s,i)=>[-10.6,-5.2,.2,5].map((z,j)=>at('candle',s*(8.7+seed(j,i)*.5),z+seed(i,j),.55,j))),0,'#1f7a4c');const g=[];for(let i=0;i<60;i++)g.push(at('grass2',(i&1?1:-1)*(7.8+seed(i,1)*2.8),seed(i,2)*21-13,.4+seed(i,3)*.5,i));put('grass2',g,'#5f8a86')}
   if(e==3){put('rk4',far(26,6).map(([x,z,h,r])=>at('rk4',x*.94,z,h,r)),'#54332c');put('rub',[-1,1].flatMap(s=>[-11.6,-6.8,-1,4].map((z,i)=>at('rub',s*(9.6+seed(i,s)*.5),z,1.1+seed(i,2)*.6,i*2+s))),'#8a5a4c')}
   if(e==4){put('gemL',far(26,5).map(([x,z,h,r])=>at('gemL',x*.94,z,h,r)),'#9fe0ff','#175a94');const t=[],u=[];for(let i=0;i<22;i++)(i%3?t:u).push(at('gemL',(i&1?1:-1)*(9.3+seed(i,3)*1.1),-13+i*.95,.5+seed(i,4)*1.1,i));put('gemL',t,'#b6e8ff','#2478b8');put('gemL',u,'#cfc0ff','#5a3fc0')}
  }
  // lave : flaques qui brûlent
  scene.add(g);return g}
 const lavaM=new T.ShaderMaterial({uniforms:{t:{value:0},c:{value:0}},transparent:true,depthWrite:false,vertexShader:'varying vec2 u;varying vec3 w;void main(){u=position.xz;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',fragmentShader:`uniform float t;varying vec2 u;varying vec3 w;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){float r=length(u)+(n(w.xz*1.8)-.5)*.34;if(r>.93)discard;float a=n(w.xz*1.5+vec2(t*.16,-t*.1)),b=n(w.xz*3.4-vec2(t*.12,t*.2));float k=smoothstep(.35,.75,a*.6+b*.4);vec3 c=mix(vec3(1.,.55,.08),vec3(.75,.10,.01),k);c=mix(c,vec3(.10,.03,.02),smoothstep(.62,.72,a*.55+b*.45));c=mix(c,vec3(.13,.05,.04),smoothstep(.80,.92,r));gl_FragColor=vec4(c*1.15,1.);
#include <colorspace_fragment>
}`}),disc=new T.CircleGeometry(1.15,40).rotateX(-HX);
 return{lavaM,at,tinted,
  set(e){cur&&(cur.visible=false);cur=halls[e]??=hall(e);cur.visible=true},
  pool(x,z,r){const m=new T.Mesh(disc,lavaM);m.position.set(x,.045,z);m.scale.setScalar(r);return m}}}
