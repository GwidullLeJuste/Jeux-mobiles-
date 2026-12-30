// Étincelles, fumée, poussière et flammes : un seul tracé pour toutes.
import * as T from 'three';
export function particules(scene,cam){const N=560,g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));g.setIndex([0,1,2,0,2,3]);
 const A=new T.InstancedBufferAttribute(new Float32Array(N*4),4),B=new T.InstancedBufferAttribute(new Float32Array(N*4),4),D=new T.InstancedBufferAttribute(new Float32Array(N*4),4);for(const a of[A,B,D])a.setUsage(T.DynamicDrawUsage);g.setAttribute('iA',A).setAttribute('iB',B).setAttribute('iC',D);
 // iA : position, taille ; iB : couleur, opacité ; iC : direction, sorte (0 étincelle, 1 fumée, 2 lueur, 3 flamme), graine
 const M=new T.ShaderMaterial({uniforms:{tm:{value:0}},transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,vertexShader:`attribute vec4 iA,iB,iC;varying vec2 q;varying vec4 c;varying vec2 k;
void main(){q=position.xy;c=iB;k=iC.zw;vec4 p=viewMatrix*vec4(iA.xyz,1.);vec2 o=q*iA.w;float kd=iC.z;if(kd<.5){float l=length(iC.xy);vec2 d=l>.001?iC.xy/l:vec2(0,1);o=d*q.y*iA.w*(1.+l*2.2)+vec2(d.y,-d.x)*q.x*iA.w;}else if(kd<1.5){float a=iC.w*6.28+iC.x;o=mat2(cos(a),sin(a),-sin(a),cos(a))*o;}else if(kd>2.5){o.x*=.62;o.y=(q.y+.75)*iA.w;}p.xy+=o;if(kd>2.5)p.z+=.25;gl_Position=projectionMatrix*p;}`,
 fragmentShader:`uniform float tm;varying vec2 q;varying vec4 c;varying vec2 k;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.55);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return n(p)*.5+n(p*2.1+3.)*.28+n(p*4.3+7.)*.15+n(p*9.1)*.07;}
void main(){float r=length(q);vec3 o;float a;
 if(k.x<.5){float s=max(0.,1.-abs(q.x));s*=s;float e=max(0.,1.-q.y*q.y);float v=s*e*c.a;o=c.rgb*v*5.+vec3(1.,.9,.7)*pow(s,5.)*e*c.a*4.;a=v*.2;}
 else if(k.x<1.5){float f=fb(q*1.7+k.y*40.)*1.5-.35;a=smoothstep(1.,.15,r+(.5-f)*.55)*c.a*clamp(f+.35,0.,1.);o=c.rgb*a*(.55+.6*f+.25*q.y);}
 else if(k.x<2.5){a=smoothstep(1.,0.,r);a*=a*c.a;o=c.rgb*a;a=0.;}
 else{vec2 p=vec2(q.x,q.y*.5+.5);float t=tm*2.1+k.y*9.;float w=(fb(vec2(p.x*2.2+k.y*7.,p.y*1.9-t))-.5)*p.y*1.5;float b=1.-smoothstep(.0,.62*pow(1.-p.y,.7)+.02,abs(p.x+w));b*=smoothstep(0.,.12,p.y);float hot=b*(1.15-p.y)*(.7+.6*fb(vec2(p.x*3.,p.y*2.5-t*1.4)));o=mix(c.rgb*vec3(1.,.35,.3),c.rgb,clamp(hot*1.1,0.,1.));o=mix(o,mix(c.rgb,vec3(1.),.75),smoothstep(.75,1.15,hot));o*=hot*5.*c.a;a=clamp(hot,0.,1.)*.35;}
 gl_FragColor=vec4(o,a);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`}),mesh=new T.Mesh(g,M);mesh.frustumCulled=false;mesh.renderOrder=5;scene.add(mesh);
 const L=[],CC={},C=c=>CC[c]??=new T.Color(c),rnd=(a=1)=>(Math.random()-.5)*2*a,_r=new T.Vector3(),_u=new T.Vector3();let n=0;
 const put=(k,x,y,z,s,c,a,dx=0,dy=0,sd=0)=>{if(n>=N)return;const i=n++*4,p=A.array,q=B.array,r=D.array;p[i]=x;p[i+1]=y;p[i+2]=z;p[i+3]=s;q[i]=c.r;q[i+1]=c.g;q[i+2]=c.b;q[i+3]=a;r[i]=dx;r[i+1]=dy;r[i+2]=k;r[i+3]=sd};
 const add=(k,x,y,z,vx,vy,vz,s,l,c,a=1,gr=0,gv=0,dr=0)=>{if(L.length<450)L.push({k,x,y,z,vx,vy,vz,s,l,m:l,c:C(c),a,gr,g:gv,dr,sd:Math.random()})};
 return{mesh,put,add,C,rnd,clear(){L.length=0},
  smoke(x,y,z,m,c,s=.35,a=.4,v=.9){for(let i=0;i<m;i++)add(1,x+rnd(.2),y+rnd(.15),z+rnd(.2),rnd(v),.35+Math.random()*.6,rnd(v),s*(.7+Math.random()*.6),.6+Math.random()*.7,c,a,1.4,0,2.2)},
  sparks(x,y,z,m,c,v=6,s=.035){for(let i=0;i<m;i++)add(0,x,y,z,rnd(v),Math.random()*v*.9,rnd(v),s*(.6+Math.random()*.8),.3+Math.random()*.5,c,1,0,13,.6)},
  tick(dt){for(let i=L.length;i--;){const p=L[i],d=Math.exp(-p.dr*dt);p.l-=dt;if(p.l<=0){L[i]=L[L.length-1];L.pop();continue}p.vy-=p.g*dt;p.vx*=d;p.vy*=p.g?1:d;p.vz*=d;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.y<.04&&p.k==0){p.y=.04;p.vy=Math.abs(p.vy)*.35;p.vx*=.6;p.vz*=.6}}},
  draw(t,extra){n=0;M.uniforms.tm.value=t;_r.setFromMatrixColumn(cam.matrixWorld,0);_u.setFromMatrixColumn(cam.matrixWorld,1);extra(put);for(const p of L){const f=p.l/p.m,s=p.s*(1+p.gr*(1-f));if(p.k==0)put(0,p.x,p.y,p.z,s,p.c,p.a*Math.min(1,f*2),p.vx*_r.x+p.vy*_r.y+p.vz*_r.z,p.vx*_u.x+p.vy*_u.y+p.vz*_u.z);else put(p.k,p.x,p.y,p.z,s,p.c,p.a*Math.min(1,f*1.6)*Math.min(1,(1-f)*8+.2),(1-f)*.8*(p.sd-.5)*3,0,p.sd)}g.instanceCount=n;for(const a of[A,B,D])a.needsUpdate=true}}}
