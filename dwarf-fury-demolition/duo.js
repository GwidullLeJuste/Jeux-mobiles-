// Jeu à deux, sans serveur à nous.
// canal() porte les messages : la salle de Claude quand la page y est ouverte, sinon BroadcastChannel (deux onglets, pour les essais).
// Dans l'appli des stores, seul canal() change : une liaison directe de téléphone à téléphone.
// lien() ajoute ce qu'il faut pour jouer : qui est avec qui, l'état le plus récent, et des événements jamais perdus et toujours dans l'ordre.
const U=(...a)=>a;
export const DTX={
fr:{b:'Duo',t:'Jouer à deux',c:'Créer une partie',j:'J’ai un code',d:'Donne ce code à ton ami',a:'On attend ton ami…',k:'Tape le code de ton ami',s:'On cherche la partie…',n:'Aucune partie avec ce code',f:'Cette partie est déjà complète',u:'Le duo demande un compte Claude invité sur le jeu',o:'Ton ami est là !',w:'On attend ton ami',z:'À terre !',y:'Ton ami peut te relever',r:'Reste près de lui pour le relever',l:'Ton ami est parti. Tu continues seul !',q:'Retour'},
en:{b:'Duo',t:'Play together',c:'Create a game',j:'I have a code',d:'Give this code to your friend',a:'Waiting for your friend…',k:'Type your friend’s code',s:'Looking for the game…',n:'No game with this code',f:'This game is already full',u:'Duo needs a Claude account invited to the game',o:'Your friend is here!',w:'Waiting for your friend',z:'You’re down!',y:'Your friend can revive you',r:'Stay close to revive them',l:'Your friend left. You play on alone!',q:'Back'},
es:{b:'Dúo',t:'Jugar en pareja',c:'Crear partida',j:'Tengo un código',d:'Dale este código a tu amigo',a:'Esperando a tu amigo…',k:'Escribe el código de tu amigo',s:'Buscando la partida…',n:'Ninguna partida con ese código',f:'La partida ya está completa',u:'El dúo necesita una cuenta de Claude invitada al juego',o:'¡Tu amigo está aquí!',w:'Esperando a tu amigo',z:'¡Has caído!',y:'Tu amigo puede levantarte',r:'Quédate cerca para levantarlo',l:'Tu amigo se ha ido. ¡Sigues solo!',q:'Volver'},
de:{b:'Duo',t:'Zu zweit spielen',c:'Spiel erstellen',j:'Ich habe einen Code',d:'Gib diesen Code weiter',a:'Warten auf deinen Freund…',k:'Code deines Freundes eingeben',s:'Spiel wird gesucht…',n:'Kein Spiel mit diesem Code',f:'Dieses Spiel ist schon voll',u:'Duo braucht ein eingeladenes Claude-Konto',o:'Dein Freund ist da!',w:'Warten auf deinen Freund',z:'Am Boden!',y:'Dein Freund kann dir aufhelfen',r:'Bleib nah dran und hilf ihm auf',l:'Dein Freund ist weg. Du spielst allein weiter!',q:'Zurück'},
it:{b:'Duo',t:'Gioca in due',c:'Crea una partita',j:'Ho un codice',d:'Dai questo codice al tuo amico',a:'Aspettiamo il tuo amico…',k:'Scrivi il codice del tuo amico',s:'Cerchiamo la partita…',n:'Nessuna partita con questo codice',f:'La partita è già piena',u:'Il duo richiede un account Claude invitato al gioco',o:'Il tuo amico è qui!',w:'Aspettiamo il tuo amico',z:'A terra!',y:'Il tuo amico può rialzarti',r:'Resta vicino per rialzarlo',l:'Il tuo amico è uscito. Continui da solo!',q:'Indietro'},
pt:{b:'Duo',t:'Jogar a dois',c:'Criar jogo',j:'Tenho um código',d:'Dá este código ao teu amigo',a:'À espera do teu amigo…',k:'Escreve o código do teu amigo',s:'À procura do jogo…',n:'Nenhum jogo com este código',f:'Este jogo já está cheio',u:'O duo precisa de uma conta Claude convidada para o jogo',o:'O teu amigo chegou!',w:'À espera do teu amigo',z:'Caíste!',y:'O teu amigo pode levantar-te',r:'Fica perto para o levantar',l:'O teu amigo saiu. Continuas sozinho!',q:'Voltar'}};
const dors=t=>new Promise(r=>setTimeout(r,t));
async function canal(nom,rx,mort){
 if(window.claude?.use){const r=await Promise.race([window.claude.use('room'),dors(9000)]);if(!r)throw Error('non');
  const s=await r.join(nom);s.onPeers(({peers})=>{for(const p of peers)if(!p.sameTab&&p.kind!='agent'&&p.presence?.m)rx(p.presence.m)},mort);
  return{post:m=>s.presence({m}).catch(()=>{}),ferme:()=>s.leave().catch(()=>{})}}
 const c=new BroadcastChannel(nom);c.onmessage=e=>rx(e.data);return{post:m=>c.postMessage(JSON.parse(JSON.stringify(m))),ferme:()=>c.close()}}
// cb : ok() la paire est faite · plein() · ev(e) un événement · etat(s) · lit(place) rend l'état à envoyer · perdu()
export async function lien(code,hote,cb){
 const moi=Math.random().toString(36).slice(2,9),MAX=3700;let pair=null,n=0,vuN=0,ack=0,base=1,q=[],vu=0,fin=0,c=null;
 const perdu=()=>{if(fin)return;D.ferme();cb.perdu()};
 // ce qui arrive avant que la partie soit ouverte ici attend son tour, sinon la première salle se perd
 let att=[];const joue=e=>{if(att)return att.push(e);try{cb.ev(e)}catch(x){console.error(x)}};
 function rx(m){if(fin||!m||typeof m!='object'||m.t==moi)return;
  if(!pair){if(hote?m.r=='g'&&!m.p:m.r=='h'&&m.p==moi)pair=m.t;else{if(!hote&&m.r=='h'&&m.p)cb.plein();return}vu=performance.now();cb.ok()}
  if(m.t!=pair||!(m.n>vuN))return;vuN=m.n;vu=performance.now();
  if(m.a>=base){q.splice(0,m.a-base+1);base=m.a+1}
  if(Array.isArray(m.v))for(let i=0;i<m.v.length;i++)if(m.q+i==ack+1){ack++;joue(m.v[i]);if(fin)return}
  if(m.s&&!att)try{cb.etat(m.s)}catch(e){console.error(e)}}
 function pousse(){if(fin||!c)return;if(document.hidden&&pair)return;
  const v=[];let l=120;for(const e of q){const k=JSON.stringify(e).length+1;if(l+k>2900&&v.length)break;l+=k;v.push(e)}
  c.post({t:moi,r:hote?'h':'g',p:pair,n:++n,a:ack,q:base,v,s:pair?cb.lit(MAX-l):null});
  if(pair&&performance.now()-vu>10000)perdu()}
 const D={hote,on:()=>pair,pret(){const l=att||[];att=null;for(const e of l)if(!fin)joue(e)},envoie(e){if(!fin)q.push(e)},ferme(t=0){if(fin)return;if(t)pousse();fin=1;clearInterval(iv);setTimeout(()=>c?.ferme(),t)}};
 let iv=0;c=await canal('tk-'+code,rx,perdu);if(fin){c.ferme();return D}iv=setInterval(pousse,66);pousse();return D}
// ---------- le salon ----------
// part(lien) est appelé quand les deux joueurs sont reliés
export function salon({L,snd,retour,cb,part}){const e=document.createElement('div');e.className='sheet dlg';e.id='duo';e.innerHTML='<div><h2></h2><p></p><div id="dq"></div><button class="b"></button></div>';document.body.insertBefore(e,document.getElementById('ad'));
 const[h,p,q,b]=e.firstChild.children;let l=null,tent=0,lance=0;h.textContent=L.t;b.textContent=L.q;
 const but=(t,c,f)=>{const o=document.createElement('button');o.className=c;o.textContent=t;o.onclick=f;q.append(o);return o},vide=t=>{q.textContent='';q.className='';p.textContent=t;p.className=''};
 const coupe=()=>{tent++;l?.ferme();l=null};
 const reussi=()=>{lance=1;p.textContent=L.o;p.className='ok';snd('win',.5);setTimeout(()=>{const o=l;l=null;lance=0;e.classList.remove('on');part(o);o.pret()},700)};
 const relie=async(code,hote,rate)=>{const t=++tent;try{const o=await lien(code,hote,{...cb,ok:()=>t==tent&&reussi(),plein:()=>t==tent&&rate(L.f),perdu:()=>t==tent&&l?rate(L.n):cb.perdu()});if(t!=tent)return o.ferme();l=o;return 1}catch(x){if(t==tent)rate(L.u)}};
 function debut(){coupe();vide('');q.className='d2';but(L.c,'b p',cree);but(L.j,'b',tape)}
 function cree(){const c=String(1000+Math.floor(Math.random()*9000));vide(L.d);q.className='dc';for(const x of c){const s=document.createElement('b');s.textContent=x;q.append(s)}const a=document.createElement('p');a.textContent=L.a;q.append(a);relie(c,1,m=>{vide(m);p.className='ko'})}
 function tape(m){vide(typeof m=='string'?m:L.k);if(typeof m=='string')p.className='ko';q.className='dk';let c='';const v=document.createElement('div');v.className='dc';q.append(v);const g=document.createElement('div');q.append(g);
  const vu=()=>{v.textContent='';for(let i=0;i<4;i++){const s=document.createElement('b');s.textContent=c[i]||'';v.append(s)}};vu();
  for(const x of['1','2','3','4','5','6','7','8','9','0','⌫']){const o=but(x,'b',()=>{if(c.length>3||lance)return;if(x=='⌫')c=c.slice(0,-1);else c+=x;vu();if(c.length==4){p.className='';p.textContent=L.s;for(const k of g.children)k.disabled=true;let f=0;const rate=m=>{if(f)return;f=1;coupe();tape(m)};relie(c,0,rate).then(k=>{if(k){const t=tent;setTimeout(()=>{if(t==tent&&!lance&&l)rate(L.n)},8000)}})}});g.append(o)}}
 b.onclick=()=>{if(lance)return;coupe();e.classList.remove('on');retour()};
 return{ouvre(){e.classList.add('on');debut()}}}
