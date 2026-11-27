import sys
p = 'src/constants/gameData.jsx'
s = open(p, encoding='utf-8').read()
if "fantasy: {" in s:
    sys.exit("Les thèmes existent déjà, rien n'a été modifié")
fin_config = "};\n\nexport const THEMES_LIST = ["
fin_liste = "  { id: 'spy', name: 'Spy', img: 'assets/themes/spy.webp' },\n];"
for bloc in [fin_config, fin_liste]:
    if s.count(bloc) != 1:
        sys.exit("Bloc introuvable, rien n'a été modifié : " + bloc[:40])

def theme(cle, nom, skills):
    lignes = "\n".join(f"      {k}: {{ name: '{n}', boss: '{b}' }}," for k, n, b in skills)
    return (f"  {cle}: {{\n    name: '{nom}',\n    style: {{\n"
            f"      backgroundImage: `url('assets/themes/{cle}.webp')`,\n"
            f"      backgroundSize: 'cover',\n      backgroundPosition: 'center',\n    }},\n"
            f"    assets: {{\n      logo: null,\n      cardBack: 'assets/themes/{cle}_memorycard.webp',\n      mobs: {{}},\n    }},\n"
            f"    skills: {{\n{lignes}\n    }},\n  }},\n")

fantasy = theme('fantasy', 'Fantasy', [
  ('reading', 'Spell Reading', 'Ancient Dragon'), ('math', 'Potion Brewing', 'Stone Golem'),
  ('writing', 'Rune Carving', 'Dark Wizard'), ('cleaning', 'Treasure Sorting', 'Mimic'),
  ('memory', 'Creature Taming', 'Unicorn'), ('patterns', 'Enchantments', 'Sphinx')])
scifi = theme('scifi', 'Sci-Fi', [
  ('reading', 'Signal Decoding', 'Alien Queen'), ('math', 'Starship Engineering', 'Mecha Titan'),
  ('writing', 'Code Writing', 'Rogue AI'), ('cleaning', 'Cargo Sorting', 'Space Crate'),
  ('memory', 'Robot Building', 'Robot Pet'), ('patterns', 'Star Navigation', 'Black Hole')])

s = s.replace(fin_config, fantasy + scifi + fin_config)
s = s.replace(fin_liste, fin_liste[:-2] +
  "  { id: 'fantasy', name: 'Fantasy', img: 'assets/themes/fantasy.webp' },\n"
  "  { id: 'scifi', name: 'Sci-Fi', img: 'assets/themes/scifi.webp' },\n];")
open(p, 'w', encoding='utf-8').write(s)
print('gameData.jsx : thèmes Fantasy et Sci-Fi ajoutés')
