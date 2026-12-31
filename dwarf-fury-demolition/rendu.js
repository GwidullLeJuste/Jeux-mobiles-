// Rendu réaliste : matières photo projetées (grain, relief, rugosité), carte d'environnement, reflet au sol, occlusion, halo, brume, étalonnage.
import * as T from 'three';import{adresse}from'./charger.js';
const TN=['stone','wood','cloth','metal'],V2=()=>new T.Vector2();
// genre de matière selon le modèle : 0 sol, 1 pierre, 2 objets, 3 personnages et armes, 4 végétation, 5 cristal
export const genre=k=>/^(anc|shot|bowA|swC|shi|arB|book_|wanB|gam)$/.test(k)?2:/^(floor|dirt|dirtR)$/.test(k)?0:/^(wall|wcr|wga|wsh|wca|door|pillar|column|rk|rub|bricks)/.test(k)?1:/^(tree|bare|bush|grass)/.test(k)?4:/^gem/.test(k)?5:/^(barrel|box|book|candle|barr|banner|torch|chest|coin|gbars|shield)/.test(k)?2:3;
const GLSL=`precision highp sampler2DArray;uniform sampler2DArray uDet;uniform sampler2D uCls,uRef;uniform mat4 uRM;uniform float uRK,uSc,uKp,uWet,uIce,uMist;uniform vec3 uRim,uSunV,uSunC;varying vec3 vP;varying vec3 vPN;varying vec3 vW;
float gR,gM,gB,gWet,gLeaf;vec3 gG;
void tri(float ly,vec3 p,out vec3 g,out float d){vec3 w=abs(normalize(vPN));w*=w;w*=w;w/=w.x+w.y+w.z;vec3 a=texture(uDet,vec3(p.zy,ly)).xyz,b=texture(uDet,vec3(p.xz,ly)).xyz,c=texture(uDet,vec3(p.xy,ly)).xyz;d=a.z*w.x+b.z*w.y+c.z*w.z;a=a*2.-1.;b=b*2.-1.;c=c*2.-1.;g=-(vec3(0,a.y,a.x)*w.x+vec3(b.x,0,b.y)*w.y+vec3(c.x,c.y,0)*w.z);}
vec3 bump(vec3 P,vec3 N,vec3 g){vec3 X=dFdx(P),Y=dFdy(P),R1=cross(Y,N),R2=cross(N,X);float D=dot(X,R1)*(gl_FrontFacing?1.:-1.);vec2 h=vec2(dot(g,dFdx(vP)),dot(g,dFdy(vP)))*uSc;return normalize(abs(D)*N-sign(D)*(h.x*R1+h.y*R2)+N*1e-9);}
`;
const MAP=`#include <map_fragment>
{vec3 c=diffuseColor.rgb;
#ifdef USE_MAP
#if KIND<3
 c=texture2D(uCls,vMapUv).rgb;
#else
 c=texture2D(map,vMapUv).rgb;
#endif
#endif
 c=pow(c,vec3(.4545));float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b)),sat=(mx-mn)/max(mx,.001),ly,k,d;vec3 p=vP/uSc;gWet=0.;gLeaf=0.;
#if KIND==0
 ly=0.;gM=0.;gR=.92;k=.5;gB=.85;p=p.zyx;
#elif KIND==1
 ly=0.;gM=0.;gR=.9;k=1.05;gB=1.3;
#elif KIND==2
 bool br=c.r>c.g&&c.g>=c.b&&sat>.32,gold=br&&mx>.8&&c.g>.55*c.r;
 if(gold){ly=3.;k=.8;gB=.8;gM=.9;gR=.3;}else if(br){ly=1.;k=1.3;gB=1.35;gM=0.;gR=.74;}else if(sat<.3){ly=3.;k=1.2;gB=1.2;gM=.75;gR=.46;}else{ly=2.;k=1.;gB=1.2;gM=0.;gR=.95;}
#elif KIND==3
 bool skin=c.r>c.g&&c.g>c.b&&mx>.72&&sat>.2&&sat<.55;
 if(skin){ly=2.;k=.35;gB=.35;gM=0.;gR=.58;gLeaf=.35;}else if(sat<.2&&mx<.74){ly=3.;k=1.1;gB=1.;gM=.72;gR=.42;}else if(sat<.28){ly=0.;k=.8;gB=.8;gM=0.;gR=.62;gLeaf=.15;}else if(c.r>c.g&&c.g>c.b&&sat>.35&&mx<.62){ly=2.;k=1.2;gB=1.2;gM=0.;gR=.66;}else{ly=2.;k=1.;gB=1.2;gM=0.;gR=.88;}
#elif KIND==4
 if(c.g>=c.r){ly=0.;k=1.35;gB=1.5;gM=0.;gR=.82;gLeaf=1.;}else{ly=1.;k=1.4;gB=1.5;gM=0.;gR=.92;}
#else
 ly=0.;k=.35;gB=.3;gM=0.;gR=.1;gLeaf=.8;
#endif
 tri(ly,p,gG,d);
#if KIND<2
 vec3 g2;float d2,d3;tri(0.,p*.31+.37,g2,d2);d3=texture(uDet,vec3(p.xz*.09+p.y*.07,0.)).z;gG+=g2*.8;d=d*.65+d2*.35;
 diffuseColor.rgb*=mix(vec3(.72,.7,.68),vec3(1.12,1.07,1.02),smoothstep(.3,.7,d3*.6+d2*.4));
#if KIND==0
 gWet=smoothstep(.55,.42,d3*.6+d2*.25+d*.15)*uWet;gWet=max(gWet,uIce*smoothstep(.3,.55,d3));gR=mix(gR,.14,gWet);gB*=1.-gWet*.8;float gv=smoothstep(.985,.9,normalize(vPN).y);diffuseColor.rgb*=1.-.6*gv;gWet*=1.-gv;diffuseColor.rgb*=1.-.4*gWet*(1.-uIce);
#else
 diffuseColor.rgb*=mix(.55,1.,smoothstep(0.,1.1,vW.y+d*.5));
#endif
#endif
 diffuseColor.rgb*=clamp(1.+(d-.5)*k*2.6,.25,1.9);gR=clamp(gR+(.5-d)*.5,.08,1.);gG*=gB;
 if(uKp>.5){gR=clamp(roughness+(.5-d)*.35,.06,1.);gM=metalness;}}`;
export async function rendu({ren,scene,cam,G,cls,sun}){
 const TEX=await(async()=>{const im=await Promise.all(TN.map(n=>new Promise((y,z)=>{const i=new Image();i.onload=()=>y(i);i.onerror=()=>z(Error('image '+n));i.src=adresse('assets/tex/'+n+'.jpg')})));
  const N=512,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d',{willReadFrequently:true}),d=new Uint8Array(N*N*4*4);im.forEach((i,k)=>{x.drawImage(i,0,0,N,N);d.set(x.getImageData(0,0,N,N).data,k*N*N*4);});
  const t=new T.DataArrayTexture(d,N,N,4);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t})();
 const U={uDet:{value:TEX},uCls:{value:cls},uRef:{value:null},uRM:{value:new T.Matrix4()},uRK:{value:0},uWet:{value:0},uIce:{value:0},uMist:{value:0},uRim:{value:new T.Color()},uSunV:{value:new T.Vector3()},uSunC:{value:new T.Color()}},SC=[1.9,1.9,1.3,.85,1.1,1.6];
 const pc=T.Material.prototype.clone;
 // une copie de matière garde son grain : on repose le shader à chaque clone
 function mat(m,kind){if(m._r)return m;m._r=1;m._k={value:0};m.envMapIntensity=kind==3?.95:kind==5?1.4:.55;m.roughness=1;m.metalness=1;m.clone=function(){const q=pc.call(this);q._r=0;const kp=this._k.value,r=this.roughness,t=this.metalness;mat(q,kind);if(kp){q._k.value=1;q.roughness=r;q.metalness=t}return q};
  m.customProgramCacheKey=()=>'rl'+kind;m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.uniforms.uSc={value:SC[kind]};s.uniforms.uKp=m._k;
   s.vertexShader='varying vec3 vP;varying vec3 vPN;varying vec3 vW;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
{vec4 q=vec4(transformed,1.);mat4 M=modelMatrix;
#ifdef USE_INSTANCING
 M=M*instanceMatrix;
#endif
 vW=(M*q).xyz;
#if ${kind<2?1:0} && defined(USE_INSTANCING)
 vP=vW;vPN=normalize(mat3(M)*normal);
#else
 vP=position*vec3(length(M[0].xyz),length(M[1].xyz),length(M[2].xyz));vPN=normal;
#endif
}`);
   s.fragmentShader=`#define KIND ${kind}\n`+GLSL+s.fragmentShader.replace('#include <map_fragment>',MAP)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=gR;').replace('#include <metalnessmap_fragment>','float metalnessFactor=gM;')
   .replace('#include <normal_fragment_maps>','normal=bump(-vViewPosition,normal,gG);')
   .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\n{vec3 a=dFdx(normal),b=dFdy(normal);material.roughness=min(1.,sqrt(material.roughness*material.roughness+min(.45,.9*(dot(a,a)+dot(b,b)))));}')
   .replace('#include <opaque_fragment>',`{vec3 V=normalize(vViewPosition);float nv=clamp(dot(normal,V),0.,1.);
`+(kind==0?`if(uRK>0.){vec4 q=uRM*vec4(vW,1.);vec3 nw=inverseTransformDirection(normal,viewMatrix);vec2 uv=q.xy/q.w+nw.xz*.05;float fr=.14+.86*pow(1.-nv,4.);outgoingLight+=clamp(textureLod(uRef,uv,mix(3.4,.8,gWet)).rgb,0.,6.)*uRK*mix(.05,1.,gWet)*(fr+.18);}`:kind==3?'outgoingLight+=uRim*pow(1.-nv,3.)*(.35+.65*max(inverseTransformDirection(normal,viewMatrix).y,0.));':'')+`
if(gLeaf>0.){float b=pow(max(dot(-normal,uSunV),0.),1.2)*.55+pow(max(dot(-V,uSunV),0.),3.)*.5;outgoingLight+=diffuseColor.rgb*uSunC*b*gLeaf*.35;}outgoingLight=clamp(outgoingLight,0.,20.);}
#include <opaque_fragment>`)
   .replace('#include <fog_fragment>',`#include <fog_fragment>
#ifdef USE_FOG
 {float h=exp(-max(vW.y,0.)*1.15)*smoothstep(7.,24.,vFogDepth)*uMist;gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor*1.5,h);}
#endif`)};
  return m}
 for(const k in G)G[k].scene.traverse(o=>{if(o.isMesh&&k!='ball'&&k!='link'&&o.material.isMeshStandardMaterial){if(o.material.map)o.material.map.anisotropy=4;mat(o.material,/door$/.test(o.name)&&k=='door'?2:genre(k))}});
 // carte d'environnement : ce que les matières brillantes reflètent, une par décor
 const EN={},env=v=>EN[v.bg]??=(()=>{const s=new T.Scene(),b=(c,i,x,y,z,a,q,d)=>{const m=new T.Mesh(new T.BoxGeometry(a,q,d),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i)}));m.position.set(x,y,z);s.add(m)};s.background=new T.Color(v.bg).multiplyScalar(v.out?1.1:.8);b(v.hemi[1],.5,0,-6,0,30,.2,30);b(v.fire[0],8,-3,1.5,-9,1.2,1.8,.4);b(v.fire[0],8,3,1.5,-9,1.2,1.8,.4);b(v.sun[0],v.out?7:2.6,-6,9,5,6,.3,5);b(v.hemi[0],v.out?1.6:1,8,4,3,.3,5,6);const p=new T.PMREMGenerator(ren),t=p.fromScene(s,.03).texture;p.dispose();return t})();
 // ---------- étages de l'image ----------
 const HF=ren.extensions.has('EXT_color_buffer_float')||ren.extensions.has('EXT_color_buffer_half_float'),mk=(o={})=>new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,depthBuffer:false,...o});
 let RT=null,RR=null,AO=null,B1=[],B2=[],lvl=2,W=2,H=2,mir=0;const O={noRef:[],lvl:()=>lvl,U,mat,env};
 const qs=new T.Scene(),qc=new T.OrthographicCamera(-1,1,1,-1,0,1),qm=new T.Mesh(new T.PlaneGeometry(2,2));qm.frustumCulled=false;qs.add(qm);
 const QV='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',mkQ=(un,fs)=>new T.ShaderMaterial({uniforms:un,vertexShader:QV,fragmentShader:'varying vec2 u;\n'+fs,depthTest:false,depthWrite:false});
 const aoM=mkQ({tD:{value:null},iP:{value:new T.Matrix4()},px:{value:V2()},pr:{value:1}},`uniform sampler2D tD;uniform mat4 iP;uniform vec2 px;uniform float pr;
vec3 vp(vec2 q){vec4 p=iP*vec4(vec3(q,texture2D(tD,q).x)*2.-1.,1.);return p.xyz/p.w;}
void main(){vec3 p=vp(u),a=vp(u+vec2(px.x,0.))-p,b=p-vp(u-vec2(px.x,0.)),c=vp(u+vec2(0.,px.y))-p,d=p-vp(u-vec2(0.,px.y));vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
 float r=.75*pr/-p.z,s=0.,t=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;for(int i=0;i<10;i++){float f=(float(i)+.6)/10.,g=t+float(i)*2.4;vec3 v=vp(u+vec2(cos(g),sin(g))*vec2(px.y>0.?px.x/px.y:1.,1.)*r*f)-p;float l=dot(v,v);s+=max(dot(v,n)-.03,0.)/(l+.02)*max(0.,1.-l/.8);}
 gl_FragColor=vec4(vec3(clamp(1.-s*.17,0.,1.)),1.);}`);
 const brM=mkQ({t:{value:null}},'uniform sampler2D t;void main(){vec3 c=min(texture2D(t,u).rgb,vec3(12.));float m=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(1.,2.4,m),1.);}');
 const blM=mkQ({t:{value:null},d:{value:V2()}},'uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,u).rgb*.227;c+=(texture2D(t,u+d*1.38).rgb+texture2D(t,u-d*1.38).rgb)*.316;c+=(texture2D(t,u+d*3.23).rgb+texture2D(t,u-d*3.23).rgb)*.07;gl_FragColor=vec4(c,1.);}');
 const fiM=mkQ({t:{value:null},a:{value:null},b1:{value:null},b2:{value:null},ap:{value:V2()},ak:{value:0}},`uniform sampler2D t,a,b1,b2;uniform vec2 ap;uniform float ak;
void main(){vec3 c=texture2D(t,u).rgb;if(ak>0.){float o=0.;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)o+=texture2D(a,u+vec2(float(i),float(j))*ap*1.3).r;c*=mix(1.,o/9.,ak);}
 c+=texture2D(b1,u).rgb*.3+texture2D(b2,u).rgb*.35;float g=dot(c,vec3(.25,.6,.15));c=mix(vec3(g),c,1.06);c*=mix(vec3(.92,.98,1.1),vec3(1.05,1.,.95),smoothstep(0.,.5,g));vec2 v=u-.5;c*=1.-dot(v,v)*.55;
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`);fiM.toneMapped=true;
 const pass=(m,to)=>{qm.material=m;ren.setRenderTarget(to);ren.render(qs,qc)},rc=new T.PerspectiveCamera(),RB=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),_d=new T.Vector3();rc.up.set(0,-1,0);
 O.size=(w,h,pr,l=lvl)=>{for(const r of[RT,RR,AO,...B1,...B2])r?.dispose();RT?.depthTexture?.dispose();RT=RR=AO=null;B1=[];B2=[];lvl=HF?l:0;ren.setPixelRatio(pr);ren.setSize(w,h,false);W=Math.max(2,Math.round(w*pr));H=Math.max(2,Math.round(h*pr));const sm=lvl==2?2048:1024;if(sun.shadow.mapSize.x!=sm){sun.shadow.mapSize.set(sm,sm);sun.shadow.map?.dispose();sun.shadow.map=null}
  U.uRK.value=0;if(!lvl)return;RT=mk({samples:lvl==2?4:2,depthBuffer:true});if(lvl==2){RT.depthTexture=new T.DepthTexture(4,4,T.UnsignedIntType);AO=mk();AO.setSize(W>>1,H>>1);RR=mk({depthBuffer:true,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});RR.setSize(W>>1,H>>1)}RT.setSize(W,H);B1=[mk(),mk()];B2=[mk(),mk()];for(const b of B1)b.setSize(W>>2,H>>2);for(const b of B2)b.setSize(W>>4,H>>4)};
 // réglages d'un décor : reflets, brume, contour éclairé, soleil qui traverse les feuilles
 O.set=(v,o)=>{scene.environment=env(v);U.uWet.value=o.wet;U.uIce.value=o.ice||0;U.uMist.value=o.mist;mir=o.wet||o.ice?1:0;U.uRim.value.set(v.fire[0]).lerp(new T.Color(v.sun[0]),.5).multiplyScalar(o.rim??.5);U.uSunC.value.set(v.sun[0]).multiplyScalar(v.sun[1])};
 O.draw=()=>{const l=RT?lvl:0;cam.updateMatrixWorld();U.uSunV.value.copy(sun.position).sub(sun.target.position).normalize().transformDirection(cam.matrixWorldInverse);
  if(l==2&&mir){rc.fov=cam.fov;rc.aspect=cam.aspect;rc.near=cam.near;rc.far=45;rc.updateProjectionMatrix();cam.getWorldDirection(_d);rc.position.set(cam.position.x,-cam.position.y,cam.position.z);rc.lookAt(cam.position.x+_d.x,-cam.position.y-_d.y,cam.position.z+_d.z);rc.updateMatrixWorld();U.uRM.value.multiplyMatrices(RB,rc.projectionMatrix).multiply(rc.matrixWorldInverse);
   const hid=[];for(const o of O.noRef)if(o.visible){o.visible=false;hid.push(o)}U.uRK.value=0;U.uRef.value=null;ren.setRenderTarget(RR);ren.render(scene,rc);ren.shadowMap.autoUpdate=false;for(const o of hid)o.visible=true;U.uRK.value=.85;U.uRef.value=RR.texture}else U.uRK.value=0;
  ren.setRenderTarget(l?RT:null);ren.render(scene,cam);ren.shadowMap.autoUpdate=true;O.calls=ren.info.render.calls;O.tris=ren.info.render.triangles;if(!l)return;
  if(l==2){const q=aoM.uniforms;q.tD.value=RT.depthTexture;q.iP.value.copy(cam.projectionMatrixInverse);q.px.value.set(1/W,1/H);q.pr.value=cam.projectionMatrix.elements[5]*.5;pass(aoM,AO)}
  brM.uniforms.t.value=RT.texture;pass(brM,B1[0]);const bl=(s,d,x,y)=>{blM.uniforms.t.value=s.texture;blM.uniforms.d.value.set(x,y);pass(blM,d)},b=B1[0],c=B2[0];bl(b,B1[1],1/b.width,0);bl(B1[1],b,0,1/b.height);bl(b,B2[1],1/c.width,0);bl(B2[1],c,0,1/c.height);bl(c,B2[1],2/c.width,0);bl(B2[1],c,0,2/c.height);
  const f=fiM.uniforms;f.t.value=RT.texture;f.b1.value=b.texture;f.b2.value=c.texture;f.ak.value=AO?1:0;f.a.value=AO&&AO.texture;if(AO)f.ap.value.set(1/AO.width,1/AO.height);pass(fiM,null)};
 return O}
