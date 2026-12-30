# npm pack @iconify-json/game-icons, tar xzf, puis lancer ce script dans le même dossier
import json,re
i=json.load(open('package/icons.json'))['icons']
hud=dict(saut='jump-across',esq='acrobatic',bouge='run',arbre='skills',reg='cog')
pic='meteor-impact enrage lightning-storm running-ninja plant-roots shield-reflect sword-array crossed-axes'.split()
arm='wrecking-ball harpoon-chain crossed-swords shield-bash bow-arrow sawed-off-shotgun spell-book'.split()
tal='- - - - - hourglass ram-profile two-shadows - - - - riposte executioner-hood bleeding-heart angel-wings'.split()
form='bullet-impacts falling-boulder magnet harpoon-chain tornado time-bomb wind-slap whirlwind shadow-follower shield-echoes shield-bounces bulldozer arrow-cluster fast-arrow bright-explosion shotgun-rounds supersonic-bullet grenade black-hole-bolas rune-sword floating-ghost'.split()
roul='whiplash magnet-blast spinning-blades push split-arrows land-mine evil-book'.split()
mait='bowling-strike spiked-ball sprint quake-stomp|crossed-chains weight hook stun-grenade|bleeding-wound bloody-sword enrage crossed-slashes|siege-ram knocked-out-stars stone-wall domino-tiles|hawk-emblem nailed-foot quiver ricochet|bullets blunderbuss backup shard-sword|rune-stone book-aura heart-drop virus'.split('|');mait=[m.split() for m in mait]
def d(n):
    if n=='-':return ''
    b=i[n]['body'];p=re.findall(r' d="([^"]+)"',b);assert len(p)==1 and 'transform' not in b,(n,b[:200]);return p[0]
use=sorted({*hud.values(),*pic,*arm,*tal,*form,*roul,*sum(mait,[])}-{'-'})
o="// Icônes des boutons : game-icons.net (Lorc, Delapouite et contributeurs), licence CC BY 3.0, voir CREDITS.txt. Fait par un script, une forme par nom.\nconst I={\n"+',\n'.join(f"'{n}':'{d(n)}'" for n in use)+"};\n"
o+="// dessin plein, à la couleur du texte\nexport const ico=n=>!I[n]?\"\":`<svg viewBox=\"0 0 512 512\" fill=\"currentColor\"><path d=\"${I[n]}\"/></svg>`;\n"
o+=f"export const HUD={json.dumps(hud)},POUV={json.dumps(pic)},ARME={json.dumps(arm)},TAL={json.dumps(tal)},FORM={json.dumps([form[k:k+3] for k in range(0,21,3)])},ROUL={json.dumps(roul)},MAIT={json.dumps(mait)};\n"
open('/home/claude/mx/jeu/icones.js','w').write(o);print(len(o))
