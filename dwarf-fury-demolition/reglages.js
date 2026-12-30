// Réglages d'image : qualité (automatique selon le téléphone, ou au choix) et images par seconde.
// En automatique, la qualité monte ou descend toute seule pour tenir les images par seconde demandées.
export const TIERS=[[0,.85],[0,1.2],[1,1.25],[1,1.6],[2,1.5],[2,2]],FIX=[null,1,3,5],FPS=[30,60,999];
export const RT={
fr:{t:'Réglages',g:'Graphismes',q:['Auto','Bas','Moyen','Haut'],f:'Images par seconde',m:'Max',a:'Auto s’adapte à ton téléphone. En ce moment : {0}.',n:['30 : l’image la plus belle.','60 : plus fluide, l’image s’allège si besoin.','Max : la fluidité avant tout.'],s:'Son',z:'Sans musique',on:'Oui',off:'Non',ok:'OK'},
en:{t:'Settings',g:'Graphics',q:['Auto','Low','Medium','High'],f:'Frames per second',m:'Max',a:'Auto adapts to your phone. Right now: {0}.',n:['30: the best-looking picture.','60: smoother, the picture gets lighter if needed.','Max: smoothness above all.'],s:'Sound',z:'No music',on:'On',off:'Off',ok:'OK'},
es:{t:'Ajustes',g:'Gráficos',q:['Auto','Bajo','Medio','Alto'],f:'Imágenes por segundo',m:'Máx.',a:'Auto se adapta a tu teléfono. Ahora mismo: {0}.',n:['30: la imagen más bonita.','60: más fluido, la imagen se aligera si hace falta.','Máx.: la fluidez ante todo.'],s:'Sonido',z:'Sin música',on:'Sí',off:'No',ok:'OK'},
de:{t:'Einstellungen',g:'Grafik',q:['Auto','Niedrig','Mittel','Hoch'],f:'Bilder pro Sekunde',m:'Max.',a:'Auto passt sich deinem Handy an. Gerade: {0}.',n:['30: das schönste Bild.','60: flüssiger, das Bild wird bei Bedarf einfacher.','Max.: Hauptsache flüssig.'],s:'Ton',z:'Ohne Musik',on:'An',off:'Aus',ok:'OK'},
it:{t:'Impostazioni',g:'Grafica',q:['Auto','Bassa','Media','Alta'],f:'Immagini al secondo',m:'Max',a:'Auto si adatta al tuo telefono. Adesso: {0}.',n:['30: l’immagine più bella.','60: più fluido, l’immagine si alleggerisce se serve.','Max: la fluidità prima di tutto.'],s:'Audio',z:'Senza musica',on:'Sì',off:'No',ok:'OK'},
pt:{t:'Definições',g:'Gráficos',q:['Auto','Baixo','Médio','Alto'],f:'Imagens por segundo',m:'Máx.',a:'Auto adapta-se ao teu telemóvel. Agora: {0}.',n:['30: a imagem mais bonita.','60: mais fluido, a imagem fica mais leve se for preciso.','Máx.: a fluidez acima de tudo.'],s:'Som',z:'Sem música',on:'Sim',off:'Não',ok:'OK'}};
// premier choix d'après la puce graphique, l'écran et la mémoire ; la mesure corrige ensuite
export function devine(gl){let n='';try{const e=gl.getExtension('WEBGL_debug_renderer_info');n=String(gl.getParameter(e?e.UNMASKED_RENDERER_WEBGL:gl.RENDERER))}catch(e){}
 const tel=matchMedia('(pointer:coarse)').matches,m=navigator.deviceMemory||8,c=navigator.hardwareConcurrency||6,num=r=>+(n.match(r)||[])[1]||0;let t=3;
 if(/swiftshader|llvmpipe|software/i.test(n))t=0;else if(!tel)t=5;
 else if(/apple/i.test(n))t=devicePixelRatio>=3&&Math.max(screen.width,screen.height)>=844?4:devicePixelRatio>=3?3:Math.max(screen.width,screen.height)>=1000?4:2;
 else if(/adreno/i.test(n)){const a=num(/(\d{3})/);t=a>=730?4:a>=640?3:a>=610?2:1}
 else if(/immortalis|xclipse/i.test(n))t=4;else if(/mali-g/i.test(n)){const a=num(/G(\d+)/i);t=a>=710&&c>=8?4:a==610||a==615||a<=57?1:3}else if(/powervr|mali|intel/i.test(n))t=1;
 if(m<=3||c<=4&&tel&&!/apple/i.test(n))t=Math.min(t,2);return t}
export function reglages({S,save,lc,apply,mute,gl,son}){const $=i=>document.getElementById(i),X=RT[lc]||RT.en;S.gq??=0;S.fp??=1;
 let tier=0,prev=0,pms=0,top=5,ok=0,bad=0,wait=2;const goal=()=>FPS[S.fp]==999?60:FPS[S.fp];
 const set=t=>{tier=Math.max(0,Math.min(5,t));apply(...TIERS[tier])};
 const auto=()=>{prev=0;top=5;ok=bad=0;wait=2;set(S.gt??Math.min(5,devine(gl)+(S.fp==0?1:0)))};
 const start=()=>S.gq?set(FIX[S.gq]):auto();
 // une mesure = moyenne sur une seconde et demie de jeu
 function mesure(ms){if(S.gq||wait-->0)return;const T=1/goal();
  if(prev){const k=prev;prev=0;if(k<0){if(ms>T*1.12){top=tier-1;set(tier-1);S.gt=tier;save();wait=1}return}
   // baisser n'a rien changé : ce n'est pas l'image qui freine (économie d'énergie...), on remet le cran d'avant
   if(ms>pms*.93){if(++bad>1){set(tier+bad);top=tier;S.gt=tier;save();wait=1e9;return}}else bad=0}
  if(ms>T*1.15){ok=0;if(tier){pms=ms;top=tier-1;set(tier-1);prev=1;wait=1;S.gt=tier;save()}}
  else if(++ok>10&&tier<top){ok=0;set(tier+1);prev=-1;wait=1;S.gt=tier;save()}}
 // au-delà de ce délai entre deux images on dessine, sinon on attend la suivante
 const tot=dt=>dt<1000/FPS[S.fp]-4;
 let back=null;function ui(){$('gt').textContent=X.t;$('gl').textContent=X.g;$('gf').textContent=X.f;$('gs').textContent=X.s;const seg=(id,l,v,f)=>{const e=$(id);e.textContent='';l.forEach((n,i)=>{const b=document.createElement('button');b.textContent=n;b.className=i==v?'sel':'';b.setAttribute('aria-pressed',i==v);b.onclick=()=>{f(i);save();ui()};e.append(b)})};
  seg('g1',X.q,S.gq,i=>{S.gq=i;delete S.gt;start()});seg('g2',['30','60',X.m],S.fp,i=>{S.fp=i;delete S.gt;start()});seg('g3',[X.on,X.z,X.off],S.mute?2:S.mz?1:0,i=>{S.mute=i==2?1:0;if(i<2)S.mz=i;son()});
  $('gn').textContent=(S.gq?'':X.a.replace('{0}',X.q[tier<2?1:tier<4?2:3].toLowerCase())+' ')+X.n[S.fp];$('go').textContent=X.ok}
 return{start,mesure,tot,get tier(){return tier},open(f){back=f;ui();$('regl').classList.add('on')},init(){$('go').onclick=()=>{$('regl').classList.remove('on');back?.()}},nom:X.t}}
