import sys
p = 'src/components/skills/SkillCard.jsx'
s = open(p, encoding='utf-8').read()
remplacements = [
  ("import { AURA_ADJECTIVES } from '../../utils/mobDisplayUtils';\n",
   "import { AURA_ADJECTIVES } from '../../utils/mobDisplayUtils';\nimport { getThemeImage } from '../../utils/themeAssets';\n"),
  ("    mobSrc = CHEST_BLOCKS[mobName] || themeData.assets.mobs[mobName] || BASE_ASSETS.axolotls.Pink;\n  } else if (config.id === 'patterns') {\n    // Patterns skill uses hostile mobs like other combat skills\n    mobSrc =\n      HOSTILE_MOBS[mobName] ||\n      BOSS_MOBS[mobName] ||\n      MINIBOSS_MOBS[mobName] ||\n      themeData.assets.mobs[mobName];\n    if (!mobSrc) {\n      // Fallback to Zombie if the provided name is invalid (should not happen with proper state management)\n      displayMobName = 'Zombie';\n      mobSrc = HOSTILE_MOBS[displayMobName] || BASE_ASSETS.axolotls.Pink;\n    }\n  } else {\n    // Combat skills (reading, writing, math) - validate mob exists\n    // Check hostile mobs, boss mobs, and miniboss mobs\n    mobSrc =\n      HOSTILE_MOBS[mobName] ||\n      BOSS_MOBS[mobName] ||\n      MINIBOSS_MOBS[mobName] ||\n      themeData.assets.mobs[mobName];\n    if (!mobSrc) {\n      // Fallback to Zombie if the provided name is invalid (should not happen with proper state management)\n      displayMobName = 'Zombie';\n      mobSrc = HOSTILE_MOBS[displayMobName] || BASE_ASSETS.axolotls.Pink;\n    }\n  }\n",
   "    mobSrc =\n      getThemeImage(themeData, 'chests', mobName) ||\n      getThemeImage(themeData, 'mobs', mobName) ||\n      BASE_ASSETS.axolotls.Pink;\n  } else {\n    mobSrc = getThemeImage(themeData, 'mobs', mobName);\n    if (!mobSrc) {\n      displayMobName = 'Zombie';\n      mobSrc = getThemeImage(themeData, 'mobs', 'Zombie') || BASE_ASSETS.axolotls.Pink;\n    }\n  }\n"),
  ("        deck.map((mobKey, i) => ({ id: i, color: mobKey, img: FRIENDLY_MOBS[mobKey] })),",
   "        deck.map((mobKey, i) => ({\n          id: i,\n          color: mobKey,\n          img: getThemeImage(themeData, 'friendly', mobKey),\n        })),"),
  ("  }, [isBattling, config.id, memoryPairs]);",
   "  }, [isBattling, config.id, memoryPairs, themeData]);"),
  ("  FRIENDLY_MOBS,\n  HOSTILE_MOBS,\n  CHEST_BLOCKS,\n  BOSS_MOBS,\n  MINIBOSS_MOBS,\n  DIFFICULTY_IMAGES,",
   "  FRIENDLY_MOBS,\n  DIFFICULTY_IMAGES,"),
]
for ancien, nouveau in remplacements:
    if s.count(ancien) != 1:
        sys.exit('Bloc introuvable, rien n\'a été modifié : ' + ancien[:60])
for ancien, nouveau in remplacements:
    s = s.replace(ancien, nouveau)
open(p, 'w', encoding='utf-8').write(s)
print('SkillCard.jsx modifié')
