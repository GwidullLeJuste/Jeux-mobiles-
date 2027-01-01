// Calendrier des cadeaux : sept jours, puis on recommence avec un peu plus de pièces. Un jour manqué ne fait rien perdre.
import{CADEAUX,SANS_STYLE,SEMAINE,STYLE}from'./prix.js';
export const JT={
fr:{h:'Cadeau du jour',j:'Jour {0}',p:'Prendre',x:'▶ Pub : ×2',f:'Forge +{0}',a:'Arme +{0}',s:'Style',df:'{0} : niveau +{1} à la forge',da:'{0} : niveau +{1}',ds:'Nouveau style : {0}',dc:'{0} pièces',r:'Reviens demain pour le jour {0}.',m:'Un jour manqué ne fait rien perdre.'},
en:{h:'Daily gift',j:'Day {0}',p:'Take it',x:'▶ Ad: ×2',f:'Forge +{0}',a:'Weapon +{0}',s:'Style',df:'{0}: forge level +{1}',da:'{0}: level +{1}',ds:'New style: {0}',dc:'{0} coins',r:'Come back tomorrow for day {0}.',m:'Miss a day and you lose nothing.'},
es:{h:'Regalo del día',j:'Día {0}',p:'Recoger',x:'▶ Anuncio: ×2',f:'Forja +{0}',a:'Arma +{0}',s:'Estilo',df:'{0}: nivel +{1} en la forja',da:'{0}: nivel +{1}',ds:'Nuevo estilo: {0}',dc:'{0} monedas',r:'Vuelve mañana para el día {0}.',m:'Si faltas un día, no pierdes nada.'},
de:{h:'Tagesgeschenk',j:'Tag {0}',p:'Nehmen',x:'▶ Werbung: ×2',f:'Schmiede +{0}',a:'Waffe +{0}',s:'Stil',df:'{0}: Schmiedestufe +{1}',da:'{0}: Stufe +{1}',ds:'Neuer Stil: {0}',dc:'{0} Münzen',r:'Komm morgen für Tag {0} wieder.',m:'Ein verpasster Tag kostet dich nichts.'},
it:{h:'Regalo del giorno',j:'Giorno {0}',p:'Prendi',x:'▶ Pubblicità: ×2',f:'Forgia +{0}',a:'Arma +{0}',s:'Stile',df:'{0}: livello forgia +{1}',da:'{0}: livello +{1}',ds:'Nuovo stile: {0}',dc:'{0} monete',r:'Torna domani per il giorno {0}.',m:'Se salti un giorno non perdi nulla.'},
pt:{h:'Presente do dia',j:'Dia {0}',p:'Pegar',x:'▶ Anúncio: ×2',f:'Forja +{0}',a:'Arma +{0}',s:'Estilo',df:'{0}: nível +{1} na forja',da:'{0}: nível +{1}',ds:'Novo estilo: {0}',dc:'{0} moedas',r:'Volte amanhã para o dia {0}.',m:'Se faltar um dia, não perde nada.'}};
// numéro du jour à l'heure du téléphone
const jour=()=>{const t=Date.now();return Math.floor((t-new Date(t).getTimezoneOffset()*6e4)/864e5)};
// h : ce que le jeu prête (état S, save, sheet, ad, snd, F, T textes, im images, nom des choses, fini quand on ferme)
export function calendrier(h){const{S,F,T}=h,$=i=>document.getElementById(i);let vu=0;
 const J=()=>{const j=S.j??={n:0,d:0},d=jour();if(d<j.d){j.d=d;h.save()}return j}, // horloge reculée : on repart d'aujourd'hui, le prochain cadeau est pour demain
 pret=()=>jour()>J().d,
 // style offert : le moins cher de ceux qui manquent
 style=()=>STYLE.flatMap((l,g)=>l.map((c,i)=>({g,i,c}))).filter(o=>o.i&&!S.st[o.g][o.i]).sort((a,b)=>a.c-b.c)[0],
 forge=()=>S.up.indexOf(Math.min(...S.up)),
 don=(i,sem)=>{const c=CADEAUX[i],s=c.s&&style();return{...c,s,c:c.c?Math.round((c.s&&!s?SANS_STYLE:c.c)*SEMAINE(sem)/10)*10:0}};
 const image=g=>g.s?h.im.style(g.s):g.f?h.im.forge():g.a?h.im.arme():h.im.pieces(g.c),
 mot=(g,m=1)=>g.f?F(T.f,g.f*m):g.a?F(T.a,g.a*m):(g.s?T.s+' + ':'')+`<span class="cn">${g.c*m}</span>`,
 phrase=(g,m=1)=>[g.s&&F(T.ds,h.nom.style(g.s)),g.f&&F(T.df,h.nom.forge(forge()),g.f*m),g.a&&F(T.da,h.nom.arme(),g.a*m),g.c&&F(T.dc,g.c*m)].filter(Boolean).join(' + ');
 function dessine(pris,texte){const j=J(),t=pris||!pret()?j.n-1:j.n,c=((t%7)+7)%7,sem=Math.floor(Math.max(0,t)/7),fait=pris||!pret();$('jh').textContent=T.h;const l=$('jg');l.textContent='';
  for(let i=0;i<7;i++){const e=document.createElement('div'),g=i==c&&pris?pris:don(i,sem);e.className=i<c||i==c&&fait?'ok':i==c?'au':'';if(i==c&&pris)e.classList.add('neuf');e.innerHTML=`<small></small>${image(g)}<b>${mot(g,i==c&&pris?pris.m:1)}</b>`;e.firstChild.textContent=F(T.j,i+1);l.append(e)}
  $('jt').textContent=texte||(fait?F(T.r,(c+1)%7+1):phrase(don(c,sem)));$('jm').textContent=fait?F(T.r,(c+1)%7+1):T.m;if(fait&&!texte)$('jm').textContent=T.m;
  $('jpr').textContent=fait?'OK':T.p;$('jx').style.display=fait?'none':'';$('jx').textContent=T.x}
 function prend(m){if(!pret())return dessine();const j=J(),g={...don(j.n%7,Math.floor(j.n/7)),m},mots=phrase(g,m),ims=image(g);
  if(g.c)S.co+=g.c*m;if(g.f)S.up[forge()]+=g.f*m;if(g.a)S.wl[S.wp]=(S.wl[S.wp]||0)+g.a*m;if(g.s)S.st[g.s.g][g.s.i]=1;
  j.n++;j.d=jour();h.save();h.snd(g.c?'coins':'buy',.8);h.maj();h.sheet('jour');dessine(g,mots);$('jg').querySelector('.neuf').children[1].outerHTML=ims}
 const ferme=()=>{h.snd('tap',.5);h.fini()};
 $('jpr').onclick=()=>pret()?prend(1):ferme();$('jx').onclick=()=>h.ad(()=>prend(2));$('jc').onclick=ferme;
 const ouvre=()=>{vu=jour();dessine();h.sheet('jour')};
 return{pret,ouvre,seul:()=>{if(pret()&&vu!=jour())ouvre()}}}
