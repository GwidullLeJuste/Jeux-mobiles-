// L'histoire : un nain s'évade avec son boulet d'une forteresse vivante, qui rebâtit ses salles pour le garder.
// v : les quatre images du début. s : phrase d'une salle finie. g : la forteresse parle quand un golem tombe. p : passer.
const U=(...a)=>a;
export const RC={
fr:{d:'La forteresse te prend au sérieux',p:'Passer',v:U('Vingt ans au cachot, un boulet au pied.','Ce soir, le boulet a cassé la porte.','Mais la forteresse est vivante. Elle rebâtit ses salles pour te garder.','D’autres prisonniers attendent. Casse tout, et sors d’ici !'),
 s:U('La porte cède !','La voie est libre','Un mur de moins','On continue','La sortie se rapproche','Rien ne t’arrête'),
 g:U('« Mon geôlier ! Tu me le paieras. »','« Je connais chacun de tes pas. »','« Personne n’est jamais sorti. »','« Je rebâtirai plus haut. »','« Reste. Tu es chez toi ici. »','« Qui t’a appris à frapper ainsi ? »')},
en:{d:'The keep is taking you seriously',p:'Skip',v:U('Twenty years in a cell, a ball chained to your foot.','Tonight, the ball broke down the door.','But the keep is alive. It rebuilds its rooms to hold you.','Other prisoners are waiting. Smash everything and get out!'),
 s:U('The door gives way!','The way is clear','One wall down','Keep moving','The exit is getting closer','Nothing stops you'),
 g:U('“My jailer! You will pay for that.”','“I know every step you take.”','“No one has ever left.”','“I will build higher.”','“Stay. This is your home.”','“Who taught you to hit like that?”')},
es:{d:'La fortaleza te toma en serio',p:'Saltar',v:U('Veinte años en una celda, con una bola encadenada al pie.','Esta noche, la bola ha roto la puerta.','Pero la fortaleza está viva. Reconstruye sus salas para retenerte.','Otros presos te esperan. ¡Rómpelo todo y sal de aquí!'),
 s:U('¡La puerta cede!','El camino está libre','Un muro menos','Sigue adelante','La salida está más cerca','Nada te detiene'),
 g:U('«¡Mi carcelero! Me las pagarás.»','«Conozco cada uno de tus pasos.»','«Nadie ha salido jamás.»','«Construiré más alto.»','«Quédate. Esta es tu casa.»','«¿Quién te enseñó a golpear así?»')},
de:{d:'Die Festung nimmt dich ernst',p:'Überspringen',v:U('Zwanzig Jahre Kerker, eine Kugel am Fuß.','Heute Nacht hat die Kugel die Tür zerschlagen.','Doch die Festung lebt. Sie baut ihre Räume neu, um dich zu halten.','Andere Gefangene warten. Schlag alles kurz und klein und flieh!'),
 s:U('Die Tür gibt nach!','Der Weg ist frei','Eine Mauer weniger','Weiter geht’s','Der Ausgang kommt näher','Nichts hält dich auf'),
 g:U('„Mein Kerkermeister! Das wirst du büßen.“','„Ich kenne jeden deiner Schritte.“','„Hier kam noch keiner heraus.“','„Ich baue höher.“','„Bleib. Hier bist du zu Hause.“','„Wer hat dir beigebracht, so zuzuschlagen?“')},
it:{d:'La fortezza ti prende sul serio',p:'Salta',v:U('Vent’anni in cella, una palla al piede.','Stanotte la palla ha sfondato la porta.','Ma la fortezza è viva. Ricostruisce le sue sale per trattenerti.','Altri prigionieri aspettano. Spacca tutto ed esci di qui!'),
 s:U('La porta cede!','La via è libera','Un muro in meno','Avanti','L’uscita è più vicina','Niente ti ferma'),
 g:U('«Il mio carceriere! Me la pagherai.»','«Conosco ogni tuo passo.»','«Nessuno è mai uscito.»','«Costruirò più in alto.»','«Resta. Questa è casa tua.»','«Chi ti ha insegnato a colpire così?»')},
pt:{d:'A fortaleza leva-te a sério',p:'Saltar',v:U('Vinte anos numa cela, com uma bola presa ao pé.','Esta noite, a bola partiu a porta.','Mas a fortaleza está viva. Reconstrói as salas para te prender.','Há outros presos à espera. Parte tudo e sai daqui!'),
 s:U('A porta cede!','O caminho está livre','Menos um muro','Continua','A saída está mais perto','Nada te trava'),
 g:U('«O meu carcereiro! Vais pagar por isto.»','«Conheço cada passo teu.»','«Nunca ninguém saiu.»','«Vou construir mais alto.»','«Fica. Esta é a tua casa.»','«Quem te ensinou a bater assim?»')}};

// montre les quatre images, une par une : toucher pour avancer, « Passer » pour sauter
const SON=[['clang',.5,{p:.6}],['boom',.9],['golem',.9],['gate',.7]];
export function recit(L,snd,fin,im_='recit'){const N=L.v.length;const e=document.createElement('div');e.id='rc';e.innerHTML='<div id="ri"></div><p></p><button class="b"></button>';const[im,p,b]=e.children;b.textContent=L.p;document.body.append(e);let i=-1,t=0,ok=1;
 const bye=()=>{if(!ok)return;ok=0;clearTimeout(t);fin();e.classList.add('fin');setTimeout(()=>e.remove(),450)};
 const suite=()=>{clearTimeout(t);if(++i>=N)return bye();const d=document.createElement('div');d.style.backgroundImage=`url(assets/ui/${im_}-${i+1}.webp)`;d.className='v'+i;im.append(d);if(im.children.length>2)im.firstChild.remove();p.textContent=L.v[i];p.classList.remove('on');void p.offsetWidth;p.classList.add('on');snd(...SON[i]);t=setTimeout(suite,5200)};
 for(let k=1;k<=N;k++)new Image().src=`assets/ui/${im_}-${k}.webp`;
 e.onclick=ev=>{ev.stopPropagation();if(ev.target==b)bye();else suite()};suite()}
