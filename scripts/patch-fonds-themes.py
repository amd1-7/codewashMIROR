import sys
p = 'src/constants/gameData.jsx'
s = open(p, encoding='utf-8').read()
for ancien in ["assets/themes/kpop.jpg", "assets/themes/pokemon.jpg", "assets/themes/spy.png"]:
    if ancien not in s:
        sys.exit('Introuvable, rien n\'a été modifié : ' + ancien)
spy = s.index("  spy: {")
fin = s.index("};", spy)
bloc = s[spy:fin]
bloc = bloc.replace("assets/themes/minecraft.webp", "assets/themes/spy.webp").replace("assets/themes/spy.png", "assets/themes/spy.webp")
s = s[:spy] + bloc + s[fin:]
s = s.replace("assets/themes/kpop.jpg", "assets/themes/kpop.webp")
s = s.replace("assets/themes/pokemon.jpg", "assets/themes/pokemon.webp")
s = s.replace("assets/themes/spy.png", "assets/themes/spy.webp")
open(p, 'w', encoding='utf-8').write(s)
print('gameData.jsx modifié')
