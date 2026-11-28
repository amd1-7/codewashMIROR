import sys

def patcher(chemin, remplacements):
    s = open(chemin, encoding='utf-8').read()
    for ancien, _ in remplacements:
        if s.count(ancien) != 1:
            sys.exit("Bloc introuvable dans " + chemin + ", rien n'a été modifié : " + ancien[:50])
    for ancien, nouveau in remplacements:
        s = s.replace(ancien, nouveau)
    return s

fichiers = {}

fichiers['src/utils/gameUtils.js'] = patcher('src/utils/gameUtils.js', [
  ("export const getWordForDifficulty = (difficulty) => {\n",
   "const WRITING_POOL_RANGES = { 1: [3, 5], 2: [5, 7], 3: [6, 8], 4: [7, 10], 5: [9, 15] };\n\n"
   "const pickThemedPool = (poolNumber, wordList) => {\n"
   "  const [min, max] = WRITING_POOL_RANGES[poolNumber] || WRITING_POOL_RANGES[1];\n"
   "  const themed = wordList.filter((w) => w.length >= min && w.length <= max);\n"
   "  return themed.length > 0 ? themed : wordList;\n"
   "};\n\n"
   "export const getWordForDifficulty = (difficulty, wordList) => {\n"),
  ("  const pool = WRITING_DIFFICULTY_POOLS[poolNumber];\n",
   "  const pool =\n"
   "    wordList && wordList.length > 0\n"
   "      ? pickThemedPool(poolNumber, wordList)\n"
   "      : WRITING_DIFFICULTY_POOLS[poolNumber];\n"),
])

fichiers['src/App.jsx'] = patcher('src/App.jsx', [
  ("      const wordData = getWordForDifficulty(diff);\n",
   "      const wordData = getWordForDifficulty(diff, THEME_CONFIG[activeTheme]?.assets?.writingWords);\n"),
])

fichiers['src/constants/gameData.jsx'] = patcher('src/constants/gameData.jsx', [
  ("    fantasyName: 'Enchanting Table',\n    actionName: 'Enchant!',\n    taskDescription: 'Speak the ancient words to channel enchantments and vanquish your foes!',",
   "    fantasyName: 'Spell Book',\n    actionName: 'Enchant!',\n    taskDescription: 'Speak the magic words to power your spells and defeat your foes!',"),
  ("    fantasyName: 'Redstone',\n", "    fantasyName: 'Circuits',\n"),
  ("    taskDescription: 'Power up your redstone circuits to activate traps and outsmart hostile mobs!',",
   "    taskDescription: 'Power up your circuits to activate traps and outsmart the monsters!',"),
  ("    fantasyName: 'Crafting Table',\n", "    fantasyName: 'Workshop',\n"),
  ("    fantasyName: 'Chest Management',\n", "    fantasyName: 'Inventory',\n"),
])

fichiers['src/components/skills/SkillCard.jsx'] = patcher('src/components/skills/SkillCard.jsx', [
  ('                                className="w-24 h-24 object-contain animate-bob"',
   '                                className="theme-img w-24 h-24 animate-bob"'),
  ('<SafeImage src={card.img} className="w-full h-full object-contain p-1" />',
   '<SafeImage src={card.img} className="theme-img p-1" />'),
])

fichiers['src/index.css'] = open('src/index.css', encoding='utf-8').read() + (
  "\n/* Boîte d'image commune à tous les thèmes : aucune déformation ni décalage */\n"
  ".theme-img {\n  width: 100%;\n  height: 100%;\n  object-fit: contain;\n  object-position: center;\n  image-rendering: pixelated;\n}\n")
if '.theme-img' in open('src/index.css', encoding='utf-8').read():
    sys.exit("index.css contient déjà .theme-img, rien n'a été modifié")

for chemin, contenu in fichiers.items():
    open(chemin, 'w', encoding='utf-8').write(contenu)
print('5 fichiers modifiés')
