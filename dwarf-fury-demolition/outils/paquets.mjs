// Regroupe modèles, textures et photos en quelques fichiers : node outils/paquets.mjs
// À relancer après chaque ajout ou changement dans assets/m ou assets/tex.
import{readFileSync as rd,writeFileSync as wr,mkdirSync,rmSync,existsSync}from'fs';import{dirname,basename}from'path';import{createHash}from'crypto';
process.chdir(dirname(new URL(import.meta.url).pathname)+'/..');
const src=rd('game.js','utf8'),M=src.match(/,M=\{(anc:[^}]*)\}/)[1],glb=[...new Set([...M.matchAll(/:'([^']+)'/g)].map(m=>m[1]))],L=new Set(glb.map(f=>`assets/m/${f}.glb`));
for(const f of['dungeon_texture','alt_texture_3_SepiaA','alt_texture_5_NightA','alt_texture_1_Golden'])L.add(`assets/m/${f}.png`);
for(const f of['stone','wood','metal','cloth'])L.add(`assets/tex/${f}.jpg`);
for(const f of glb){const b=rd(`assets/m/${f}.glb`),j=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)));for(const i of j.images||[])if(i.uri&&!i.uri.startsWith('data:'))L.add('assets/m/'+basename(i.uri))}
const manque=[...L].filter(f=>!existsSync(f));if(manque.length)throw Error('introuvable : '+manque);
// Chaque modèle devient du glTF en texte (sa description et ses points en base64) ; ses images restent de vraies images à part.
// Un fichier .glb n'est pas envoyé aux visiteurs d'un lien public, le texte et les images oui.
rmSync('assets/p',{recursive:true,force:true});mkdirSync('assets/p');const EXT={'image/png':'png','image/jpeg':'jpg','image/webp':'webp'},I={},mod=[],lien=n=>'assets/p/'+n;
const image=(b,x)=>{const n=createHash('sha1').update(b).digest('hex').slice(0,8)+'.'+x;wr(lien(n),b);I[lien(n)]=b.length;return n};
for(const f of L){const b=rd(f),x=f.split('.').pop();if(x!='glb')continue;const n=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+n)),B=b.subarray(28+n),im=new Set;
 for(const i of j.images||[]){if(i.bufferView!=null){const v=j.bufferViews[i.bufferView];im.add(i.bufferView);const o=v.byteOffset||0;i.uri=image(B.subarray(o,o+v.byteLength),EXT[i.mimeType]);delete i.bufferView}else i.uri=image(rd('assets/m/'+basename(i.uri)),i.uri.split('.').pop())}
 let o=0;const c=[],nv=[],id=[];(j.bufferViews||[]).forEach((v,k)=>{if(im.has(k))return;const a=v.byteOffset||0,d=B.subarray(a,a+v.byteLength);id[k]=nv.length;nv.push({...v,byteOffset:o});c.push(d,Buffer.alloc(-d.length&3));o+=d.length+3&~3});
 j.bufferViews=nv;for(const a of j.accessors||[]){if(a.bufferView!=null)a.bufferView=id[a.bufferView];if(a.sparse)throw Error('sparse '+f)}if(JSON.stringify(j.extensionsUsed||[]).match(/draco|meshopt/i))throw Error('compressé '+f);j.buffers=[{byteLength:o}];mod.push([f,{gltf:j,bin:Buffer.concat(c).toString('base64')}])}
for(const f of L)if(!f.endsWith('.glb')){const x=f.split('.').pop(),n=image(rd(f),x);I[f]=lien(n)}
const N=4,P=Array.from({length:N},()=>({n:0,l:[]}));for(const m of mod.map(m=>[JSON.stringify(m),m]).sort((a,b)=>b[0].length-a[0].length)){const p=P.reduce((a,b)=>b.n<a.n?b:a);p.l.push(m[0]);p.n+=m[0].length}
const T=[];P.forEach((p,i)=>{const t='[\n'+p.l.join(',\n')+'\n]\n';wr(lien(`m${i}.json`),t);T.push([lien(`m${i}.json`),Buffer.byteLength(t)])});
const im=Object.entries(I).filter(([,v])=>typeof v=='number').sort((a,b)=>b[1]-a[1]),al=Object.fromEntries(Object.entries(I).filter(([,v])=>typeof v=='string'));
wr('paquets.js',`// Écrit par outils/paquets.mjs : fichiers à charger avec leur taille, puis le nom donné à certaines images\nexport const T=${JSON.stringify([...T,...im])};\nexport const ALIAS=${JSON.stringify(al)};\n`);
console.log(mod.length,'modèles',T.map(t=>t[1]),im.length,'images',im.reduce((a,b)=>a+b[1],0));
