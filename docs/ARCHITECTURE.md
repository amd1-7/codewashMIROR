# Architecture (29/11/2026)

Vue d'ensemble en 2 minutes : ce que fait chaque partie et qui appelle qui.

```mermaid
flowchart TD
  main[main.jsx] --> loader[AppLoader / LoadingScreen]
  loader --> App[App.jsx<br/>état du joueur, combats, profils]
  App --> SkillCard[SkillCard<br/>carte d'une compétence]
  App --> Drawers[Menus : Settings, Cosmetics, Achievements]
  App --> Phantom[PhantomEvent]
  SkillCard --> Memory[games/MemoryGame]
  SkillCard --> Pattern[games/PatternGame]
  SkillCard --> Answer[games/AnswerInput<br/>Math et Writing]

  subgraph Domaine["Logique pure (sans React, testée)"]
    combat[utils/combat<br/>dégâts, XP, défaite, mort]
    game[utils/gameUtils<br/>défis, mobs, XP]
    mg[utils/memoryGame]
    pg[utils/patternGame]
    ai[utils/answerInput]
    style[utils/skillCardStyle]
    theme[utils/themeAssets]
  end

  subgraph IO["Entrées / sorties (un seul point d'accès chacune)"]
    storage[utils/storage<br/>localStorage]
    rng[utils/rng<br/>hasard et horloge]
    sound[utils/soundManager<br/>audio]
    speech[webkitSpeechRecognition]
  end

  App --> combat
  App --> game
  App --> storage
  App --> rng
  App --> sound
  App --> speech
  Memory --> mg
  Pattern --> pg
  Answer --> ai
  SkillCard --> style
  style --> theme
  mg --> theme
  game --> rng
  mg --> rng
  pg --> rng
  Phantom --> rng
  Phantom --> storage
  data[(constants/gameData<br/>données des thèmes, mobs, mots)] --> game
  data --> theme
```

## Règles

- **Domaine / IO séparés.** Les règles du jeu (`utils/combat`, `gameUtils`, `memoryGame`,
  `patternGame`, `answerInput`) ne touchent ni au stockage, ni au son, ni à l'heure. Elles se testent
  avec de simples valeurs.
- **Une seule porte par entrée/sortie** : `storage.js` pour la sauvegarde (D-06), `rng.js` pour le
  hasard et l'horloge (D-20, ADR 0003), `soundManager.js` pour l'audio.
- **Thèmes = données.** Un thème ne demande pas de code : `THEME_CONFIG` et `THEME_AUDIO`, lus par
  `getThemeImage` / `getThemeSound` avec repli sur Minecraft (ADR 0002).
- **Mini-jeux = composants autonomes** dans `components/skills/games/`, montés quand le combat
  commence : leur état repart à zéro tout seul.

## Où commencer pour…

| Besoin                       | Fichier                                                      |
| ---------------------------- | ------------------------------------------------------------ |
| Changer une règle de combat  | `src/utils/combat.js`                                        |
| Ajouter un thème             | `docs/AJOUTER-UN-THEME.md`                                   |
| Toucher à la sauvegarde      | `src/utils/storage.js` (clés : `SAVE_KEYS`)                  |
| Rendre un test reproductible | `setRandomSource` / `setClock` (`src/utils/rng.js`)          |
| Ajouter un mini-jeu          | `src/components/skills/games/` + un module pur dans `utils/` |
| Comprendre la dette restante | `docs/DEBT.md`, section 9                                    |
