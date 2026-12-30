// Les cosmétiques : ils changent l'allure, jamais la force.
import * as T from 'three';
export const TRC=['#ff5a16','#2f8dff','#35d04a','#b04bff','#fff'];// la dernière : arc-en-ciel
const c=new T.Color();export const trc=(i,t)=>i==4?c.setHSL(t*.35%1,.9,.5):c.set(TRC[i]);
export const FIN=[null,{color:'#ffc93a',metalness:.75,roughness:.28,emissive:'#3a1e00'},{color:'#4a2a26',emissive:'#ff3c08',emissiveIntensity:3.2,roughness:.8},{color:'#a8e6ff',emissive:'#1b6fa8',emissiveIntensity:.25,roughness:.12,metalness:.2}];
// applique une finition à un modèle, ou lui rend sa matière d'origine
export function finish(o,i){o.traverse(m=>{if(!m.isMesh)return;const m0=m.userData.m0??=m.material;if(!i){m.material=m0;return}const n=m0.clone(),f=FIN[i];n.color.set(f.color);n.emissive?.set(f.emissive);n.emissiveIntensity=f.emissiveIntensity??1;n.roughness=f.roughness;n.metalness=f.metalness??0;if(i==2&&m0.map)n.emissiveMap=m0.map;if(n._k)n._k.value=1;m.material=n})}
