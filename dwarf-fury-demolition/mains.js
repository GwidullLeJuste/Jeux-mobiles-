// Les deux mains sur l'arme : après l'animation, les bras sont pliés pour que la main arrive sur un point de l'arme.
import * as T from 'three';
const a=new T.Vector3(),b=new T.Vector3(),h=new T.Vector3(),d=new T.Vector3(),n=new T.Vector3(),e=new T.Vector3(),u=new T.Vector3(),v=new T.Vector3(),q=new T.Quaternion(),w=new T.Quaternion(),{sqrt,max,min}=Math;
const os=(g,k)=>(g.userData[k]??=g.getObjectByName(k));
// tourne un os pour amener la direction u sur la direction v (repère du monde)
function vers(o,RQ){q.setFromUnitVectors(u.normalize(),v.normalize());RQ.push([o,o.quaternion.clone()]);o.getWorldQuaternion(w);w.premultiply(q);o.parent.getWorldQuaternion(q);o.quaternion.copy(q.invert().multiply(w));o.updateMatrixWorld(true)}
// c : 'l' ou 'r' ; but : où doit être la paume ; RQ : poses à remettre avant l'image suivante
export function bras(g,c,but,RQ){const U=os(g,'upperarm'+c),L=os(g,'lowerarm'+c),H=os(g,'handslot'+c);if(!U||!L||!H)return;U.getWorldPosition(a);L.getWorldPosition(b);H.getWorldPosition(h);
 const x=a.distanceTo(b),y=b.distanceTo(h);d.copy(but).sub(a);let l=d.length()||.01;d.divideScalar(l);l=max(Math.abs(x-y)+.01,min(x+y-.005,l));
 // le coude garde son côté, un peu vers le bas
 n.copy(b).sub(a);n.y-=.12;n.addScaledVector(d,-n.dot(d));if(n.lengthSq()<1e-5)n.set(0,-1,0);n.normalize();
 const k=(x*x-y*y+l*l)/(2*l);e.copy(a).addScaledVector(d,k).addScaledVector(n,sqrt(max(0,x*x-k*k)));
 u.copy(b).sub(a);v.copy(e).sub(a);vers(U,RQ);L.getWorldPosition(b);H.getWorldPosition(h);u.copy(h).sub(b);v.copy(a).addScaledVector(d,l).sub(b);vers(L,RQ)}
export const epaules=(g,o)=>{os(g,'upperarml').getWorldPosition(a);os(g,'upperarmr').getWorldPosition(b);return o.copy(a).add(b).multiplyScalar(.5)};
export const paume=(g,c,o)=>os(g,'handslot'+c).getWorldPosition(o),slot=(g,c)=>os(g,'handslot'+c);
