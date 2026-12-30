// Regroupe modèles, textures et photos en quelques fichiers : node outils/paquets.mjs
// À relancer après chaque ajout ou changement dans assets/m ou assets/tex.
// Chaque paquet est un GLB valide : un sommaire (extras.f) puis les fichiers bout à bout.
import{readFileSync as rd,writeFileSync as wr,mkdirSync,rmSync,existsSync}from'fs';import{dirname,basename}from'path';
process.chdir(dirname(new URL(import.meta.url).pathname)+'/..');
const src=rd('game.js','utf8'),M=src.match(/,M=\{(anc:[^}]*)\}/)[1],glb=[...new Set([...M.matchAll(/:'([^']+)'/g)].map(m=>m[1]))],L=new Set(glb.map(f=>`assets/m/${f}.glb`));
for(const f of['dungeon_texture','alt_texture_3_SepiaA','alt_texture_5_NightA','alt_texture_1_Golden'])L.add(`assets/m/${f}.png`);
for(const f of['stone','wood','metal','cloth'])L.add(`assets/tex/${f}.jpg`);
for(const f of glb){const b=rd(`assets/m/${f}.glb`),j=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)));for(const i of j.images||[])if(i.uri&&!i.uri.startsWith('data:'))L.add('assets/m/'+basename(i.uri))}
const manque=[...L].filter(f=>!existsSync(f));if(manque.length)throw Error('introuvable : '+manque);
const N=5,P=Array.from({length:N},()=>({n:0,l:[]}));for(const[f,b]of[...L].map(f=>[f,rd(f)]).sort((a,b)=>b[1].length-a[1].length)){const p=P.reduce((a,b)=>b.n<a.n?b:a);p.l.push([f,b]);p.n+=b.length+3&~3}
rmSync('assets/p',{recursive:true,force:true});mkdirSync('assets/p');const T=[];
P.forEach((p,i)=>{let o=0;const bv=[],f={};for(const[n,b]of p.l){f[n]=[o,b.length];bv.push({buffer:0,byteOffset:o,byteLength:b.length});o+=b.length+3&~3}
 let j=Buffer.from(JSON.stringify({asset:{version:'2.0',generator:'tumblekeep'},scene:0,scenes:[{}],buffers:[{byteLength:o}],bufferViews:bv,extras:{f}}));j=Buffer.concat([j,Buffer.alloc(-j.length&3,32)]);
 const h=Buffer.alloc(20);h.write('glTF',0);h.writeUInt32LE(2,4);h.writeUInt32LE(28+j.length+o,8);h.writeUInt32LE(j.length,12);h.write('JSON',16);const c=Buffer.alloc(8);c.writeUInt32LE(o,0);c.write('BIN\0',4);
 wr(`assets/p/p${i}.glb`,Buffer.concat([h,j,c,...p.l.flatMap(([,b])=>[b,Buffer.alloc(-b.length&3)])]));T.push(28+j.length+o)});
wr('paquets.js',`// Écrit par outils/paquets.mjs : tailles des paquets de assets/p\nexport const T=${JSON.stringify(T)};\n`);console.log(L.size,'fichiers',T);
