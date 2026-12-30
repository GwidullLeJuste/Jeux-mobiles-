// Sons du jeu : une seule bande (assets/snd/sons.mp3) découpée en prises, mixée avec panoramique, écho de donjon,
import{tenace}from'./charger.js';
// sifflement continu du boulet, ambiance (torches, courant d'air) et tambours qui suivent le combat.
let AC=null,out,dry,wet,amb,mus,wh,whF,B={},ready=false,last={},prev={},muted=false,beat=0,nextT=0,lev=0;
const NODES={max:26,n:0};
export function wake(){
 if(AC){if(AC.state!='running')AC.resume();return}
 AC=new(window.AudioContext||window.webkitAudioContext)();
 const comp=AC.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=5;comp.attack.value=.003;comp.release.value=.16;
 out=AC.createGain();out.gain.value=muted?0:.95;out.connect(comp).connect(AC.destination);dry=AC.createGain();dry.connect(out);
 // écho d'une salle de pierre, calculé
 const R=AC.sampleRate,L=Math.floor(R*1.5),ir=AC.createBuffer(2,L,R);for(let c=0;c<2;c++){const d=ir.getChannelData(c);let l=0;for(let i=0;i<L;i++){const t=i/L,k=.55-.42*t;l+=((Math.random()*2-1)-l)*k;d[i]=l*(1-t)**3.2*(i<R*.012?0:1)}}
 const cv=AC.createConvolver();cv.buffer=ir;wet=AC.createGain();wet.gain.value=.5;wet.connect(cv).connect(out);
 amb=AC.createGain();amb.gain.value=.5;amb.connect(out);mus=AC.createGain();mus.gain.value=.5;mus.connect(dry);const ms=AC.createGain();ms.gain.value=.5;mus.connect(ms).connect(wet);
 // souffle du boulet
 const nb=AC.createBuffer(1,R*2,R),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;const ns=AC.createBufferSource();ns.buffer=nb;ns.loop=true;whF=AC.createBiquadFilter();whF.type='bandpass';whF.Q.value=1.3;whF.frequency.value=200;wh=AC.createGain();wh.gain.value=0;ns.connect(whF).connect(wh).connect(dry);ns.start();
 Promise.all([tenace('assets/snd/sons.mp3').then(b=>AC.decodeAudioData(b.buffer)),tenace('assets/snd/sons.json').then(b=>JSON.parse(new TextDecoder().decode(b)))]).then(([a,m])=>{const s=a.getChannelData(0),r=a.sampleRate;for(const k in m)B[k]=m[k].map(([t,d])=>{const o=Math.floor(t*r),n=Math.floor(d*r),x=s.slice(o,o+n);
   if(k=='fire'||k=='wind'){const f=Math.floor(r*.4),q=x.slice(0,n-f);for(let i=0;i<f;i++){const u=i/f;q[i]=q[i]*Math.sqrt(u)+x[n-f+i]*Math.sqrt(1-u)}const c=AC.createBuffer(1,q.length,r);c.copyToChannel(q,0);return c}
   const c=AC.createBuffer(1,x.length,r);c.copyToChannel(x,0);return c});ready=true;bed('fire',.3);bed('wind',.2);nextT=AC.currentTime+.1}).catch(()=>{});
}
function bed(k,v){const s=AC.createBufferSource(),g=AC.createGain();s.buffer=B[k][0];s.loop=true;g.gain.value=v;s.connect(g).connect(amb);s.start()}
function take(k){const a=B[k];if(!a)return null;let i=Math.floor(Math.random()*a.length);if(a.length>1&&i==prev[k])i=(i+1)%a.length;prev[k]=i;return a[i]}
// k : nom, v : volume, p : hauteur, x : place gauche/droite (-1 à 1), e : écho, gap : délai minimum entre deux
export function snd(k,v=.6,{p=1,x=0,e=.35,gap=.045,at=0,bus}={}){
 if(!ready||muted)return;const t=AC.currentTime;if(!at){if(t-(last[k]??-9)<gap||NODES.n>=NODES.max)return;last[k]=t}
 const b=take(k);if(!b)return;const s=AC.createBufferSource(),g=AC.createGain();s.buffer=b;s.playbackRate.value=p*(bus?1:.94+Math.random()*.12);g.gain.value=v;s.connect(g);let o=g;if(x&&AC.createStereoPanner){const q=AC.createStereoPanner();q.pan.value=Math.max(-.8,Math.min(.8,x));g.connect(q);o=q}
 o.connect(bus||dry);if(!bus&&e){const w=AC.createGain();w.gain.value=e;o.connect(w).connect(wet)}if(!bus){NODES.n++;s.onended=()=>NODES.n--}s.start(at||0)}
export function mute(m){muted=!!m;if(out)out.gain.value=m?0:.95}
export function speed(s){if(!wh)return;s=+s||0;const k=Math.max(0,Math.min(1,(s-5)/20)),t=AC.currentTime;wh.gain.setTargetAtTime(muted?0:k*k*.5,t,.04);whF.frequency.setTargetAtTime(170+k*900,t,.05)}
// tambours de guerre : 0 calme, 1 combat, 2 golem
const PAT=[['x.......x.......','................','................'],['x.....x...x.....','....o..o....o.oo','....a.......a...'],['x..x..x...x..x..','..o.o..o..o.o.oo','....a.....a.a...']];
export function drums(l){lev=l;if(!ready||muted||AC.state!='running')return;const d=60/[66,84,100][lev]/4;if(nextT<AC.currentTime-.3)nextT=AC.currentTime+.05;while(nextT<AC.currentTime+.18){const i=beat%16,q=PAT[lev],a=i%8==0?1:.75;if(q[0][i]=='x')snd('kick',.8*a,{at:nextT,p:.85,bus:mus});if(q[1][i]=='o')snd('tom',.42*(.7+Math.random()*.4),{at:nextT,p:[.8,.8,1][beat%3],bus:mus});if(q[2][i]=='a')snd('anvil',.2,{at:nextT,bus:mus});nextT+=d;beat++}}
export const state=()=>({ready,n:NODES.n,k:Object.keys(B).length,ac:AC&&AC.state});
