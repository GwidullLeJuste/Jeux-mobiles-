// Les améliorations propres à chaque forme d'arme : trois par forme, dans l'ordre des armes (boulet, grappin, lames, bouclier, arc, fusil, grimoire, gamelles) puis des formes.
// Une ligne = nom|effet. Leurs effets sont dans armes.js, et dans game.js (boule) pour le boulet. Compétence = 16 + forme*3 + rang.
const T={
fr:`Grande onde|L'onde de choc frappe plus loin
Réplique|Une deuxième onde suit la première
Avalanche|Chaque onde fait tomber des rochers sur les ennemis
Cratère|L'impact laisse des braises au sol
Chute libre|Retomber d'un saut écrase aussi le sol
Pluie de pierres|Trois petits météores suivent le gros
Forte attraction|Le boulet attire de plus loin
Broyeur|Les ennemis collés au boulet sont broyés
Décharge|Arrête de tourner : tout ce qui est attiré est repoussé d'un coup
Gros crochet|Le harpon attrape plus large
Brochette|Chaque ennemi embroché prend plus que le précédent
Retour fracassant|Les ennemis ramenés à tes pieds sont assommés
Œil du cyclone|La tornade aspire de plus loin
Débris|La tornade crache des débris sur les ennemis
Rafale|Lâcher ta prise souffle tout autour de toi
Grosse charge|L'explosion est plus large et plus forte
Grappe|Trois petites bombes partent de l'explosion
Réaction en chaîne|Un ennemi tué par l'explosion explose à son tour
Vent perçant|La lame de vent est plus grande et va plus loin
Retour de vent|La lame de vent revient vers toi
Éventail|Le quatrième coup lance cinq lames
Longue toupie|Tu tournes plus longtemps
Aspiration|La toupie attire les ennemis
Tempête d'acier|La toupie finit en lançant huit lames
Coup de dos|Le coup donné après le bond fait bien plus mal
Ombre jumelle|Une ombre frappe là d'où tu es parti
Enchaînement|Tuer avec le bond te soigne et te laisse bondir encore
Onde large|L'onde touche plus large et plus loin
Faille|Une deuxième onde part plus loin
Élan|Toucher deux ennemis avec l'onde prépare la charge suivante
Éclat|Le coup renvoyé explose
Rancune|Chaque coup bloqué renforce ta prochaine charge
Miroirs|Le coup renvoyé part aussi vers d'autres ennemis
Large pelle|Ta garde pousse plus d'ennemis à la fois
Poids lourd|Plus tu avances en garde, plus tu pousses fort
Démolition|Un ennemi écrasé contre un mur explose
Averse|Bien plus de flèches tombent
Pluie glacée|Les flèches de la pluie ralentissent
Nuage chasseur|Chaque flèche tombe sur un ennemi
Cadence|Plus tu tires longtemps, plus ça va vite
Gerbe|Un tir sur six part en éventail
Tête chercheuse|Tes flèches suivent les ennemis
Forte poudre|L'explosion est plus large
Mèche lente|Une deuxième explosion suit la première
Hérisson|L'explosion lance des flèches tout autour
Souffle|Le tir repousse aussi ce qui est autour de toi
Plomb brûlant|Les ennemis touchés brûlent
Chargeur éclair|Tuer peut recharger tout le fusil
Gros calibre|La balle est plus grosse et traverse plus d'ennemis
Balle rebond|La balle rebondit vers un autre ennemi
Première balle|La première balle après avoir rechargé fait bien plus mal
Poudre noire|L'explosion est plus large
Sous-munitions|Trois petites grenades sautent de la grosse
Napalm|L'explosion laisse des flammes au sol
Horizon|Le trou noir est plus grand
Broyage|Le trou noir blesse tant qu'il aspire
Supernova|L'implosion marque tous les ennemis proches
Double cercle|Un deuxième cercle de runes suit
Retour des runes|Les runes reviennent vers toi
Sceau|Un sceau reste au sol et brûle les ennemis
Grand chœur|Plus de liens partent à chaque sort
Voix justes|Les liens visent d'abord les ennemis marqués
Dernier cri|Un ennemi tué par un lien en lance un autre
Banquet|Le plateau est plus large
Retour de service|Le plateau frappe plus fort en revenant
Toupie|Le plateau tourne sur place avant de revenir
Billard|Encore plus de rebonds
Emballement|Chaque rebond fait plus mal que le précédent
Bonne bande|Après un mur, la gamelle fonce sur un ennemi
Grand service|Plus de gamelles dans l'éventail
Vaisselle cassée|Chaque choc lance deux éclats de métal
Retour groupé|La pile frappe plus fort en revenant`,
en:`Big wave|The shockwave reaches further
Aftershock|A second wave follows the first
Rockslide|Every wave drops rocks on foes
Crater|The impact leaves embers on the ground
Free fall|Landing from a jump slams the ground too
Rain of stones|Three small meteors follow the big one
Strong pull|The ball drags foes in from further away
Grinder|Foes stuck to the ball get ground down
Discharge|Stop swinging: everything you drew in is blasted away
Big hook|The harpoon catches wider
Skewer|Each foe on the hook takes more than the last
Crash landing|Foes dragged to your feet are stunned
Eye of the storm|The tornado pulls from further away
Debris|The tornado spits debris at foes
Gust|Letting go of your catch blows everyone away
Big charge|The blast is wider and stronger
Cluster|Three small bombs fly out of the blast
Chain reaction|A foe killed by the blast explodes too
Piercing wind|The blade of wind is bigger and flies further
Returning wind|The blade of wind comes back to you
Fan of blades|The fourth cut throws five blades
Long spin|You spin for longer
Suction|Your spin pulls foes in
Steel storm|Your spin ends by throwing eight blades
Backstab|The strike after the leap hurts much more
Twin shadow|A shadow strikes where you leapt from
Chain leap|A kill with the leap heals you and lets you leap again
Wide wave|The wave hits wider and further
Fault line|A second wave goes further
Momentum|Hitting two foes with the wave readies your next charge
Burst|The blow you send back explodes
Grudge|Each blocked blow strengthens your next charge
Mirrors|The blow you send back also flies at other foes
Wide shovel|Your guard pushes more foes at once
Heavyweight|The longer you push, the harder you push
Demolition|A foe crushed against a wall explodes
Downpour|Many more arrows fall
Icy rain|The falling arrows slow foes down
Hunting cloud|Every arrow falls on a foe
Fire rate|The longer you shoot, the faster it gets
Spray|One shot in six fans out
Homing heads|Your arrows follow foes
Strong powder|The blast is wider
Slow fuse|A second blast follows the first
Hedgehog|The blast throws arrows all around
Backblast|The shot also shoves everything around you
Burning lead|Foes you hit catch fire
Lightning reload|A kill can reload the whole gun
Heavy calibre|The bullet is bigger and goes through more foes
Bouncing bullet|The bullet bounces towards another foe
First bullet|The first bullet after a reload hurts much more
Black powder|The blast is wider
Bomblets|Three small grenades jump out of the big one
Napalm|The blast leaves flames on the ground
Horizon|The black hole is bigger
Crushing pull|The black hole wounds while it pulls
Supernova|The implosion marks all nearby foes
Double circle|A second circle of runes follows
Rune return|The runes come back to you
Seal|A seal stays on the ground and burns foes
Great choir|More links fly with every spell
True voices|Links go for marked foes first
Last cry|A foe killed by a link sends out another
Banquet|The tray is wider
Return serve|The tray hits harder on its way back
Spinner|The tray spins in place before coming back
Billiards|Even more bounces
Speeding up|Each bounce hurts more than the last
Lucky bounce|After a wall, the tin darts at a foe
Big service|More tins in the fan
Broken dishes|Every hit throws two metal shards
All come back|The stack hits harder on its way back`,
es:`Gran onda|La onda de choque llega más lejos
Réplica|Una segunda onda sigue a la primera
Avalancha|Cada onda hace caer rocas sobre los enemigos
Cráter|El impacto deja brasas en el suelo
Caída libre|Caer de un salto también aplasta el suelo
Lluvia de piedras|Tres meteoros pequeños siguen al grande
Gran atracción|La bola atrae desde más lejos
Trituradora|Los enemigos pegados a la bola se trituran
Descarga|Deja de girar: todo lo atraído sale despedido
Gancho grande|El arpón atrapa más ancho
Brocheta|Cada enemigo ensartado recibe más que el anterior
Vuelta brutal|Los enemigos traídos a tus pies quedan aturdidos
Ojo del ciclón|El tornado atrae desde más lejos
Escombros|El tornado escupe escombros a los enemigos
Ráfaga|Soltar tu presa empuja todo a tu alrededor
Gran carga|La explosión es más ancha y más fuerte
Racimo|Tres bombas pequeñas salen de la explosión
Reacción en cadena|Un enemigo muerto por la explosión también explota
Viento cortante|La hoja de viento es más grande y va más lejos
Viento de vuelta|La hoja de viento vuelve hacia ti
Abanico|El cuarto golpe lanza cinco hojas
Peonza larga|Giras durante más tiempo
Aspiración|La peonza atrae a los enemigos
Tormenta de acero|La peonza acaba lanzando ocho hojas
Por la espalda|El golpe tras el salto hace mucho más daño
Sombra gemela|Una sombra golpea en el lugar de donde saltaste
Encadenado|Matar con el salto te cura y te deja saltar otra vez
Onda ancha|La onda golpea más ancho y más lejos
Falla|Una segunda onda llega más lejos
Impulso|Dar a dos enemigos con la onda prepara la carga siguiente
Estallido|El golpe devuelto explota
Rencor|Cada golpe bloqueado refuerza tu próxima carga
Espejos|El golpe devuelto va también a otros enemigos
Pala ancha|Tu guardia empuja a más enemigos a la vez
Peso pesado|Cuanto más avanzas en guardia, más fuerte empujas
Demolición|Un enemigo aplastado contra un muro explota
Chaparrón|Caen muchas más flechas
Lluvia helada|Las flechas de la lluvia ralentizan
Nube cazadora|Cada flecha cae sobre un enemigo
Cadencia|Cuanto más disparas, más rápido vas
Ráfaga abierta|Uno de cada seis tiros sale en abanico
Buscadoras|Tus flechas siguen a los enemigos
Pólvora fuerte|La explosión es más ancha
Mecha lenta|Una segunda explosión sigue a la primera
Erizo|La explosión lanza flechas por todas partes
Rebufo|El tiro también empuja lo que te rodea
Plomo ardiente|Los enemigos alcanzados arden
Recarga relámpago|Matar puede recargar toda la escopeta
Gran calibre|La bala es más grande y atraviesa a más enemigos
Bala rebote|La bala rebota hacia otro enemigo
Primera bala|La primera bala tras recargar hace mucho más daño
Pólvora negra|La explosión es más ancha
Submuniciones|Tres granadas pequeñas saltan de la grande
Napalm|La explosión deja llamas en el suelo
Horizonte|El agujero negro es más grande
Trituración|El agujero negro hiere mientras atrae
Supernova|La implosión marca a todos los enemigos cercanos
Doble círculo|Le sigue un segundo círculo de runas
Runas de vuelta|Las runas vuelven hacia ti
Sello|Un sello queda en el suelo y quema a los enemigos
Gran coro|Salen más vínculos con cada hechizo
Voces certeras|Los vínculos buscan primero a los enemigos marcados
Último grito|Un enemigo muerto por un vínculo lanza otro
Banquete|La bandeja es más ancha
De vuelta|La bandeja golpea más fuerte al volver
Peonza|La bandeja gira en el sitio antes de volver
Billar|Aún más rebotes
Aceleración|Cada rebote duele más que el anterior
Buen rebote|Tras un muro, el plato va a por un enemigo
Gran servicio|Más platos en el abanico
Platos rotos|Cada golpe lanza dos esquirlas de metal
Vuelta en grupo|La pila golpea más fuerte al volver`,
de:`Große Welle|Die Schockwelle reicht weiter
Nachbeben|Eine zweite Welle folgt der ersten
Steinschlag|Jede Welle lässt Felsen auf Gegner fallen
Krater|Der Einschlag hinterlässt Glut am Boden
Freier Fall|Auch die Landung nach einem Sprung erschüttert den Boden
Steinregen|Drei kleine Meteore folgen dem großen
Starker Sog|Die Kugel zieht Gegner von weiter her an
Mahlwerk|Gegner an der Kugel werden zermahlen
Entladung|Hör auf zu drehen: Alles Angezogene fliegt weg
Großer Haken|Die Harpune greift breiter
Spieß|Jeder weitere Gegner am Haken nimmt mehr Schaden
Harte Landung|Gegner zu deinen Füßen sind betäubt
Auge des Sturms|Der Tornado zieht von weiter her an
Trümmer|Der Tornado spuckt Trümmer auf Gegner
Windstoß|Lässt du los, fliegt alles um dich herum weg
Große Ladung|Die Explosion ist größer und stärker
Streubombe|Drei kleine Bomben fliegen aus der Explosion
Kettenreaktion|Wer durch die Explosion stirbt, explodiert auch
Scharfer Wind|Die Windklinge ist größer und fliegt weiter
Rückenwind|Die Windklinge kehrt zu dir zurück
Fächer|Der vierte Hieb wirft fünf Klingen
Langer Wirbel|Du drehst dich länger
Sog|Dein Wirbel zieht Gegner an
Stahlsturm|Am Ende des Wirbels fliegen acht Klingen
Rückenstich|Der Hieb nach dem Sprung tut viel mehr weh
Zwilling|Ein Schatten schlägt zu, wo du abgesprungen bist
Sprungkette|Tötet der Sprung, heilt er dich und du springst wieder
Breite Welle|Die Welle trifft breiter und weiter
Erdspalte|Eine zweite Welle läuft weiter
Schwung|Zwei Treffer mit der Welle laden den nächsten Ansturm
Splitter|Der zurückgeworfene Schlag explodiert
Groll|Jeder geblockte Schlag stärkt deinen nächsten Ansturm
Spiegel|Der zurückgeworfene Schlag trifft auch andere Gegner
Breite Schaufel|Deine Deckung schiebt mehr Gegner zugleich
Schwergewicht|Je länger du schiebst, desto stärker schiebst du
Abriss|Ein an der Wand zerquetschter Gegner explodiert
Wolkenbruch|Es fallen viel mehr Pfeile
Eisregen|Die fallenden Pfeile verlangsamen
Jagdwolke|Jeder Pfeil fällt auf einen Gegner
Feuerrate|Je länger du schießt, desto schneller wird es
Garbe|Jeder sechste Schuss fächert sich auf
Suchköpfe|Deine Pfeile folgen den Gegnern
Starkes Pulver|Die Explosion ist größer
Lange Lunte|Eine zweite Explosion folgt der ersten
Igel|Die Explosion schleudert Pfeile ringsum
Druckwelle|Der Schuss stößt auch alles um dich herum weg
Heißes Blei|Getroffene Gegner brennen
Blitzladen|Ein Sieg kann die ganze Flinte nachladen
Großkaliber|Die Kugel ist größer und durchschlägt mehr Gegner
Querschläger|Die Kugel prallt zu einem anderen Gegner ab
Erste Kugel|Die erste Kugel nach dem Laden tut viel mehr weh
Schwarzpulver|Die Explosion ist größer
Kleinbomben|Drei kleine Granaten springen aus der großen
Napalm|Die Explosion hinterlässt Flammen am Boden
Horizont|Das Schwarze Loch ist größer
Zermalmen|Das Schwarze Loch verletzt, solange es saugt
Supernova|Die Implosion markiert alle nahen Gegner
Doppelkreis|Ein zweiter Runenkreis folgt
Runenrückkehr|Die Runen kehren zu dir zurück
Siegel|Ein Siegel bleibt am Boden und verbrennt Gegner
Großer Chor|Mit jedem Zauber fliegen mehr Bande
Klare Stimmen|Die Bande suchen zuerst markierte Gegner
Letzter Schrei|Ein vom Band getöteter Gegner sendet ein neues aus
Festmahl|Das Tablett ist breiter
Rückgabe|Das Tablett trifft auf dem Rückweg härter
Kreisel|Das Tablett dreht sich, bevor es zurückkommt
Billard|Noch mehr Abpraller
Schwung|Jeder Abprall schmerzt mehr als der letzte
Guter Winkel|Nach einer Wand fliegt der Napf auf einen Gegner
Großes Gedeck|Mehr Näpfe im Fächer
Scherben|Jeder Treffer schleudert zwei Metallsplitter
Alle zurück|Der Stapel trifft auf dem Rückweg härter`,
it:`Grande onda|L'onda d'urto arriva più lontano
Replica|Una seconda onda segue la prima
Valanga|Ogni onda fa cadere rocce sui nemici
Cratere|L'impatto lascia braci a terra
Caduta libera|Anche atterrare da un salto schianta il suolo
Pioggia di pietre|Tre piccole meteore seguono la grande
Forte attrazione|La palla attira da più lontano
Tritatutto|I nemici attaccati alla palla vengono tritati
Scarica|Smetti di girare: tutto ciò che hai attirato vola via
Grande gancio|L'arpione prende più largo
Spiedo|Ogni nemico infilzato subisce più del precedente
Ritorno brutale|I nemici portati ai tuoi piedi sono storditi
Occhio del ciclone|Il tornado aspira da più lontano
Detriti|Il tornado sputa detriti sui nemici
Folata|Lasciare la presa spazza via tutto intorno a te
Grande carica|L'esplosione è più ampia e più forte
Grappolo|Tre piccole bombe partono dall'esplosione
Reazione a catena|Un nemico ucciso dall'esplosione esplode a sua volta
Vento tagliente|La lama di vento è più grande e va più lontano
Vento di ritorno|La lama di vento torna verso di te
Ventaglio|Il quarto colpo lancia cinque lame
Trottola lunga|Giri più a lungo
Risucchio|La trottola attira i nemici
Tempesta d'acciaio|La trottola finisce lanciando otto lame
Alle spalle|Il colpo dopo il balzo fa molto più male
Ombra gemella|Un'ombra colpisce dove hai spiccato il balzo
Balzi a catena|Uccidere con il balzo ti cura e ti fa balzare ancora
Onda larga|L'onda colpisce più largo e più lontano
Faglia|Una seconda onda va più lontano
Slancio|Colpire due nemici con l'onda prepara la carica seguente
Scoppio|Il colpo respinto esplode
Rancore|Ogni colpo parato rafforza la tua prossima carica
Specchi|Il colpo respinto parte anche verso altri nemici
Pala larga|La tua guardia spinge più nemici insieme
Peso massimo|Più avanzi in guardia, più spingi forte
Demolizione|Un nemico schiacciato contro un muro esplode
Acquazzone|Cadono molte più frecce
Pioggia gelida|Le frecce della pioggia rallentano
Nube cacciatrice|Ogni freccia cade su un nemico
Cadenza|Più tiri a lungo, più vai veloce
Raggiera|Un tiro su sei parte a ventaglio
Punte cercatrici|Le tue frecce seguono i nemici
Polvere forte|L'esplosione è più ampia
Miccia lenta|Una seconda esplosione segue la prima
Riccio|L'esplosione lancia frecce tutto intorno
Contraccolpo|Il tiro respinge anche ciò che ti circonda
Piombo rovente|I nemici colpiti bruciano
Ricarica lampo|Uccidere può ricaricare tutto il fucile
Grosso calibro|Il proiettile è più grande e trapassa più nemici
Rimbalzo|Il proiettile rimbalza verso un altro nemico
Primo colpo|Il primo colpo dopo la ricarica fa molto più male
Polvere nera|L'esplosione è più ampia
Submunizioni|Tre piccole granate saltano dalla grande
Napalm|L'esplosione lascia fiamme a terra
Orizzonte|Il buco nero è più grande
Morsa|Il buco nero ferisce finché aspira
Supernova|L'implosione marchia tutti i nemici vicini
Doppio cerchio|Segue un secondo cerchio di rune
Rune di ritorno|Le rune tornano verso di te
Sigillo|Un sigillo resta a terra e brucia i nemici
Grande coro|A ogni magia partono più legami
Voci giuste|I legami cercano prima i nemici marchiati
Ultimo grido|Un nemico ucciso da un legame ne lancia un altro
Banchetto|Il vassoio è più largo
Ritorno|Il vassoio colpisce più forte tornando
Trottola|Il vassoio gira sul posto prima di tornare
Biliardo|Ancora più rimbalzi
Slancio|Ogni rimbalzo fa più male del precedente
Buona sponda|Dopo un muro la gavetta punta un nemico
Gran servizio|Più gavette nel ventaglio
Piatti rotti|Ogni colpo lancia due schegge di metallo
Ritorno unito|La pila colpisce più forte tornando`,
pt:`Grande onda|A onda de choque chega mais longe
Réplica|Uma segunda onda segue a primeira
Avalanche|Cada onda faz cair rochas sobre os inimigos
Cratera|O impacto deixa brasas no chão
Queda livre|Cair de um salto também esmaga o chão
Chuva de pedras|Três meteoros pequenos seguem o grande
Forte atração|A bola atrai de mais longe
Triturador|Os inimigos colados à bola são triturados
Descarga|Para de girar: tudo o que atraíste é atirado para longe
Gancho grande|O arpão apanha mais largo
Espetada|Cada inimigo espetado sofre mais do que o anterior
Regresso brutal|Os inimigos trazidos aos teus pés ficam atordoados
Olho do ciclone|O tornado aspira de mais longe
Destroços|O tornado cospe destroços nos inimigos
Rajada|Largar a presa empurra tudo à tua volta
Grande carga|A explosão é mais larga e mais forte
Cacho|Três bombas pequenas saem da explosão
Reação em cadeia|Um inimigo morto pela explosão também explode
Vento cortante|A lâmina de vento é maior e vai mais longe
Vento de volta|A lâmina de vento volta para ti
Leque|O quarto golpe lança cinco lâminas
Pião longo|Giras durante mais tempo
Aspiração|O pião atrai os inimigos
Tempestade de aço|O pião acaba a lançar oito lâminas
Pelas costas|O golpe depois do salto dói muito mais
Sombra gémea|Uma sombra ataca no sítio de onde saltaste
Saltos em série|Matar com o salto cura-te e deixa-te saltar outra vez
Onda larga|A onda acerta mais largo e mais longe
Falha|Uma segunda onda vai mais longe
Balanço|Acertar em dois inimigos com a onda prepara a carga seguinte
Estilhaço|O golpe devolvido explode
Rancor|Cada golpe bloqueado reforça a tua próxima carga
Espelhos|O golpe devolvido vai também para outros inimigos
Pá larga|A tua guarda empurra mais inimigos ao mesmo tempo
Peso pesado|Quanto mais avanças em guarda, mais forte empurras
Demolição|Um inimigo esmagado contra uma parede explode
Aguaceiro|Caem muito mais flechas
Chuva gelada|As flechas da chuva abrandam os inimigos
Nuvem caçadora|Cada flecha cai sobre um inimigo
Cadência|Quanto mais tempo disparas, mais rápido fica
Feixe|Um tiro em cada seis abre-se em leque
Pontas guiadas|As tuas flechas seguem os inimigos
Pólvora forte|A explosão é mais larga
Rastilho lento|Uma segunda explosão segue a primeira
Ouriço|A explosão lança flechas a toda a volta
Sopro|O tiro também empurra o que está à tua volta
Chumbo ardente|Os inimigos atingidos ardem
Recarga relâmpago|Matar pode recarregar a caçadeira toda
Grande calibre|A bala é maior e atravessa mais inimigos
Bala saltitante|A bala ressalta para outro inimigo
Primeira bala|A primeira bala depois de recarregar dói muito mais
Pólvora negra|A explosão é mais larga
Submunições|Três granadas pequenas saltam da grande
Napalm|A explosão deixa chamas no chão
Horizonte|O buraco negro é maior
Trituração|O buraco negro fere enquanto aspira
Supernova|A implosão marca todos os inimigos próximos
Duplo círculo|Segue-se um segundo círculo de runas
Runas de volta|As runas voltam para ti
Selo|Um selo fica no chão e queima os inimigos
Grande coro|Mais laços partem a cada feitiço
Vozes certeiras|Os laços procuram primeiro os inimigos marcados
Último grito|Um inimigo morto por um laço lança outro
Banquete|A bandeja é mais larga
Devolução|A bandeja bate com mais força ao voltar
Pião|A bandeja gira no lugar antes de voltar
Bilhar|Ainda mais ricochetes
Embalo|Cada ricochete dói mais do que o anterior
Boa tabela|Depois de uma parede, a marmita vai a um inimigo
Grande serviço|Mais marmitas no leque
Louça partida|Cada choque lança dois estilhaços de metal
Volta em grupo|A pilha bate com mais força ao voltar`};
// nom de la page des talents communs à toutes les armes
const C={fr:'Combat',en:'Combat',es:'Combate',de:'Kampf',it:'Lotta',pt:'Combate'};
export const FT=Object.fromEntries(Object.entries(T).map(([l,t])=>[l,{c:C[l],u:t.split('\n').map(s=>s.split('|'))}]));
