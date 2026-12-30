// Charge les paquets de modèles et d'images (outils/paquets.mjs). Peu de demandes, et chacune est retentée :
// avec un lien public ou un réseau faible, une seule demande perdue ne doit pas arrêter le jeu.
import{T}from'./paquets.js';
const F=new Map(),pause=t=>new Promise(r=>setTimeout(r,t)),TYPE={png:'image/png',jpg:'image/jpeg',glb:'model/gltf-binary'};
// lit une adresse en entier ; n = taille attendue ; dit(octets) suit la réception ; s'arrête si plus rien n'arrive
async function lire(u,n,dit){const c=new AbortController();let t;const vit=()=>{clearTimeout(t);t=setTimeout(()=>c.abort(),20000)};try{vit();const r=await fetch(u,{signal:c.signal});if(!r.ok)throw Error(r.status);let b;
  if(r.body?.getReader){const g=r.body.getReader(),l=[];let k=0;for(;;){const{done,value}=await g.read();if(done)break;vit();l.push(value);k+=value.length;dit?.(k)}b=new Uint8Array(k);k=0;for(const v of l){b.set(v,k);k+=v.length}}else b=new Uint8Array(await r.arrayBuffer());
  if(n&&b.length!=n)throw Error('coupé '+b.length);return b}finally{clearTimeout(t)}}
export async function tenace(u,n,dit){for(let i=0;;i++)try{return await lire(u,n,dit)}catch(e){dit?.(0);if(i>=6){e.message=u.split('/').pop()+' '+(e.name=='AbortError'?'délai':e.message);throw e}await pause(500*1.8**i+Math.random()*400)}}
function ouvrir(b){const d=new DataView(b.buffer),n=d.getUint32(12,true),o=28+n,f=JSON.parse(new TextDecoder().decode(b.subarray(20,20+n))).extras.f;for(const k in f)F.set(k,b.subarray(o+f[k][0],o+f[k][0]+f[k][1]))}
// p(0..1) : part reçue. Deux paquets à la fois
export async function charger(p){const R=T.map(()=>0),S=T.reduce((a,b)=>a+b),q=T.map((n,i)=>i),un=async()=>{for(let i;(i=q.shift())!=null;)ouvrir(await tenace(`assets/p/p${i}.glb`,T[i],k=>{R[i]=k;p(R.reduce((a,b)=>a+b)/S)}))};await Promise.all([un(),un()])}
export const octets=k=>{const b=F.get(k);if(!b)throw Error('absent '+k);return b.slice().buffer};
const U={};export const adresse=k=>U[k]??=URL.createObjectURL(new Blob([F.get(k)],{type:TYPE[k.split('.').pop()]}));
export const connu=k=>F.has(k);
export const vider=()=>F.clear();
