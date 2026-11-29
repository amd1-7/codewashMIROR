# Registre de dette technique

Registre de la dette technique du projet, maintenu par l'équipe Code Wash Inc. Le projet reçu a été entièrement « vibe-codé » : il fonctionne, mais il ne dispose ni de tests, ni de CI de qualité (seul un workflow de build existe), et contient de nombreux _code smells_ (fichiers géants, fonctions très complexes, duplication, code mort, couplage fort).

Ce registre sert à **mesurer** l'état initial, **recenser** chaque élément de dette et **planifier** leur traitement. Il sert ensuite de preuve avant/après, puis de carte de la dette résiduelle pour l'équipe suivante.

| Section | Contenu                                                      |
| ------- | ------------------------------------------------------------ |
| 2       | Métriques de référence                                       |
| 3       | Carte du code : stack, modules, état, I/O, flux critiques    |
| 4       | Registre des éléments de dette (D-01 à D-31)                 |
| 5       | Matrice des risques                                          |
| 6       | Plan d'attaque, indicateurs de suivi, lien avec les missions |
| 7       | Issues GitHub                                                |
| Annexe  | Reproduire les mesures                                       |

**Règle d'entretien :** chaque PR de refactoring référence son identifiant `D-xx` et met à jour les colonnes « Statut » et « Issue ». Toute nouvelle dette reçoit un nouvel identifiant. Les mesures sont refaites avec les mêmes outils après chaque phase.

---

## 2. Métriques de référence

Mesures prises sur `src/` **avant tout refactoring**. Les exports bruts sont dans `docs/metrics_loc.csv` et `docs/metrics_complexity.csv`. Les outils et leur installation sont listés en [annexe](#annexe--reproduire-les-mesures).

### 2.1 Taille du code : `sloc`

**Outil :** compte les lignes physiques, de code, de commentaires et vides de chaque fichier source.

**Commande :**

```bash
npx sloc src/
```

**Résultats :**

| Métrique                           | Valeur |
| ---------------------------------- | ------ |
| Fichiers lus                       | 26     |
| Lignes physiques                   | 6 999  |
| Lignes de code source              | 5 796  |
| Lignes de commentaires             | 769    |
| Lignes mixtes (code + commentaire) | 167    |
| Lignes vides                       | 601    |
| TODO                               | 0      |

**Observations :**

- Environ 83 % de code et ~11 % de commentaires : faible pour un projet destiné à être transmis.
- Aucun `TODO` : les problèmes connus ne sont pas signalés dans le code.
- `cloc` (2.2) confirme le volume : 5 795 lignes de code dans 25 fichiers.

**Conclusion :** projet de taille moyenne (~7 000 lignes), entièrement cartographiable. Le manque de commentaires justifie un effort de documentation (D-18).

### 2.2 Taille par fichier : `cloc --by-file`

**Outil :** compte les lignes de code, de commentaires et vides fichier par fichier.

**Commande :**

```bash
npx cloc . --by-file --csv --out=docs/metrics_loc.csv --exclude-dir=node_modules,venv
```

**Résultats** (fichiers de `src/`, triés par lignes de code) :

| Fichier                                       | Code      | Commentaires | Vides   | % de `src/` |
| --------------------------------------------- | --------- | ------------ | ------- | ----------- |
| `App.jsx`                                     | **1 210** | 144          | 139     | 20,9 %      |
| `components/ui/GlobalStyles.jsx`              | **1 169** | 50           | 83      | 20,2 %      |
| `components/skills/SkillCard.jsx`             | **648**   | 69           | 61      | 11,2 %      |
| `constants/gameData.jsx`                      | 375       | 18           | 24      | 6,5 %       |
| `components/drawers/CosmeticsDrawer.jsx`      | 305       | 4            | 13      | 5,3 %       |
| `constants/achievements.js`                   | 270       | 19           | 29      | 4,7 %       |
| `utils/gameUtils.js`                          | 258       | 58           | 48      | 4,5 %       |
| `components/drawers/MenuDrawer.jsx`           | 238       | 5            | 19      | 4,1 %       |
| `components/drawers/MenuDrawer_old.jsx`       | 216       | 4            | 11      | 3,7 %       |
| `utils/soundManager.js`                       | 178       | 71           | 38      | 3,1 %       |
| `components/profile/ProfileCard.jsx`          | 127       | 2            | 13      | 2,2 %       |
| `components/PhantomEvent.jsx`                 | 113       | 15           | 22      | 1,9 %       |
| `utils/achievementUtils.js`                   | 112       | 73           | 32      | 1,9 %       |
| `components/ui/ParentalVerificationModal.jsx` | 109       | 5            | 11      | 1,9 %       |
| `components/modals/ResetModal.jsx`            | 98        | 0            | 9       | 1,7 %       |
| `components/ui/PixelHeart.jsx`                | 72        | 13           | 8       | 1,2 %       |
| `components/ui/AchievementToast.jsx`          | 68        | 5            | 9       | 1,2 %       |
| `components/drawers/SettingsDrawer.jsx`       | 62        | 0            | 5       | 1,1 %       |
| `index.css`                                   | 43        | 3            | 8       | 0,7 %       |
| `components/ui/MobWithAura.jsx`               | 35        | 18           | 4       | 0,6 %       |
| `utils/mobDisplayUtils.js`                    | 26        | 13           | 5       | 0,4 %       |
| `constants/assets.js`                         | 23        | 12           | 2       | 0,4 %       |
| `components/modals/BugReportModal.jsx`        | 16        | 0            | 3       | 0,3 %       |
| `components/ui/SafeImage.jsx`                 | 15        | 1            | 4       | 0,3 %       |
| `main.jsx`                                    | 9         | 0            | 1       | 0,2 %       |
| **Total (25 fichiers)**                       | **5 795** | **602**      | **601** | 100 %       |

**Observations :**

- **3 fichiers concentrent 52 % du code** (`App.jsx`, `GlobalStyles.jsx`, `SkillCard.jsx`). 5 fichiers dépassent 300 lignes, 3 dépassent 500.
- `GlobalStyles.jsx` est un composant qui rend une balise `<style>` contenant tout le CSS dans une chaîne (32 `@keyframes`, au moins 46 règles de classe) : il gêne le futur système de thèmes (D-16).
- `MenuDrawer_old.jsx` pèse autant qu'un composant actif : c'est du code mort (D-03).

**Conclusion :** la dette de taille est concentrée sur trois fichiers. Les tailles de `cloc` sont la référence du document.

### 2.3 Complexité cyclomatique : `lizard`

**Outil :** calcule, pour chaque fonction, la complexité cyclomatique (CCN, nombre de chemins d'exécution indépendants), les lignes de code, les paramètres et la longueur. Seuils usuels : ≤ 10 acceptable, > 15 à refactorer.

**Commande :**

```bash
lizard src/ electron/ -l javascript --csv > docs/metrics_complexity.csv
lizard src/ -l javascript -w          # fonctions au-dessus des seuils uniquement
```

**Résultats :** 396 fonctions analysées dans `src/`.

| Indicateur                      | Valeur                |
| ------------------------------- | --------------------- |
| Complexité moyenne par fonction | 2,76                  |
| Fonctions avec CCN > 10         | 14                    |
| Fonctions avec CCN > 15         | 8                     |
| Fonctions avec CCN > 20         | 5                     |
| CCN maximale                    | **101** (`SkillCard`) |

Top 10 des fonctions les plus complexes :

| #   | Fonction           | Fichier (lignes)                        | CCN     | Longueur |
| --- | ------------------ | --------------------------------------- | ------- | -------- |
| 1   | `SkillCard`        | `skills/SkillCard.jsx` (65–776)         | **101** | 712      |
| 2   | (anonyme)          | `App.jsx` (94–164)                      | 31      | 71       |
| 3   | (anonyme)          | `drawers/MenuDrawer.jsx` (142–253)      | 27      | 112      |
| 4   | (anonyme)          | `App.jsx` (569–788)                     | 24      | 220      |
| 5   | (anonyme)          | `drawers/CosmeticsDrawer.jsx` (108–224) | 21      | 117      |
| 6   | `handleSuccessHit` | `App.jsx` (444–804)                     | 17      | 361      |
| 7   | (anonyme)          | `App.jsx` (1387–1431)                   | 16      | 45       |
| 8   | `App`              | `App.jsx` (49–1491)                     | 16      | 1 443    |
| 9   | `getMobForSkill`   | `utils/gameUtils.js` (33–77)            | 15      | 45       |
| 10  | (anonyme)          | `drawers/CosmeticsDrawer.jsx` (227–314) | 15      | 88       |

Répartition par fichier (fichiers avec au moins une fonction CCN > 10) :

| Fichier               | Fonctions | CCN max | CCN moyenne | Fonctions > 10 |
| --------------------- | --------- | ------- | ----------- | -------------- |
| `SkillCard.jsx`       | 61        | 101     | 3,7         | 2              |
| `App.jsx`             | 135       | 31      | 2,7         | 5              |
| `MenuDrawer.jsx`      | 9         | 27      | 4,9         | 1              |
| `CosmeticsDrawer.jsx` | 11        | 21      | 5,1         | 2              |
| `gameUtils.js`        | 20        | 15      | 3,4         | 2              |
| `MobWithAura.jsx`     | 1         | 11      | 11,0        | 1              |
| `ProfileCard.jsx`     | 16        | 11      | 2,7         | 1              |

**Observations :**

- Distribution très asymétrique : moyenne de 2,76, mais une fonction à 101.
- `SkillCard` est une seule fonction de 712 lignes : tout le comportement des mini-jeux y est concentré, ce qui la rend impossible à tester unitairement.
- `App.jsx` contient 135 fonctions internes. `lizard` compte les fermetures à part, d'où une CCN de 16 pour `App` malgré ses 1 443 lignes.
- `MenuDrawer.jsx` et `CosmeticsDrawer.jsx` ne ressortent que dans cette analyse (D-23).
- Les fichiers de données (`gameData.jsx`, `achievements.js`) ont une CCN max de 2 : leur mauvais score FTA vient de leur volume.
- `lizard` analyse le JSX de façon approximative : les valeurs des composants sont indicatives et seront recoupées par la règle ESLint `complexity` (D-24).

**Conclusion :** 14 fonctions dépassent 10 et 8 dépassent 15. `SkillCard` est le hotspot n° 1, `handleSuccessHit` et les fermetures d'`App.jsx` le n° 2. Les tests de caractérisation portent donc sur le **comportement** (section 3.6) et non sur les fonctions une à une.

### 2.4 Maintenabilité : `fta-cli`

**Outil :** (Fast TypeScript Analyzer) attribue à chaque fichier un score combinant complexité cyclomatique, volume de Halstead et taille. Plus le score est bas, mieux c'est.

**Commande :**

```bash
npx fta-cli src/
```

**Résultats :** 24 fichiers analysés.

| Évaluation        | Score   | Fichiers |
| ----------------- | ------- | -------- |
| Needs improvement | > 60    | 6        |
| Could be better   | 50 – 60 | 7        |
| OK                | < 50    | 11       |

| Fichier                                  | Lignes de code | Score FTA  |
| ---------------------------------------- | -------------- | ---------- |
| `App.jsx`                                | 1 210          | **101,03** |
| `components/skills/SkillCard.jsx`        | 648            | 85,79      |
| `constants/gameData.jsx`                 | 375            | 70,19      |
| `components/drawers/CosmeticsDrawer.jsx` | 305            | 63,18      |
| `utils/gameUtils.js`                     | 258            | 62,68      |
| `constants/achievements.js`              | 270            | 62,01      |

**Observations :**

- `App.jsx` est un God component : son score est presque le double du seuil d'alerte.
- `gameData.jsx`, `achievements.js` et `gameUtils.js` mélangent vraisemblablement données et logique.
- `GlobalStyles.jsx` obtient 7,14 malgré ses 1 100+ lignes : score trompeur pour un fichier de CSS embarqué.
- `MenuDrawer_old.jsx` (57,31) confirme la présence de code mort.

**Conclusion :** 6 fichiers sur 24 sont en zone rouge. Le classement `App.jsx` > `SkillCard.jsx` est identique dans `fta-cli` et `lizard`.

### 2.5 Duplication : `jscpd`

**Outil :** détecte les blocs de code copiés-collés, au sein d'un fichier ou entre fichiers.

**Commande :**

```bash
npx jscpd src/
```

**Résultats :**

| Format     | Fichiers | Lignes | Clones | Lignes dupliquées |
| ---------- | -------- | ------ | ------ | ----------------- |
| CSS        | 1        | 54     | 0      | 0 (0 %)           |
| JavaScript | 6        | 1 267  | 0      | 0 (0 %)           |
| JSX        | 16       | 4 365  | 6      | 144 (3,30 %)      |
| **Total**  | 23       | 5 686  | **6**  | **144 (2,53 %)**  |

| #   | Fichier(s)                                                | Lignes | Type           |
| --- | --------------------------------------------------------- | ------ | -------------- |
| 1   | `App.jsx` [210–216] ↔ [229–235]                           | 7      | interne        |
| 2   | `CosmeticsDrawer.jsx` [152–176] ↔ [259–283]               | 25     | interne        |
| 3   | `MenuDrawer.jsx` [20–30] ↔ `MenuDrawer_old.jsx` [40–50]   | 11     | entre fichiers |
| 4   | `MenuDrawer.jsx` [36–49] ↔ `MenuDrawer_old.jsx` [50–63]   | 14     | entre fichiers |
| 5   | `MenuDrawer.jsx` [57–134] ↔ `MenuDrawer_old.jsx` [95–172] | 78     | entre fichiers |
| 6   | `SkillCard.jsx` [167–175] ↔ [175–184]                     | 9      | interne        |

**Observations :**

- **3 clones sur 6 (103 lignes sur 144, ~72 %)** viennent de la paire `MenuDrawer.jsx` / `MenuDrawer_old.jsx`.
- Les 3 autres sont des blocs de rendu répétés, candidats à un sous-composant.
- Aucune duplication dans les fichiers `.js`.
- Les copier-coller de logique légèrement modifiés (migration `heroSkills_v23` copiée 4 fois, motif `new Audio` répété) échappent à `jscpd` : ils sont traités par D-06 et D-21.

**Conclusion :** duplication faible et localisée. Supprimer `MenuDrawer_old.jsx` élimine la moitié des clones sans risque fonctionnel.

### 2.6 Code mort et dépendances : `knip`

**Outil :** détecte les fichiers jamais importés, les exports inutilisés par un autre fichier et les dépendances mal déclarées.

**Commande :**

```bash
npx knip
```

**Résultats :**

| Catégorie                 | Nombre | Détail                                                                   |
| ------------------------- | ------ | ------------------------------------------------------------------------ |
| Fichiers inutilisés       | 2      | `components/drawers/MenuDrawer_old.jsx`, `constants/assets.js`           |
| Dépendances non déclarées | 1      | `tailwindcss` (utilisé dans `src/index.css:1` et `tailwind.config.js:1`) |
| Exports inutilisés        | 16     | tableau ci-dessous                                                       |

| Fichier                     | Exports inutilisés (ligne)                                                                                                                          |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `constants/achievements.js` | `PHANTOM_HUNTER_TIERS` (32), `COMBINED_LEVEL_TIERS` (43), `SKILL_MASTERY_TIERS` (54), `getAllAchievements` (313), `getAchievementsByCategory` (316) |
| `constants/gameData.jsx`    | `formatDisplayName` (279), `WRITING_ITEMS_BY_LENGTH` (397), `MOB_KEYS` (408)                                                                        |
| `utils/achievementUtils.js` | `recordLoginDate` (189)                                                                                                                             |
| `utils/gameUtils.js`        | `getDifficultyMultiplier` (93), `getExpectedDifficulty` (112), `getItemsForLength` (321)                                                            |
| `utils/mobDisplayUtils.js`  | `generateMobWithAura` (32)                                                                                                                          |
| `utils/soundManager.js`     | `playUISound` (179), `playMobSay` (276), `UI_SOUND_NAMES` (287)                                                                                     |

**Observations :**

- `knip` confirme les deux fichiers orphelins trouvés par `madge` (3.2) : code mort recoupé par trois outils.
- `tailwindcss` est importé mais absent de `package.json` : le build repose sur une dépendance transitive (`@tailwindcss/postcss`), fragile en CI.
- Un export inutilisé n'est pas forcément mort : il peut servir en interne.
- Certains noms (`recordLoginDate`, `playMobSay`) suggèrent des fonctionnalités jamais branchées, donc un possible bug fonctionnel plutôt que du code mort.

**Conclusion :** 2 fichiers et 16 exports sont nettoyables à faible risque une fois les tests en place. La déclaration de `tailwindcss` conditionne une installation reproductible en CI.

#### Mesure après D-15 (déclaration de `tailwindcss`)

**Commande :** `npx knip` (knip 6.48.0).

| Catégorie                      | Avant             | Après                                 | Évolution                                                                                  |
| ------------------------------ | ----------------- | ------------------------------------- | ------------------------------------------------------------------------------------------ |
| Fichiers inutilisés            | 2                 | 2                                     | inchangé (D-03, D-13)                                                                      |
| Dépendances non déclarées      | 1 (`tailwindcss`) | **0**                                 | corrigé par D-15                                                                           |
| Dépendances de dev inutilisées | 0                 | **1** (`@testing-library/user-event`) | nouvelle dette D-31                                                                        |
| Exports inutilisés             | 16                | **14**                                | `getDifficultyMultiplier` et `getExpectedDifficulty` désormais utilisés par les tests F-04 |

**Observations :**

- `tailwindcss@4.1.17` est déclaré avec la version déjà installée : aucun changement de comportement, `npm run build` et les 61 tests passent.
- `@testing-library/user-event` a été installé avec Vitest (D-05) mais aucun test ne l'utilise encore : à utiliser (F-05 à F-08) ou à retirer (D-31).
- La baisse de 16 à 14 exports ne traduit pas un nettoyage : deux exports sont simplement devenus utilisés par les tests.

### 2.7 Couverture de tests

**Outil :** `Vitest` avec `@vitest/coverage-v8`, natif Vite. Le choix est acté dans un ADR en phase 0.

**Commande :**

```bash
npx vitest run --coverage
```

**Résultats :** aucun framework de test dans les dépendances, aucun dossier de tests. **Couverture de départ : 0 %.**

**Conclusion :** sans filet, toute modification d'`App.jsx` ou de la persistance se fait à l'aveugle (D-05, D-24). Les seuils de CI sont fixés en phase 0 et relevés à chaque phase (6.3).

#### Mesure après D-05 (tests de caractérisation F-01 à F-04)

**Commande :** `npm run test:coverage` — 5 fichiers de test, **61 tests**, tous verts (≈ 13 s).

| Périmètre                         | Instructions | Branches    | Fonctions   | Lignes      |
| --------------------------------- | ------------ | ----------- | ----------- | ----------- |
| **Tous les fichiers**             | **60,56 %**  | **56,75 %** | **51,76 %** | **64,14 %** |
| `App.jsx`                         | 57,38 %      | 57,01 %     | 45,18 %     | 59,08 %     |
| `SkillCard.jsx`                   | 41,04 %      | 47,13 %     | 24,59 %     | 49,27 %     |
| `gameUtils.js`                    | 85,52 %      | 70,11 %     | 85 %        | 86,71 %     |
| `ParentalVerificationModal.jsx`   | 19,51 %      | 10 %        | 11,11 %     | 17,94 %     |
| `MenuDrawer_old.jsx`, `assets.js` | 0 %          | —           | —           | 0 %         |

| Fichier de test                        | Flux                                            | Tests |
| -------------------------------------- | ----------------------------------------------- | ----- |
| `smoke.test.jsx`                       | Montage du jeu                                  | 1     |
| `F-01-sauvegarde-profil.test.jsx`      | Sauvegarde et chargement d'un profil            | 12    |
| `F-02-migration-ancienne-cle.test.jsx` | Migration de `heroSkills_v23`                   | 7     |
| `F-03-reussite-defi.test.jsx`          | Réussite d'un défi (dégâts, XP, niveaux, stats) | 9     |
| `F-04-generation-defis.test.js`        | Génération des défis et des mobs                | 32    |

**Observations :**

- La couverture passe de **0 % à 64 %** des lignes : les flux critiques sont figés avant tout refactoring.
- La couverture est **large mais pas profonde** : beaucoup de lignes sont exécutées par le simple montage d'`App`, sans être vérifiées. Le chiffre fixe un seuil de non-régression, pas un niveau de confiance.
- Les zones faibles (`SkillCard.jsx`, modales, vérification parentale) correspondent aux flux F-05 à F-08, prévus en phase 2.
- `MenuDrawer_old.jsx` et `assets.js` à 0 % confirment le code mort (D-03, D-13).
- Les tests ont révélé deux nouvelles dettes : **D-29** (mini-boss vaincu en un coup) et **D-30** (avertissements au premier lancement).
- L'aléatoire, les minuteurs et la date ont dû être figés dans les tests (`vi.spyOn(Math, 'random')`, `vi.useFakeTimers`, `vi.setSystemTime`) : preuve concrète du besoin de coutures injectables (3.5, D-11, D-20).

**Conclusion :** le filet de sécurité existe. Le seuil de couverture de la CI (D-24) sera fixé juste sous cette mesure, puis relevé à chaque phase.

### 2.8 Synthèse de la baseline

| Indicateur                                 | Valeur de départ                    | Outil     |
| ------------------------------------------ | ----------------------------------- | --------- |
| Lignes physiques / code (`src/`)           | 6 999 / 5 796                       | `sloc`    |
| Commentaires                               | ~11 %                               | `sloc`    |
| Fichiers de plus de 500 lignes de code     | 3                                   | `cloc`    |
| Part du code dans les 3 plus gros fichiers | 52 %                                | `cloc`    |
| Complexité moyenne / maximale par fonction | 2,76 / 101                          | `lizard`  |
| Fonctions CCN > 10 / > 15                  | 14 / 8                              | `lizard`  |
| Fichiers FTA « Needs improvement »         | 6 / 24                              | `fta-cli` |
| Plus mauvais score FTA                     | 101,03 (`App.jsx`)                  | `fta-cli` |
| Duplication                                | 2,53 % (144 lignes, 6 clones)       | `jscpd`   |
| Fichiers / exports inutilisés              | 2 / 16                              | `knip`    |
| Dépendances non déclarées                  | 1 (`tailwindcss`) → 0 après D-15    | `knip`    |
| Dépendances circulaires                    | 0                                   | `madge`   |
| Couverture de tests                        | 0 % (64,14 % des lignes après D-05) | `vitest`  |

**Hotspots :**

1. `App.jsx` : God component, fonctions CCN 31 / 24 / 17, 1 clone interne.
2. `SkillCard.jsx` : fonction de 712 lignes à CCN 101, 1 clone interne.
3. `GlobalStyles.jsx` : 1 169 lignes, 2e fichier du projet.
4. `MenuDrawer_old.jsx` : code mort, source de 3 clones.
5. `MenuDrawer.jsx` et `CosmeticsDrawer.jsx` : fonctions CCN 27 et 21, clone de 25 lignes.
6. `constants/` et `utils/gameUtils.js` : données et logique mélangées.

---

## 3. Carte du code

Objectif : identifier les modules, les dépendances, l'emplacement de l'état et des entrées/sorties (I/O). Ces informations déterminent l'ordre des refactorings et les points où injecter horloge, stockage, audio, micro et aléatoire pour rendre le code testable.

### 3.1 Stack et composition du dépôt : `cloc`

**Outil :** compte les lignes de code par langage sur l'ensemble du dépôt.

**Commande :**

```bash
npx cloc . --exclude-dir=node_modules,venv
```

**Résultats :**

| Langage    | Fichiers | Lignes de code | Commentaires |
| ---------- | -------- | -------------- | ------------ |
| JSX        | 18       | 4 885          | 353          |
| JavaScript | 11       | 975            | 261          |
| SVG        | 4        | 7 945          | 78           |
| JSON       | 2        | 7 536          | 0            |
| Markdown   | 1        | 151            | 0            |
| YAML       | 1        | 52             | 3            |
| CSS        | 1        | 43             | 3            |
| HTML       | 1        | 13             | 0            |
| **Total**  | **39**   | **21 600**     | **698**      |

**Observations :**

- Le total est gonflé par les SVG et le JSON (`package-lock.json`) : le code applicatif (JSX + JS) représente environ 5 860 lignes.
- Stack : React 19, Vite (`rolldown-vite`), Tailwind CSS 4, ESLint 9, Electron 39 + electron-builder pour la version desktop.
- Aucun framework de test dans les dépendances.
- Un workflow GitHub Actions (`.github/workflows/build-exe.yml`, 52 lignes) construit l'exécutable Windows et publie une release à chaque push sur `main` ; il n'exécute ni test, ni lint, ni couverture, et ne se déclenche pas sur les pull requests.
- Documentation existante : un seul fichier, `docs/MICROPHONE_FEATURE.md`.

**Conclusion :** application React + Electron de petite taille, sans filet de sécurité. Le périmètre à nettoyer est d'environ 5 900 lignes de JS/JSX.

### 3.2 Modules et dépendances : `madge`

**Outil :** analyse les `import` pour produire le graphe de dépendances et détecter les cycles. Le graphe complet est dans [`architecture.svg`](./architecture.svg).

**Commandes :**

```bash
npx madge --circular --extensions js,jsx .
npx madge --extensions js,jsx --image docs/architecture.svg src/    # nécessite Graphviz
```

**Résultats :** 29 fichiers traités, **aucune dépendance circulaire**.

| Couche            | Fichiers                                                                                                  | Rôle                                                                   |
| ----------------- | --------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| Point d'entrée    | `src/main.jsx`                                                                                            | Monte `App` et charge `index.css`                                      |
| Orchestrateur     | `src/App.jsx`                                                                                             | État global, logique de jeu, persistance, reconnaissance vocale, rendu |
| Composants métier | `skills/SkillCard.jsx`, `PhantomEvent.jsx`                                                                | Mini-jeux et événement aléatoire                                       |
| Tiroirs           | `MenuDrawer.jsx`, `SettingsDrawer.jsx`, `CosmeticsDrawer.jsx`                                             | Menus latéraux                                                         |
| Modales           | `ResetModal.jsx`, `BugReportModal.jsx`                                                                    | Réinitialisation, signalement de bug                                   |
| Profil            | `profile/ProfileCard.jsx`                                                                                 | Gestion des profils                                                    |
| UI réutilisable   | `SafeImage`, `PixelHeart`, `AchievementToast`, `MobWithAura`, `ParentalVerificationModal`, `GlobalStyles` | Briques d'interface                                                    |
| Utilitaires       | `gameUtils.js`, `achievementUtils.js`, `mobDisplayUtils.js`, `soundManager.js`                            | Logique et audio                                                       |
| Données           | `constants/gameData.jsx`, `constants/achievements.js`, `constants/assets.js`                              | Contenu du jeu                                                         |
| Desktop           | `electron/main.cjs`                                                                                       | Fenêtre Electron (hors graphe `madge`)                                 |

```mermaid
flowchart TD
    main[main.jsx] --> App[App.jsx]

    App --> Phantom[PhantomEvent]
    App --> Cos[CosmeticsDrawer]
    App --> Menu[MenuDrawer]
    App --> Sett[SettingsDrawer]
    App --> Bug[BugReportModal]
    App --> Reset[ResetModal]
    App --> Skill[SkillCard]
    App --> Toast[AchievementToast]
    App --> Styles[GlobalStyles]
    App --> Heart[PixelHeart]
    App --> Safe[SafeImage]
    App --> gameData[(gameData.jsx)]
    App --> achU[achievementUtils]
    App --> gameU[gameUtils]
    App --> mobU[mobDisplayUtils]
    App --> sound[[soundManager]]

    Phantom --> gameData
    Phantom --> sound
    Cos --> Safe
    Cos --> ach[(achievements.js)]
    Cos --> gameData
    Menu --> Safe
    Menu --> ach
    Menu --> gameData
    Menu --> achU
    Menu --> gameU
    Sett --> Prof[ProfileCard]
    Prof --> Parental[ParentalVerificationModal]
    Prof --> Safe
    Prof --> gameData
    Skill --> Mob[MobWithAura]
    Skill --> Parental
    Skill --> Safe
    Skill --> gameData
    Skill --> gameU
    Skill --> mobU
    Skill --> sound
    Mob --> Safe
    Toast --> ach
    achU --> ach
    gameU --> gameData

    MenuOld[MenuDrawer_old]:::dead -.-> gameData
    MenuOld -.-> Safe
    MenuOld -.-> gameU
    assets[(assets.js)]:::dead

    classDef dead stroke-dasharray: 5 5,color:#b00020
```

_Traits pointillés rouges : fichiers que personne n'importe (code mort)._

| Constat                                             | Valeur                                                                         |
| --------------------------------------------------- | ------------------------------------------------------------------------------ |
| Imports directs depuis `App.jsx`                    | **16** modules (sur 24 fichiers du graphe `src/`)                              |
| Modules les plus importés                           | `gameData.jsx` (8), `SafeImage` (7), `achievements.js` (4), `gameUtils.js` (4) |
| Composants qui appellent `soundManager` directement | `App`, `SkillCard`, `PhantomEvent`                                             |
| Fichiers orphelins                                  | `MenuDrawer_old.jsx`, `constants/assets.js`                                    |
| Dépendances circulaires                             | 0                                                                              |

**Observations :**

- Le graphe est un hub : tout passe par `App.jsx`, cohérent avec son score FTA de 101.
- `gameData.jsx` est le noyau de données (8 dépendants) : toute modification de sa structure a un large rayon d'impact. Son extension `.jsx` suggère un mélange de données et de présentation.
- Les utilitaires ne dépendent que des constantes et il n'y a aucun cycle : le sens des dépendances est sain, ce qui facilite l'extraction de la logique métier.
- `SkillCard` et `PhantomEvent` appellent `soundManager` directement : l'audio est mélangé au rendu.

**Conclusion :** architecture simple et sans cycle, mais centralisée à l'excès autour d'`App.jsx`. La découpe peut se faire progressivement, en extrayant hooks et services.

### 3.3 État de l'application : `ripgrep`

**Outil :** recherche les accès à `localStorage`, aux variables globales et à `window`.

**Commandes :**

```bash
rg -n "localStorage|sessionStorage|indexedDB|cookie" src/
rg -n "^(let|var)\s+" src/
rg -n "window\.|global\.|globalThis\." src/
```

**Résultats :** tout l'état persistant passe par `localStorage` (`App.jsx`, `PhantomEvent.jsx`). Aucun `sessionStorage`, `indexedDB` ni cookie. Trois variables globales de module.

**État React (`App.jsx`) :**

| État                            | Ligne     | Initialisé depuis                                        |
| ------------------------------- | --------- | -------------------------------------------------------- |
| `currentProfile`                | 50        | `localStorage` (`currentProfile_v1`)                     |
| `profileNames`                  | 51        | `localStorage` (`heroProfileNames_v1`)                   |
| `parentStatus`                  | 52        | `localStorage` (`heroParentStatus_v1`)                   |
| Données de jeu du profil        | ~88 → 294 | `localStorage` via `getStorageKey(profileId)`            |
| `selectedBorder`, `borderColor` | 275 → 294 | `localStorage` (`borderEffect_p{n}`, `borderColor_p{n}`) |

**État persistant (`localStorage`) :**

| Clé                                     | Lieu(x)                               | Contenu                                   |
| --------------------------------------- | ------------------------------------- | ----------------------------------------- |
| `getStorageKey(profileId)`              | `App.jsx` 88, 173, 186, 220, 285, 966 | Sauvegarde complète d'un profil           |
| `heroSkills_v23`                        | `App.jsx` 89, 175, 188, 221, 967      | Ancienne clé (migration vers le profil 1) |
| `currentProfile_v1`                     | `App.jsx` 50, 286                     | Profil actif                              |
| `heroProfileNames_v1`                   | `App.jsx` 51, 287, 975-979            | Noms des 3 profils                        |
| `heroParentStatus_v1`                   | `App.jsx` 52, 288, 970-973            | Statut parent par profil                  |
| `borderEffect_p{n}`, `borderColor_p{n}` | `App.jsx` 275-279, 293-294            | Personnalisation cosmétique               |
| `PHANTOM_COOLDOWN_KEY`                  | `PhantomEvent.jsx` 21, 55             | Date du dernier événement fantôme         |

**État global (hors React) :**

| Variable             | Fichier               | Rôle                            |
| -------------------- | --------------------- | ------------------------------- |
| `bgmManagerInstance` | `soundManager.js:157` | Singleton de la musique de fond |
| `sfxVolume`          | `soundManager.js:167` | Volume des effets sonores       |
| `mainWindow`         | `electron/main.cjs:4` | Fenêtre Electron                |

**Observations :**

- L'état est dispersé : `App.jsx` accède à `localStorage` à ~25 endroits avec des clés en dur.
- La migration de `heroSkills_v23` est copiée 4 fois (lignes 88, 173, 186, 220).
- La réinitialisation (966-981) modifie `localStorage` hors du flux React puis force `window.location.reload()`.
- Les initialiseurs des lignes 50-52 font un `JSON.parse` sans `try/catch` visible : une donnée corrompue peut faire planter le démarrage.
- Les variables globales de `soundManager.js` créent un état partagé caché, difficile à réinitialiser entre deux tests.
- Le statut parent est stocké côté client (voir D-25).

**Conclusion :** l'état vit à deux endroits (React et `localStorage` en écriture directe) avec des clés dispersées. La première cible est un module de persistance unique derrière une interface injectable.

### 3.4 Entrées / sorties (I/O) : `ripgrep`

**Outil :** recherche les API à effet de bord : événements, réseau, fichiers, audio, micro, horloge, aléatoire.

**Commandes :**

```bash
rg -n "addEventListener|onclick|onload" src/
rg -n "fetch\(|XMLHttpRequest|WebSocket|axios|http" src/
rg -n "require\(['\"]fs['\"]\)|readFile|writeFile" src/ electron/
rg -n "soundManager|new Audio" src/
rg -n "SpeechRecognition|webkitSpeechRecognition|getUserMedia|mediaDevices" src/
rg -n "Date\.now|new Date|setTimeout|setInterval|Math\.random" src/
```

**Résultats :**

| Type d'I/O                       | Où                                                                                                                                                                                      | Détail                                                                                                                                                                               | Impact sur les tests                        |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------- |
| **Stockage**                     | `App.jsx`, `PhantomEvent.jsx`                                                                                                                                                           | `localStorage` (voir 3.3)                                                                                                                                                            | Faux stockage injectable                    |
| **Audio**                        | `soundManager.js` (appelé par `App`, `SkillCard`, `PhantomEvent`)                                                                                                                       | Musique et effets ; écouteur `ended` ligne 122 ; singleton global. `SkillCard.jsx` crée aussi des `new Audio(...)` (lignes 102, 228, 338, 374, 409, 417) et contourne `soundManager` | Mock de l'audio du navigateur               |
| **Reconnaissance vocale**        | `App.jsx` 913, 1000, 1012, 1086 ; `docs/MICROPHONE_FEATURE.md`                                                                                                                          | `window.webkitSpeechRecognition` (Chromium uniquement) dans `recognitionRef`, activée pour les défis `reading`                                                                       | API absente de jsdom : à encapsuler         |
| **Événements DOM**               | `App.jsx:355`                                                                                                                                                                           | Écouteur `fullscreenchange` sur `document`                                                                                                                                           | Vérifier le nettoyage                       |
| **Navigation**                   | `App.jsx:981`                                                                                                                                                                           | `window.location.reload()` après réinitialisation                                                                                                                                    | À remplacer par une réinitialisation d'état |
| **Horloge et minuteurs**         | `PhantomEvent.jsx` 22, 55 (`Date.now()`), 39 (`setTimeout`), 36 et 107 (`clearTimeout`)                                                                                                 | Délai entre deux événements fantômes ; seul lecteur d'horloge                                                                                                                        | Horloge et minuteurs à injecter             |
| **Aléatoire**                    | `gameUtils.js` (≈23 lignes), `SkillCard.jsx` (245, 248, 320, 357, 361), `PhantomEvent.jsx` (29, 32, 49), `App.jsx:555`, `mobDisplayUtils.js:23`, `soundManager.js:111`                  | `Math.random()` : ≈35 lignes dans 6 fichiers                                                                                                                                         | Générateur à injecter ou à figer            |
| **Réseau (applicatif)**          | —                                                                                                                                                                                       | Aucun `fetch`, `XMLHttpRequest`, `WebSocket` ni `axios` dans `src/`                                                                                                                  | Rien à simuler pour l'instant               |
| **Réseau (ressources externes)** | `GlobalStyles.jsx:5` et `index.css:1` (Google Fonts, importé **deux fois**) ; `App.jsx:1320` (`placehold.co`) ; `SkillCard.jsx:440` et `ProfileCard.jsx:69` (`transparenttextures.com`) | 3 domaines tiers chargés au runtime                                                                                                                                                  | Dépendance à Internet                       |
| **Système de fichiers**          | `electron/main.cjs`                                                                                                                                                                     | Aucun `fs`, `readFile` ni `writeFile`                                                                                                                                                | Pas d'I/O disque côté Electron              |
| **Fichiers statiques**           | `public/assets/themes/`, `src/constants/assets.js` (orphelin)                                                                                                                           | Images, logos de thèmes                                                                                                                                                              | —                                           |

**Observations :**

- Aucun I/O réseau applicatif : l'application est quasi autonome, ce qui simplifie les tests.
- Les ressources externes posent un problème de fiabilité (hors ligne, réseau scolaire filtré) et de confidentialité : chaque démarrage contacte des tiers alors que le public est composé d'enfants.
- Le micro et l'audio sont les I/O les plus difficiles à tester : API navigateur appelées directement depuis des composants.
- `window.webkitSpeechRecognition` est lu 4 fois dans `App.jsx` au lieu d'être centralisé.
- Aucune manipulation directe du DOM (`dataset`, `getAttribute`, `setAttribute`).

**Conclusion :** les I/O sont peu nombreuses mais toutes en dur dans les composants. Elles définissent les cinq coutures à créer pour tester de façon fiable (3.5).

### 3.5 Coutures d'injection à créer

| I/O                   | Adaptateur cible                                                    | Remplacé en test par     | Dettes liées     |
| --------------------- | ------------------------------------------------------------------- | ------------------------ | ---------------- |
| Stockage              | Module de persistance (`get` / `set` / `remove`, lecture sécurisée) | Stockage en mémoire      | D-06, D-07, D-08 |
| Audio                 | Service audio unique, erreurs journalisées                          | Faux lecteur             | D-09, D-21       |
| Reconnaissance vocale | Service de dictée encapsulant `webkitSpeechRecognition`             | Faux service             | D-10             |
| Horloge et minuteurs  | Horloge injectée                                                    | Faux timers              | D-11             |
| Aléatoire             | Générateur injecté                                                  | Générateur à graine fixe | D-20             |

### 3.6 Flux critiques à figer par des tests de caractérisation

Un flux est critique s'il peut faire perdre des données à un élève, s'il porte la logique centrale du jeu ou s'il concentre de la dette à risque élevé. Le tableau est classé par ordre d'écriture des tests ; les emplacements sont indicatifs.

| ID   | Flux                                              | Où                                                                        | Pourquoi critique                                 | Dette liée       | Test de caractérisation                                                 |
| ---- | ------------------------------------------------- | ------------------------------------------------------------------------- | ------------------------------------------------- | ---------------- | ----------------------------------------------------------------------- |
| F-01 | Chargement et sauvegarde d'un profil              | `App.jsx` 88–294, `getStorageKey`                                         | Perte de progression d'un élève                   | D-06, D-08       | `localStorage` en mémoire : état → JSON → état restauré ; JSON corrompu |
| F-02 | Migration de l'ancienne clé `heroSkills_v23`      | `App.jsx` 88-89, 173-175, 186-188, 220-221                                | Les anciennes sauvegardes doivent rester lisibles | D-06             | Ancienne clé en entrée → données retrouvées sur le profil 1             |
| F-03 | Réussite d'un défi : progression, niveaux, succès | `handleSuccessHit` (`App.jsx` 444–804), `gameUtils`, `achievementUtils`   | Cœur du jeu ; fonction de 361 lignes              | D-01, D-17, D-20 | Aléatoire figé ; N réussites → état et succès (instantané)              |
| F-04 | Génération des défis et des mobs                  | `gameUtils.js` (`getMobForSkill`, `generateMathProblem`), `SkillCard.jsx` | Logique complexe et non déterministe              | D-20, D-23       | Générateur à graine : sorties figées                                    |
| F-05 | Changement de profil, noms, statut parent         | `App.jsx` 50-52, 970-979 ; `ProfileCard`, `ParentalVerificationModal`     | Isolation des données entre élèves                | D-06, D-25       | Basculer de profil : données séparées                                   |
| F-06 | Réinitialisation d'un profil                      | `App.jsx` 966–981, `ResetModal`                                           | Suppression de données et rechargement forcé      | D-07             | Reset : clés supprimées, état par défaut                                |
| F-07 | Événement fantôme et délai entre apparitions      | `PhantomEvent.jsx` 22–55                                                  | Seul consommateur d'horloge                       | D-11             | Faux timers et horloge injectée                                         |
| F-08 | Audio et reconnaissance vocale                    | `soundManager.js`, `SkillCard.jsx`, `App.jsx` 913–1086                    | I/O non testables en l'état                       | D-09, D-10, D-21 | Tests de fumée avec mocks, après encapsulation                          |

**Conclusion :** F-01 à F-04 sont les premiers flux à figer (perte de données et logique centrale). F-05 à F-08 suivent une fois les adaptateurs d'I/O en place (phase 2).

---

## 4. Registre des éléments de dette

### 4.1 Échelles

| Champ        | Valeurs                             | Définition                                                                                                     |
| ------------ | ----------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| **Impact**   | Élevé / Moyen / Faible              | Conséquence si la dette reste en place (maintenabilité, testabilité, perte de données, expérience utilisateur) |
| **Risque**   | Élevé / Moyen / Faible              | Probabilité d'incident ou de régression                                                                        |
| **Effort**   | S / M / L                           | S : moins de 2 h ; M : une demi-journée à une journée ; L : plus d'une journée                                 |
| **Priorité** | P0 / P1 / P2 / P3                   | P0 : à traiter avant tout refactoring ; P1 : haute (prérequis ou gain rapide) ; P2 : moyenne ; P3 : basse      |
| **Statut**   | À faire / En cours / Fait / Accepté | « Accepté » : dette conservée volontairement, avec justification                                               |
| **Issue**    | `#n`                                | Numéro de l'issue GitHub (titre `D-xx : …`)                                                                    |

### 4.2 Tableau du registre

| ID   | Emplacement                                                                                                                                                                                                                   | Smell / problème                                                                                                                                                                                                                                                                                       | Impact | Risque | Effort | Priorité | Statut                                                       | Détecté par                                                  | Issue  |
| ---- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------ | ------ | ------ | -------- | ------------------------------------------------------------ | ------------------------------------------------------------ | ------ |
| D-01 | `src/App.jsx`, composant `App` (1 210 lignes de code) ; `handleSuccessHit` (444–804) ; fermetures 94–164 et 569–788                                                                                                           | God component : état, logique de jeu, persistance, voix et rendu mélangés ; 16 imports directs ; 135 fonctions internes ; CCN 31 / 24 / 17                                                                                                                                                             | Élevé  | Élevé  | L      | P1       | En cours (règles de combat extraites dans utils/combat.js)   | `cloc`, `fta-cli`, `lizard`, `madge`                         | —      |
| D-02 | `src/components/skills/SkillCard.jsx` (648 lignes), fonction `SkillCard` (65–776) ; clone 167-175 ↔ 175-184                                                                                                                   | Une fonction de 712 lignes à **CCN 101** (FTA 85,79) ; bloc dupliqué                                                                                                                                                                                                                                   | Moyen  | Moyen  | L      | P2       | En cours (CCN 107 → 62, 3 mini-jeux extraits)                | `lizard`, `fta-cli`, `jscpd`                                 | —      |
| D-03 | `src/components/drawers/MenuDrawer_old.jsx` (216 lignes)                                                                                                                                                                      | Code mort : non importé, copie de `MenuDrawer.jsx` (103 lignes dupliquées, 3 clones)                                                                                                                                                                                                                   | Moyen  | Faible | S      | P1       | fait                                                         | `madge`, `knip`, `jscpd`                                     | —      |
| D-04 | `src/components/drawers/CosmeticsDrawer.jsx`, 152-176 ↔ 259-283                                                                                                                                                               | Bloc JSX dupliqué de 25 lignes ; FTA 63,18                                                                                                                                                                                                                                                             | Faible | Faible | S      | P3       | À faire                                                      | `jscpd`, `fta-cli`                                           | —      |
| D-05 | Projet entier                                                                                                                                                                                                                 | Aucun test ni framework de test ; couverture 0 % ; flux critiques non figés (3.6)                                                                                                                                                                                                                      | Élevé  | Élevé  | L      | P0       | Fait                                                         | `package-lock.json`, `cloc`                                  | #1     |
| D-06 | `src/App.jsx` : 50-52, 88-89, 173-175, 186-188, 220-221, 275-294                                                                                                                                                              | Persistance dispersée (≈25 accès `localStorage`), clés en dur, migration `heroSkills_v23` copiée 4 fois                                                                                                                                                                                                | Élevé  | Élevé  | M      | P1       | Fait                                                         | `rg`                                                         | —      |
| D-07 | `src/App.jsx`, réinitialisation, 966-981                                                                                                                                                                                      | `localStorage` modifié hors flux React, puis `window.location.reload()`                                                                                                                                                                                                                                | Moyen  | Moyen  | S      | P2       | À faire                                                      | `rg`                                                         | —      |
| D-08 | `src/App.jsx`, initialiseurs d'état, 50-52                                                                                                                                                                                    | `JSON.parse` sans garde : donnée corrompue = plantage au démarrage                                                                                                                                                                                                                                     | Élevé  | Moyen  | S      | P1       | Fait                                                         | `rg`                                                         | #11    |
| D-09 | `src/utils/soundManager.js` : `bgmManagerInstance` (157), `sfxVolume` (167) ; `SkillCard.jsx` 102, 228, 338, 374, 409, 417                                                                                                    | État global de module ; audio appelé directement par `App`, `SkillCard`, `PhantomEvent` ; `new Audio(...)` qui contourne le gestionnaire                                                                                                                                                               | Moyen  | Moyen  | M      | P2       | À faire                                                      | `rg`, `madge`                                                | —      |
| D-10 | `src/App.jsx`, 913, 1000, 1012, 1086                                                                                                                                                                                          | Reconnaissance vocale liée à `window.webkitSpeechRecognition` (4 accès, Chromium seul)                                                                                                                                                                                                                 | Moyen  | Moyen  | M      | P2       | À faire                                                      | `rg`                                                         | —      |
| D-11 | `src/components/PhantomEvent.jsx`, 22, 36-39, 55, 107                                                                                                                                                                         | `Date.now()`, `setTimeout` et `localStorage` en dur : non injectables                                                                                                                                                                                                                                  | Faible | Faible | S      | P2       | En cours (horloge et stockage injectés ; `setTimeout` reste) | `rg`                                                         | —      |
| D-12 | `GlobalStyles.jsx:5`, `index.css:1`, `App.jsx:1320`, `SkillCard.jsx:440`, `ProfileCard.jsx:69`                                                                                                                                | Ressources tierces (Google Fonts importé 2 fois, `placehold.co`, `transparenttextures.com`) : pas de mode hors ligne, requêtes tierces                                                                                                                                                                 | Moyen  | Moyen  | S      | P2       | À faire                                                      | `rg`                                                         | —      |
| D-13 | `src/constants/assets.js`                                                                                                                                                                                                     | Fichier orphelin, jamais importé                                                                                                                                                                                                                                                                       | Faible | Faible | S      | P1       | fait                                                         | `madge`, `knip`                                              | —      |
| D-14 | 16 exports inutilisés (détail en 2.6)                                                                                                                                                                                         | Code potentiellement mort ou fonctionnalités non branchées (`recordLoginDate`, `playMobSay`)                                                                                                                                                                                                           | Faible | Faible | S      | P3       | À faire                                                      | `knip`                                                       | —      |
| D-15 | `package.json` ; usages `src/index.css:1`, `tailwind.config.js:1`                                                                                                                                                             | `tailwindcss` utilisé mais non déclaré (dépendance transitive)                                                                                                                                                                                                                                         | Moyen  | Moyen  | S      | P1       | Fait                                                         | `knip`                                                       | #7     |
| D-16 | `src/components/ui/GlobalStyles.jsx` (1 169 lignes de code)                                                                                                                                                                   | Composant qui rend une balise `<style>` contenant tout le CSS dans une chaîne : 32 `@keyframes`, au moins 46 règles de classe, `@import` Google Fonts, couleurs en dur ; dépendance cachée de `MobWithAura.jsx` (aura définie par pseudo-élément) ; score FTA trompeur (7,14) ; gênant pour les thèmes | Moyen  | Faible | M      | P3       | À faire                                                      | `cloc`, `fta-cli`, `rg`                                      | —      |
| D-17 | `constants/gameData.jsx` (FTA 70,19), `utils/gameUtils.js` (62,68), `constants/achievements.js` (62,01)                                                                                                                       | Données et logique mélangées ; extension `.jsx` pour un fichier de données                                                                                                                                                                                                                             | Moyen  | Moyen  | M      | P2       | À faire                                                      | `fta-cli`, `madge`                                           | —      |
| D-18 | Racine du dépôt, `docs/`                                                                                                                                                                                                      | Documentation minimale : un seul fichier Markdown, pas de README, pas de runbook ; commentaires ≈ 11 %                                                                                                                                                                                                 | Moyen  | Faible | M      | P1       | Fait                                                         | `cloc`, `sloc`                                               | —      |
| D-19 | `gameData.jsx` : 183, 411 ; `gameUtils.js` : 5, 11, 16, 21, 76 ; `SkillCard.jsx:102` ; `soundManager.js` : 253-281                                                                                                            | Noms Minecraft en dur dans la logique (`Ender Dragon`, `Wither`, `Zombie`, `Allay`, `Enchanting Table`, sons `axolotl`, `mob/...`) hors du système de thèmes                                                                                                                                           | Moyen  | Moyen  | M      | P2       | Fait (#36) : noms neutres dans `SKILL_DATA`                  | `rg`                                                         | —      |
| D-20 | `gameUtils.js` (≈23 lignes), `SkillCard.jsx` (245, 248, 320, 357, 361), `PhantomEvent.jsx` (29, 32, 49), `App.jsx:555`, `mobDisplayUtils.js:23`, `soundManager.js:111`                                                        | `Math.random()` appelé directement : tests non déterministes                                                                                                                                                                                                                                           | Moyen  | Moyen  | M      | P2       | Fait (ADR 0003)                                              | `rg`                                                         | —      |
| D-21 | `soundManager.js` : 127, 136, 185, 255, 269, 283 ; `SkillCard.jsx:230`                                                                                                                                                        | Erreurs avalées par `play().catch(() => {})` (7 occurrences) ; motif `new Audio` + volume + `play` copié-collé                                                                                                                                                                                         | Moyen  | Moyen  | S      | P2       | À faire                                                      | `rg`                                                         | —      |
| D-22 | Racine du dépôt : `venv/`, `.gitignore`, `docs/dependency_graph.svg`, `docs/metrics_loc.csv`                                                                                                                                  | Hygiène du dépôt : dossier `venv/` suivi par git ; graphe `madge` sans les `.jsx` ; export `cloc` contenant `node_modules`                                                                                                                                                                             | Moyen  | Faible | S      | P1       | Fait                                                         | `cloc`, `madge`                                              | —      |
| D-23 | `MenuDrawer.jsx` (142–253, CCN 27) ; `CosmeticsDrawer.jsx` (108–224, CCN 21 ; 227–314, CCN 15) ; `gameUtils.js` : `getMobForSkill` (CCN 15), `generateMathProblem` (CCN 12) ; `MobWithAura.jsx` et `ProfileCard.jsx` (CCN 11) | Fonctions trop complexes hors `App` et `SkillCard`                                                                                                                                                                                                                                                     | Moyen  | Moyen  | M      | P2       | À faire                                                      | `lizard`                                                     | —      |
| D-24 | `.github/workflows/build-exe.yml` (52 lignes) ; projet entier                                                                                                                                                                 | Le seul workflow construit et publie l'exécutable Windows ; déclenché sur push `main` et à la main, jamais sur PR ; aucun test, lint, format, couverture ni analyse statique ; pas de quality gates ; règle ESLint `complexity` absente                                                                | Moyen  | Moyen  | M      | P0       | Fait                                                         | `cloc`, `git ls-files`, lecture du workflow                  | #2     |
| D-25 | `src/components/ui/ParentalVerificationModal.jsx:8` ; `src/App.jsx` 52, 288, 938, 970-973 ; `ProfileCard.jsx` ; `SkillCard.jsx` 739, 769                                                                                      | Réponse attendue écrite en dur (`correctAnswer = 'FLOPPY DISK'`) et statut `heroParentStatus_v1` stocké en `localStorage` : la vérification parentale est contournable côté client                                                                                                                     | Moyen  | Moyen  | S      | P2       | À faire                                                      | `rg`, lecture du code                                        | —      |
| D-26 | `src/components/modals/BugReportModal.jsx` (16 lignes)                                                                                                                                                                        | Bouton de signalement de bug quasi vide : pas d'envoi, pas de contact configurable, pas de pièces jointes, pas de test                                                                                                                                                                                 | Faible | Faible | M      | P3       | À faire                                                      | lecture du code                                              | —      |
| D-27 | `.github/workflows/build-exe.yml`, étape « Create Release »                                                                                                                                                                   | Une release (tag `v{numéro de run}`) est publiée à chaque push sur `main` sans aucun test préalable : un commit cassé est livré automatiquement                                                                                                                                                        | Moyen  | Moyen  | S      | P1       | Fait                                                         | lecture du workflow                                          | —      |
| D-28 | `src/components/ui/ParentalVerificationModal.jsx` (classe `text-lgfont-mono`)                                                                                                                                                 | Classes Tailwind collées (`text-lg` et `font-mono`) : aucune des deux ne s'applique                                                                                                                                                                                                                    | Faible | Faible | S      | P3       | Fait                                                         | lecture du code                                              | —      |
| D-29 | `src/App.jsx`, `handleSuccessHit` (444–804) ; niveau 10 (mini-boss)                                                                                                                                                           | Le mini-boss du niveau 10 est vaincu en **une seule** bonne réponse, contre 5 pour les autres mobs. Règle du jeu ou bug : à confirmer. Comportement figé dans `F-03-reussite-defi.test.jsx`                                                                                                            | Faible | Faible | S      | P3       | Accepté                                                      | test F-03                                                    | #15    |
| D-30 | `src/App.jsx`, `loadTheme` (172–183) et `loadStats` (185–198)                                                                                                                                                                 | Au premier lancement, `JSON.parse(null)` lève une exception attrapée puis journalisée (`Failed to parse theme/stats`) : erreur utilisée comme flux normal, console polluée, vrais problèmes masqués                                                                                                    | Faible | Faible | S      | P3       | Fait                                                         | sortie des tests                                             | #13    |
| D-31 | `package.json`, `devDependencies`                                                                                                                                                                                             | `@testing-library/user-event` installé avec Vitest mais utilisé par aucun test                                                                                                                                                                                                                         | Faible | Faible | S      | P3       | fait                                                         | "Conservé et utilisé dans les tests des missions #19 et #20" | `knip` | —   |

### 4.3 Pistes de traitement

| ID                           | Piste de traitement                                                                                                                                                                                                                                                                              | Dépend de                                     |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------- |
| D-05, D-24                   | Installer le framework de test, écrire les tests F-01 à F-04, étendre le workflow existant : déclenchement sur PR, jobs de tests, lint, format, analyse statique, couverture et quality gates                                                                                                    | —                                             |
| D-27                         | Conditionner la création de release au succès des tests et à la CI                                                                                                                                                                                                                               | D-24                                          |
| D-18                         | README (installation, lancement, tests), puis ADR et runbook                                                                                                                                                                                                                                     | D-05                                          |
| D-15                         | Déclarer `tailwindcss` dans `package.json`                                                                                                                                                                                                                                                       | D-05                                          |
| D-22                         | Retirer `venv/` du suivi git et l'ajouter au `.gitignore` ; régénérer le graphe et le CSV `cloc`                                                                                                                                                                                                 | —                                             |
| D-03, D-13                   | Supprimer les deux fichiers (aucun import, `knip` et `madge` concordent)                                                                                                                                                                                                                         | D-05                                          |
| D-08                         | Lecture sécurisée (`try/catch` avec valeur par défaut)                                                                                                                                                                                                                                           | D-06                                          |
| D-06, D-07                   | Module de persistance unique injectable ; supprimer la migration dupliquée et le rechargement forcé                                                                                                                                                                                              | D-05                                          |
| D-09, D-10, D-11, D-20, D-21 | Adaptateurs injectables pour audio, micro, horloge et aléatoire ; ne plus avaler d'erreur                                                                                                                                                                                                        | D-05                                          |
| D-01, D-02, D-04, D-23       | Découper `App.jsx`, `SkillCard.jsx` et les fonctions à CCN > 15 en hooks et sous-composants                                                                                                                                                                                                      | D-05, D-06                                    |
| D-16, D-17                   | Séparer données, logique et présentation ; sortir le CSS de `GlobalStyles.jsx`                                                                                                                                                                                                                   | Mission thèmes                                |
| D-12                         | Embarquer police et textures localement ; supprimer le doublon d'import                                                                                                                                                                                                                          | Mission performance                           |
| D-14                         | Supprimer l'export ou le retirer s'il est utilisé en interne                                                                                                                                                                                                                                     | D-05                                          |
| D-19                         | Remplacer les noms Minecraft par des clés de thème ou des noms génériques                                                                                                                                                                                                                        | Mission thèmes                                |
| D-25                         | Déterminer ce que protège la vérification parentale ; corriger ou accepter la limite avec justification (aucune vérification côté client n'est sûre sans serveur)                                                                                                                                | D-06                                          |
| D-28                         | Corriger les classes dans la même PR que D-25                                                                                                                                                                                                                                                    | —                                             |
| D-26                         | Traité par la mission « Bug reporting »                                                                                                                                                                                                                                                          | Mission bug reporting                         |
| D-29                         | Accepté : règle de game design explicite (`App.jsx`, `isInstantDefeat` et `challengeDiff`) : un seul défi, de difficulté +1. Règle documentée dans le README et testée dans F-03                                                                                                                 | D-05                                          |
| D-30                         | Tester l'absence de sauvegarde avant `JSON.parse` ; traité avec le module de persistance                                                                                                                                                                                                         | D-06                                          |
| D-31                         | L'utiliser dans les tests F-05 à F-08 (saisies clavier réalistes) ou le retirer de `package.json`                                                                                                                                                                                                | —                                             |
| D-32                         | Sons d'interface, de combat et de mobs introuvables : le code cherche `sounds/ui/*.wav` et `sounds/mob/*`, mais les fichiers sont dans `sounds/ui/ui/` et `sounds/mob/mob/` ; `BASE_ASSETS.audio` pointe vers 10 fichiers qui n'existent pas. Le jeu d'origine était presque muet (hors musique) | Trouvé par le test automatique du jeu (29/11) | Fait : chemins corrigés + test `sons-existent.test.js` |

---

## 5. Matrice des risques

| Impact ↓ \ Probabilité → | Faible                                         | Moyen                                                                                    | Élevé                |
| ------------------------ | ---------------------------------------------- | ---------------------------------------------------------------------------------------- | -------------------- |
| **Élevé**                |                                                | **D-08**                                                                                 | **D-01, D-05, D-06** |
| **Moyen**                | D-03, D-16, D-18, D-22                         | D-02, D-07, D-09, D-10, D-12, D-15, D-17, D-19, D-20, D-21, D-23, D-24, D-25, D-27, D-29 |                      |
| **Faible**               | D-04, D-11, D-13, D-14, D-26, D-28, D-30, D-31 |                                                                                          |                      |

| Zone                                           | Entrées                                                                            | Décision                                                                                  |
| ---------------------------------------------- | ---------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Critique (impact élevé, probabilité élevée)    | D-01, D-05, D-06                                                                   | À traiter en premier, avec D-05 (et sa CI, D-24) comme prérequis                          |
| Surveillée (impact élevé, probabilité moyenne) | D-08                                                                               | Correctif rapide et peu risqué : à faire tôt                                              |
| Moyenne (impact moyen, probabilité moyenne)    | D-02, D-07, D-09, D-10, D-12, D-15, D-17, D-19, D-20, D-21, D-23, D-24, D-25, D-27 | Après la mise en place des tests, par ordre de dépendance (D-24, D-15 et D-27 en phase 0) |
| Impact moyen, probabilité faible               | D-03, D-16, D-18, D-22                                                             | Gains rapides (D-03, D-18, D-22) ou traitement opportuniste (D-16)                        |
| Impact faible                                  | D-04, D-11, D-13, D-14, D-26, D-28                                                 | Traitement opportuniste ou avec la mission concernée ; D-13 est un gain rapide            |

**Lecture :**

- Les trois entrées critiques sont liées : sans D-05, toucher à D-01 (`App.jsx`) et D-06 (persistance) revient à modifier le cœur du jeu et les sauvegardes des élèves sans filet.
- D-06 est le risque métier le plus sensible : une régression de la persistance peut faire perdre la progression d'un profil.
- D-24 est classée P0 malgré un risque moyen : la priorité tient compte du rôle de prérequis (aucun refactoring ne se fusionne sans CI).
- La dette est concentrée sur quelques points plutôt que diffuse.

---

## 6. Plan d'attaque

### 6.1 Phases

L'ordre suit le protocole Code Wash Inc. : filet de sécurité, gains rapides, isolation des I/O, puis découpe des gros fichiers. Une phase ne démarre que lorsque la CI est verte et que les mesures de la phase précédente ont été refaites.

| Phase                | Objectif                                                                                                                  | Entrées traitées                                       | Justification                                                                                                                             | Critère de sortie                                                                                                                                           |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **0. Pré-wash**      | Framework de test, tests F-01 à F-04, CI, quality gates, release conditionnée aux tests, README initial, hygiène du dépôt | D-05, D-24, D-27, D-15, D-18 (1re version), D-22       | Aucun refactoring sans filet ; `tailwindcss` doit être déclaré pour une installation reproductible ; `venv/` pollue les mesures et la CI  | Suite de tests en une commande ; CI (build, tests, lint, format, analyse statique, couverture) bloquante sur les PR                                         |
| **1. Gains rapides** | Retirer le code mort, sécuriser la lecture des données                                                                    | D-03, D-13, D-08                                       | Faible risque, forte lisibilité : supprimer `MenuDrawer_old.jsx` retire la moitié des clones ; un `JSON.parse` sécurisé évite un plantage | `jscpd` et `knip` refaits ; 0 fichier inutilisé                                                                                                             |
| **2. Jet dirigé**    | Adaptateurs injectables : stockage, audio, micro, horloge, aléatoire                                                      | D-06, D-07, D-09, D-10, D-11, D-20, D-21               | Rend le code testable de façon fiable ; la persistance conditionne la découpe d'`App.jsx`                                                 | Plus d'accès direct à `localStorage`, `Date.now()`, `Math.random()`, `new Audio` ni `webkitSpeechRecognition` dans les composants ; flux F-05 à F-08 testés |
| **3. Hotspots**      | Découper gros fichiers et fonctions, séparer données, logique et présentation                                             | D-01, D-02, D-04, D-17, D-23                           | I/O isolées : extraction par petites étapes réversibles, avec les tests comme filet                                                       | CCN max ≤ 15 ; score FTA d'`App.jsx` et `SkillCard.jsx` en baisse ; clones internes supprimés                                                               |
| **4. Finition**      | Ressources locales, nettoyage final, documentation de remise                                                              | D-12, D-14, D-16, D-19, D-25, D-26, D-28, ADR, runbook | Points peu risqués, combinés aux missions de fonctionnalités                                                                              | Registre à jour, dette résiduelle documentée                                                                                                                |

**Bilan de la phase 0 :** terminée. D-05, D-15, D-18 (1re version), D-22, D-24 et D-27 sont faits ; D-28 a été traitée en avance. La CI de qualité (`.github/workflows/ci.yml`) tourne sur chaque PR : `npm ci`, lint, format, build, tests et couverture avec seuils (lignes 61 %, instructions 60 %, branches 56 %, fonctions 51 %) et analyse statique (knip, jscpd). La branche `main` est protégée.

**Seuils assouplis (consignés) :**

| Contrôle                          | Réglage actuel                                                       | Raison                                                                                                          | Révision prévue                      |
| --------------------------------- | -------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| ESLint `complexity`               | `warn` à 15                                                          | 8 fonctions dépassent 15 (dont `SkillCard` à 107) : une erreur bloquerait toute PR avant le premier refactoring | Passage en `error` en fin de phase 3 |
| `react-hooks/set-state-in-effect` | désactivée par commentaire dans `ProfileCard.jsx` et `SafeImage.jsx` | Comportement d'origine conservé ; correction hors périmètre de la phase 0                                       | Phase 3 (D-23)                       |
| Couverture                        | lignes 61 %, instructions 60 %, branches 56 %, fonctions 51 %        | Fixés sous la mesure du 28/11 (lignes 64 %) pour bloquer toute baisse                                           | Relevés après chaque refactoring     |
| knip `exports`                    | `warn`                                                               | 14 exports inutilisés existants                                                                                 | Phases 2 et 3 (refactorings)         |
| knip `devDependencies`            | `warn`                                                               | D-31 (`user-event`) en cours chez le binôme                                                                     | Repasser en `error` après D-31       |

**Principes communs :**

- Une PR = une intention, liée à un `D-xx`, avec statut mis à jour.
- Couverture de 100 % du code ajouté et d'au moins 80 % des lignes modifiées.
- Chaque phase se termine par une nouvelle mesure avec les outils de la section 2.
- Tout seuil abaissé ou contrôle contourné est consigné dans ce registre avec sa justification.

### 6.2 Suivi des issues

Chaque entrée du registre correspond à une issue GitHub intitulée `D-xx : …`, avec les étiquettes `dette-technique`, `priorité:P0..P3`, `phase:0..4` et `effort:S|M|L`.

### 6.3 Indicateurs de suivi

| Indicateur                                      | Baseline                                                                | Cible                  |
| ----------------------------------------------- | ----------------------------------------------------------------------- | ---------------------- |
| Couverture de tests globale (lignes)            | 0 % → **64,14 %** après D-05                                            | ≥ 70 %                 |
| Couverture du code ajouté / modifié             | n/a                                                                     | 100 % / ≥ 80 %         |
| Fichiers de plus de 500 lignes de code          | 3                                                                       | 0                      |
| CCN maximale par fonction                       | 101                                                                     | ≤ 15                   |
| Fonctions CCN > 15 / > 10                       | 8 / 14                                                                  | 0 / ≤ 5                |
| Score FTA d'`App.jsx`                           | 101,03                                                                  | < 60                   |
| Fichiers FTA « Needs improvement »              | 6                                                                       | ≤ 2                    |
| Duplication `jscpd` (clones)                    | 2,53 % (6)                                                              | < 1 % (≤ 2)            |
| Fichiers / exports inutilisés (`knip`)          | 2 / 16 (2 / 14 après D-15)                                              | 0 / 0                  |
| Dépendances non déclarées                       | 1 → **0** après D-15                                                    | 0                      |
| Accès `localStorage` hors module de persistance | ≈25                                                                     | 0                      |
| `Math.random()` hors module d'aléatoire         | ≈35 lignes                                                              | 0                      |
| `.catch(() => {})` (erreurs avalées)            | 7                                                                       | 0                      |
| Domaines tiers chargés au runtime               | 3                                                                       | 0                      |
| Pipeline CI (tests, lint, format, couverture)   | workflow de build seul, sans tests → **bloquant sur les PR** après D-24 | bloquant sur les PR ✅ |
| Règle ESLint `complexity`                       | absente → `warn` à 15 après D-24                                        | `error` à 15 (phase 3) |

### 6.4 Lien avec les missions de fonctionnalités

| Mission                    | Dettes concernées      | Conséquence sur le plan                                                                    |
| -------------------------- | ---------------------- | ------------------------------------------------------------------------------------------ |
| Performance                | D-12, D-16, D-01       | Ressources locales et démarrage ; ajouter une métrique de temps de démarrage à la baseline |
| Bug reporting              | D-26, D-12, D-08       | Premier I/O réseau applicatif : adaptateur injectable et serveur de test                   |
| Traduction                 | D-19, D-17             | Inventaire des textes en dur dans les composants (nouvelle entrée à créer)                 |
| Thèmes                     | D-16, D-17, D-19, D-12 | D-19 traité avec cette mission ; `GlobalStyles.jsx` à découper                             |
| Nouveau jeu / Nouveau jeu+ | D-01, D-02, D-17, D-14 | Couplage des mini-jeux avec succès et niveaux : découper d'abord `SkillCard`               |

---

## 7. Issues GitHub

Chaque entrée du registre donne lieu à une issue intitulée `D-xx : …`. Le numéro GitHub de chaque issue est reporté dans la colonne « Issue » du tableau 4.2.

**Étiquettes utilisées :** `dette-technique`, `priorité:P0` à `priorité:P3`, `phase:0` à `phase:4`, `effort:S`, `effort:M`, `effort:L`.

### 7.1 Issues créées

| Registre | Titre                                                                                                        | Étiquettes                                              | Dépend de  | Critères d'acceptation                                                                                                                                                                                                                       |
| -------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------- | ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D-05     | `D-05 : Aucun test — installer le framework et figer les flux critiques`                                     | `dette-technique`, `priorité:P0`, `phase:0`, `effort:L` | —          | `npm test` passe en une commande sur un clone propre ; les flux F-01 à F-04 (3.6) sont couverts par des tests de caractérisation ; le comportement actuel est figé sans rien corriger ; une couverture de référence est mesurée et consignée |
| D-15     | `D-15 : tailwindcss utilisé mais non déclaré dans package.json` (#7)                                         | `dette-technique`, `priorité:P1`, `phase:0`, `effort:S` | —          | `npx knip` ne signale plus de dépendance non déclarée ; `npm ci` puis `npm run build` passent sur un clone propre ; `npm test` passe                                                                                                         |
| D-24     | `D-24 : Pas de CI de qualité — étendre le workflow avec tests, lint, format, analyse statique et couverture` | `dette-technique`, `priorité:P0`, `phase:0`, `effort:M` | D-05, D-15 | Une PR avec un test en échec, une erreur de lint ou de format, ou une couverture sous le seuil ne peut pas être fusionnée ; le rapport de couverture est visible dans la CI ; le pipeline passe sur un clone propre                          |

### 7.2 Périmètre des issues créées

**D-05 : tests**

- Choisir et installer le framework (proposition : Vitest + Testing Library + jsdom) et acter le choix dans un ADR.
- Fournir les scripts `npm test` et `npm run test:coverage`.
- Écrire les tests de caractérisation des flux F-01 (profil), F-02 (migration `heroSkills_v23`), F-03 (réussite d'un défi) et F-04 (génération des défis), avec stockage en mémoire et aléatoire figé.
- Consigner la couverture de référence en 6.3.

**D-24 : CI de qualité**

- Étendre `.github/workflows/build-exe.yml` ou ajouter un workflow déclenché sur chaque PR : `npm ci`, build, tests, lint, vérification du format, analyse statique, couverture.
- Auditer la configuration ESLint existante et ajouter la règle `complexity`.
- Ajouter un formateur et son script de vérification.
- Fixer les seuils de couverture après la première mesure.
- Protéger la branche principale : merge impossible si la CI est rouge.

---

## Annexe : reproduire les mesures

| Outil     | Rôle                                         | Installation                          | Fichier produit               |
| --------- | -------------------------------------------- | ------------------------------------- | ----------------------------- |
| `sloc`    | Lignes de code (2.1)                         | `npx sloc`                            | sortie console                |
| `cloc`    | Lignes par langage et par fichier (2.2, 3.1) | `npx cloc`                            | `docs/metrics_loc.csv`        |
| `lizard`  | Complexité cyclomatique par fonction (2.3)   | `pip install lizard`                  | `docs/metrics_complexity.csv` |
| `fta-cli` | Score de maintenabilité (2.4)                | `npx fta-cli`                         | sortie console                |
| `jscpd`   | Duplication (2.5)                            | `npx jscpd`                           | sortie console                |
| `knip`    | Code mort et dépendances (2.6)               | `npx knip`                            | sortie console                |
| `madge`   | Graphe de dépendances et cycles (3.2)        | `npx madge` (Graphviz pour `--image`) | `docs/architecture.svg`       |
| `ripgrep` | État et I/O (3.3, 3.4)                       | voir la documentation de ripgrep      | sortie console                |
| `vitest`  | Couverture (2.7)                             | `npm i -D vitest @vitest/coverage-v8` | rapport de couverture         |

```bash
# Taille et structure
npx sloc src/
npx cloc . --by-file --csv --out=docs/metrics_loc.csv --exclude-dir=node_modules,venv
npx cloc . --exclude-dir=node_modules,venv

# Complexité et maintenabilité
lizard src/ electron/ -l javascript --csv > docs/metrics_complexity.csv
npx fta-cli src/

# Duplication, code mort, dépendances
npx jscpd src/
npx knip
npx madge --circular --extensions js,jsx .
npx madge --extensions js,jsx --image docs/architecture.svg src/

# Couverture (après installation du framework de test)
npx vitest run --coverage
```

## Mesures de fin de phase 1 (knip et jscpd)

- **jscpd src (avant / après)** :
  - Avant (baseline) : 7 clones / 99 lignes (1,16 %) / 654 tokens (1,47 %)
  - Après (fin de phase 1) : 6 clones exacts / 107 lignes dupliquées (1,54 %) sur 49 fichiers
- **npx knip (fin de phase 1)** :
  - `MenuDrawer_old.jsx` et `assets.js` supprimés (D-03, D-13)
  - `Unused devDependencies (1)` : `@testing-library/user-event` (D-31)
  - `Unused exports (14)` : `getItemsForLength`, `formatDisplayName`, `WRITING_ITEMS_BY_LENGTH`, `MOB_KEYS`, `playUISound`, `playMobSay`, `UI_SOUND_NAMES`, `generateMobWithAura`, `recordLoginDate`, `PHANTOM_HUNTER_TIERS`, `COMBINED_LEVEL_TIERS`, `SKILL_MASTERY_TIERS`, `getAllAchievements`, `getAchievementsByCategory`

````[cite: 8]

Pense aussi à vérifier que **D-03** et **D-13** sont bien écrits en **`Fait`** dans le tableau de `docs/DEBT.md`, puis enregistre avec `Ctrl + S`.

Ensuite, dans PowerShell, pousse ta modification sur ta branche :

```powershell
git status
git add docs/DEBT.md
git commit -m "docs(debt): add phase 1 knip and jscpd metrics and update D-03/D-13"
git push
````

## 8. Mesures après refactoring (29/11/2026)

Mêmes outils que la section 2, sur `src/` hors tests. Commandes : `npm run ci`, `npx eslint src`,
`npx jscpd src`, `npx knip`.

| Indicateur                                   | Baseline (avant)             | Après refactoring               | Évolution     |
| -------------------------------------------- | ---------------------------- | ------------------------------- | ------------- |
| Couverture : lignes                          | 0 % (64,1 % après D-05)      | **74,9 %**                      | +10,8 pts     |
| Couverture : branches / fonctions            | 56,8 % / 51,8 % (après D-05) | **68,2 % / 68,3 %**             | +11 / +16 pts |
| Nombre de tests                              | 0                            | **190** (23 fichiers)           | —             |
| Complexité maximale (`SkillCard`)            | 107 (ESLint) / 101 (lizard)  | **62**                          | −42 %         |
| Fonctions au-dessus de 15 (ESLint)           | 8                            | 7                               | −1            |
| `handleSuccessHit` (`App.jsx`)               | 17                           | < 15 (plus signalée)            | ✅            |
| Duplication (`jscpd`)                        | 2,53 % (6 clones)            | **1,37 %** (5 clones)           | −46 %         |
| Fichiers morts (`knip`)                      | 2                            | **0**                           | ✅            |
| Exports inutilisés (`knip`)                  | 16                           | 14                              | −2            |
| Appels directs `Math.random` / `Date.now`    | ~30 dans 10 fichiers         | **0** (hors `utils/rng.js`)     | ✅            |
| Accès directs à `localStorage`               | 20 dans 3 fichiers           | **0** (hors `utils/storage.js`) | ✅            |
| Taille de `SkillCard.jsx` (lignes physiques) | 1 123                        | 545                             | −51 %         |
| Score Lighthouse 4G (mission #17)            | 80                           | 91                              | +11           |

**Lecture :** le code a grossi au total (nouveaux modules, tests, thèmes), mais la logique est
sortie des gros composants vers des modules purs et testés : `utils/combat.js`, `utils/rng.js`,
`utils/storage.js`, `utils/answerInput.js`, `utils/skillCardStyle.js`, `utils/memoryGame.js`,
`utils/patternGame.js`, `utils/themeAssets.js`. Ces modules sont couverts entre 93 et 100 %.

Les seuils de couverture de la CI sont relevés en conséquence (lignes 72 %, instructions 72 %,
branches 66 %, fonctions 66 %).

## 9. Dette restante (remise à l'équipe suivante)

| ID         | Ce qui reste                                                                                                                        | Pourquoi ce n'est pas fait                                                                      | Piste                                                                                              |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| D-01       | `App.jsx` reste un gros composant (1 600 lignes, fonctions CCN 31, 22, 17)                                                          | Découpage risqué : beaucoup d'état partagé, temps limité                                        | Extraire chargement de profil (CCN 31) et récompenses de niveau en modules purs, comme `combat.js` |
| D-02       | `SkillCard` à CCN 62                                                                                                                | Le reste est surtout du JSX conditionnel (lecture, nettoyage, panneau de combat)                | Extraire `ReadingChallenge`, `BattlePanel`, `DifficultyPicker`                                     |
| D-04       | Bloc dupliqué dans `CosmeticsDrawer` (CCN 21) et `MenuDrawer` (CCN 27)                                                              | Hors périmètre des missions choisies                                                            | Composant `EffectCard` commun                                                                      |
| D-07       | `resetProfile` puis `window.location.reload()`                                                                                      | Comportement d'origine gardé, couvert par les tests                                             | Remettre l'état React à zéro sans recharger                                                        |
| D-09, D-21 | Audio : état global et `new Audio(...)` répété, erreurs avalées                                                                     | Le son n'a pas de test fiable sous jsdom                                                        | Un service audio unique injecté, avec journal des erreurs                                          |
| D-10       | Reconnaissance vocale liée à Chromium                                                                                               | API sans alternative standard                                                                   | Adaptateur + bouton manuel déjà présent                                                            |
| D-11       | `setTimeout` encore en dur                                                                                                          | Les tests utilisent `vi.useFakeTimers` à la place                                               | Horloge injectée aussi pour les délais                                                             |
| D-12       | Polices et textures chargées depuis Internet                                                                                        | Pas d'impact sur les missions                                                                   | Copier les fichiers dans `public/`                                                                 |
| D-14       | Exports inutilisés (14, signalés par `knip` en avertissement)                                                                       | Certains servent aux succès futurs                                                              | Supprimer ou brancher, puis repasser `knip` en erreur                                              |
| D-16       | `GlobalStyles.jsx` (1 300 lignes de CSS dans une chaîne)                                                                            | Très gros, sans risque fonctionnel                                                              | Déplacer dans `index.css` / modules CSS                                                            |
| D-17       | `gameData.jsx` mélange données et fonctions                                                                                         | Touché par beaucoup de fichiers                                                                 | Séparer `data/*.json` et `utils/`                                                                  |
| D-23       | 3 `eslint-disable` « set-state-in-effect » dans `SkillCard`, 2 ailleurs                                                             | Comportement d'origine conservé                                                                 | Dériver l'état au rendu au lieu des effets                                                         |
| D-25       | Contrôle parental à réponse fixe                                                                                                    | Question de produit, pas de code                                                                | Question tirée au sort, réglable                                                                   |
| Thèmes     | Images et sons propres à chaque thème (CC0)                                                                                         | Le code est prêt (`getThemeImage`, `THEME_AUDIO`, `writingWords`) ; seuls les fichiers manquent | Suivre `docs/AJOUTER-UN-THEME.md`                                                                  |
| D-32       | Quelques mobs n'ont pas de fichier `hurt.wav` / `death.wav` (warden, chat, vache…)                                                  | Fichiers absents du jeu d'origine ; le jeu reste silencieux pour eux, sans erreur               | Ajouter des sons libres                                                                            |
| D-33       | Images, sons et noms du thème Minecraft appartiennent à Mojang (non libres) ; noms de marque « K-Pop Demon Hunters » et « Pokemon » | Ressources du jeu d'origine ; les retirer change le jeu, hors périmètre                         | Remplacer par des ressources CC0 et renommer les thèmes avant toute publication                    |
| CI         | GitHub Actions bloqué sur l'organisation Epitech (paiement)                                                                         | Hors de notre contrôle                                                                          | CI de secours sur le miroir public `amd1-7/codewashMIROR`                                          |
