import sys

def patcher(chemin, remplacements):
    s = open(chemin, encoding='utf-8').read()
    for ancien, _ in remplacements:
        if s.count(ancien) != 1:
            sys.exit("Bloc introuvable dans " + chemin + ", rien n'a été modifié : " + ancien[:50])
    for ancien, nouveau in remplacements:
        s = s.replace(ancien, nouveau)
    return s

sm = 'src/utils/soundManager.js'
cd = 'src/components/drawers/CosmeticsDrawer.jsx'

s1 = patcher(sm, [
  ("// Mob name to folder name mapping",
   "// Per-theme audio: each theme may override bgm tracks and UI sounds.\n"
   "// Missing entries fall back to the default (Minecraft) sounds.\n"
   "export const THEME_AUDIO = {\n  minecraft: {},\n};\n\n"
   "let soundTheme = 'minecraft';\n\n"
   "export const getThemeSound = (nom) => THEME_AUDIO[soundTheme]?.ui?.[nom] || UI_SOUNDS[nom] || null;\n\n"
   "export const getThemeTracks = (themeId) => THEME_AUDIO[themeId]?.bgm || BGM_TRACKS;\n\n"
   "export const setSoundTheme = (themeId) => {\n"
   "  soundTheme = THEME_AUDIO[themeId] ? themeId : 'minecraft';\n"
   "  getBGMManager().setTheme(soundTheme);\n};\n\n"
   "// Mob name to folder name mapping"),
  ("    this.tracks = [...BGM_TRACKS];\n  }\n",
   "    this.tracks = BGM_TRACKS;\n  }\n\n"
   "  setTheme(themeId) {\n"
   "    const tracks = getThemeTracks(themeId);\n"
   "    if (tracks === this.tracks) return;\n"
   "    this.tracks = tracks;\n"
   "    this.currentTrackIndex = -1;\n"
   "    if (!this.audio) return;\n"
   "    if (this.isPlaying) {\n      this.playNextTrack();\n    } else {\n      this.audio.pause();\n      this.audio = null;\n    }\n  }\n"),
  ("  const path = UI_SOUNDS[soundName];", "  const path = getThemeSound(soundName);"),
])

s2 = patcher(cd, [
  ("import React, { useState } from 'react';",
   "import React, { useState, useEffect } from 'react';"),
  ("import { ACHIEVEMENTS } from '../../constants/achievements';",
   "import { ACHIEVEMENTS } from '../../constants/achievements';\nimport { setSoundTheme } from '../../utils/soundManager';"),
  ("  const [showColorPicker, setShowColorPicker] = useState(false);\n",
   "  const [showColorPicker, setShowColorPicker] = useState(false);\n\n"
   "  useEffect(() => {\n    setSoundTheme(activeTheme);\n  }, [activeTheme]);\n"),
  ("gap-6 overflow-y-auto scrollbar-hide text-slate-200",
   "gap-6 overflow-y-auto [scrollbar-width:thin] [scrollbar-color:#facc15_transparent] text-slate-200"),
  ('<div className="grid grid-cols-2 gap-4">',
   '<div\n            data-testid="theme-list"\n            className="grid grid-cols-2 gap-4 max-h-[260px] overflow-y-auto pr-2 [scrollbar-width:thin] [scrollbar-color:#facc15_transparent]"\n          >'),
])

open(sm, 'w', encoding='utf-8').write(s1)
open(cd, 'w', encoding='utf-8').write(s2)
print('soundManager.js et CosmeticsDrawer.jsx modifiés')
