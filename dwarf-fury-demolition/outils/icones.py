# npm pack @iconify-json/game-icons, tar xzf, puis lancer ce script dans le même dossier
import json,re
i=json.load(open('package/icons.json'))['icons']
hud=dict(saut='jump-across',esq='acrobatic',bouge='run',arbre='skills',reg='cog',don='present')
pic='meteor-impact enrage lightning-storm running-ninja plant-roots shield-reflect sword-array crossed-axes'.split()
arm='wrecking-ball harpoon-chain crossed-swords shield-bash bow-arrow sawed-off-shotgun spell-book hot-meal'.split()
tal='- - - - - hourglass ram-profile two-shadows - - - - riposte executioner-hood bleeding-heart angel-wings'.split()
form='bullet-impacts falling-boulder magnet harpoon-chain tornado time-bomb wind-slap whirlwind shadow-follower shield-echoes shield-bounces bulldozer arrow-cluster fast-arrow bright-explosion shotgun-rounds supersonic-bullet grenade black-hole-bolas rune-sword floating-ghost metal-plate pinball-flipper stack'.split()
roul='whiplash magnet-blast spinning-blades push split-arrows land-mine evil-book knife-fork'.split()
mait='bowling-strike spiked-ball sprint quake-stomp|crossed-chains weight hook stun-grenade|bleeding-wound bloody-sword enrage crossed-slashes|siege-ram knocked-out-stars stone-wall domino-tiles|hawk-emblem nailed-foot quiver ricochet|bullets blunderbuss backup shard-sword|rune-stone book-aura heart-drop virus|fork-knife-spoon pool-table-corner meal gong'.split('|');mait=[m.split() for m in mait]
# trois améliorations par forme, dans l'ordre de formes.js
plus='''quake-stomp earth-spit falling-rocks|burning-embers jump-across asteroid|magnet-blast crush unstable-orb
fishing-hook meat-hook hammer-drop|tornado-discs falling-boulder windy-stripes|rolling-bomb cluster-bomb chain-lightning
wind-hole boomerang thrown-daggers|spinning-top vortex spinning-sword|backstab shadow-grasp cycle
expanded-rays earth-crack sprint|spiky-explosion enrage mirror-mirror|trench-spade weight-crush mine-explosion
heavy-rain frozen-arrow targeting|striking-arrows arrow-flights archery-target|dynamite time-trap spiked-halo
blast flaming-arrow reload-gun-barrel|bullet-bill bouncing-spring silver-bullet|powder-bag bundle-grenade molotov
eclipse grasping-claws star-swirl|concentric-crescents return-arrow magic-portal|three-friends lyre screaming
metal-disc recycle spinning-wheel|pool-triangle sprint ricochet|stockpiles shattered-glass boomerang'''.replace('|',' ').split()
def d(n):
    if n=='-':return ''
    b=i[n]['body'];p=re.findall(r' d="([^"]+)"',b);assert len(p)==1 and 'transform' not in b,(n,b[:200]);return p[0]
use=sorted({*hud.values(),*pic,*arm,*tal,*form,*plus,*roul,*sum(mait,[])}-{'-'})
o="// Icônes des boutons : game-icons.net (Lorc, Delapouite et contributeurs), licence CC BY 3.0, voir CREDITS.txt. Fait par un script, une forme par nom.\nconst I={\n"+',\n'.join(f"'{n}':'{d(n)}'" for n in use)+"};\n"
o+="// dessin plein, à la couleur du texte\nexport const ico=n=>!I[n]?\"\":`<svg viewBox=\"0 0 512 512\" fill=\"currentColor\"><path d=\"${I[n]}\"/></svg>`;\n"
o+=f"export const HUD={json.dumps(hud)},POUV={json.dumps(pic)},ARME={json.dumps(arm)},TAL={json.dumps(tal)},FORM={json.dumps([form[k:k+3] for k in range(0,24,3)])},ROUL={json.dumps(roul)},MAIT={json.dumps(mait)},PLUS={json.dumps(plus)};\n"
open('/home/claude/mx/jeu/icones.js','w').write(o);print(len(o))
