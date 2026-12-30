// Charge les paquets de modèles et d'images (outils/paquets.mjs). Peu de demandes, et chacune est retentée :
// avec un lien public ou un réseau faible, une seule demande perdue ne doit pas arrêter le jeu.
import{T,ALIAS}from'./paquets.js';
const F=new Map(),pause=t=>new Promise(r=>setTimeout(r,t)),TYPE={png:'image/png',jpg:'image/jpeg',webp:'image/webp'};
// lit une adresse en entier ; n = taille attendue ; dit(octets) suit la réception ; s'arrête si plus rien n'arrive
async function lire(u,n,dit){const c=new AbortController();let t;const vit=()=>{clearTimeout(t);t=setTimeout(()=>c.abort(),20000)};try{vit();const r=await fetch(u,{signal:c.signal});if(!r.ok)throw Error(r.status);let b;
  if(r.body?.getReader){const g=r.body.getReader(),l=[];let k=0;for(;;){const{done,value}=await g.read();if(done)break;vit();l.push(value);k+=value.length;dit?.(k)}b=new Uint8Array(k);k=0;for(const v of l){b.set(v,k);k+=v.length}}else b=new Uint8Array(await r.arrayBuffer());
  if(n&&b.length!=n)throw Error('coupé '+b.length);return b}finally{clearTimeout(t)}}
export async function tenace(u,n,dit){for(let i=0;;i++)try{return await lire(u,n,dit)}catch(e){dit?.(0);if(i>=6){e.message=u.split('/').pop()+' '+(e.name=='AbortError'?'délai':e.message);throw e}await pause(500*1.8**i+Math.random()*400)}}
// remonte un modèle : en-tête, description, points
function monter({gltf,bin}){let j=new TextEncoder().encode(JSON.stringify(gltf));const p=-j.length&3,s=atob(bin),n=s.length,b=new Uint8Array(28+j.length+p+n),d=new DataView(b.buffer);b.fill(32,20,20+j.length+p);b.set(j,20);j=j.length+p;
 [0x46546c67,2,b.length,j,0x4e4f534a].forEach((v,i)=>d.setUint32(i*4,v,true));d.setUint32(20+j,n,true);d.setUint32(24+j,0x4e4942,true);for(let i=0,o=28+j;i<n;i++)b[o+i]=s.charCodeAt(i);return b}
function ouvrir(k,b){if(k.endsWith('.json'))for(const[n,m]of JSON.parse(new TextDecoder().decode(b)))F.set(n,m);else F.set(k,b)}
// p(0..1) : part reçue. Quatre fichiers à la fois
export async function charger(p){const R=T.map(()=>0),S=T.reduce((a,b)=>a+b[1],0),q=T.map((n,i)=>i),un=async()=>{for(let i;(i=q.shift())!=null;)ouvrir(T[i][0],await tenace(T[i][0],T[i][1],k=>{R[i]=k;p(R.reduce((a,b)=>a+b)/S)}))};await Promise.all([un(),un(),un(),un()])}
export const octets=k=>{const b=F.get(k);if(!b)throw Error('absent '+k);return monter(b).buffer};
const U={};export const adresse=k=>U[k=ALIAS[k]||k]??=URL.createObjectURL(new Blob([F.get(k)],{type:TYPE[k.split('.').pop()]}));
export const connu=k=>F.has(k);
export const vider=()=>F.clear();
