# Level Up RPG — CodeWash

Jeu éducatif React + Electron (« Level Up RPG ») reçu « vibe-codé », repris par l'équipe **Code Wash Inc.** pour le stabiliser, le tester et le rendre maintenable (projet EPITECH B-ING-300).

> État actuel : **phase 0** du plan de refonte. Le code est celui reçu, sans modification fonctionnelle. Voir [`docs/DEBT.md`](docs/DEBT.md).

---

## Sommaire

1. [Prérequis](#1-prérequis)
2. [Installation](#2-installation)
3. [Lancer le jeu](#3-lancer-le-jeu)
4. [Scripts disponibles](#4-scripts-disponibles)
5. [Structure du dépôt](#5-structure-du-dépôt)
6. [Problèmes connus au lancement](#6-problèmes-connus-au-lancement)
7. [Contribuer](#7-contribuer)
8. [Documentation](#8-documentation)
9. [Règles du jeu à connaître](#9-règles-du-jeu-à-connaître)
10. [Performance](#10-performance-mission-17)

---

## 1. Prérequis

| Outil      | Version                                                              | Vérifier        |
| ---------- | -------------------------------------------------------------------- | --------------- |
| Node.js    | **20 ou plus** (version utilisée par la CI : 20 ; testé aussi en 22) | `node -v`       |
| npm        | fourni avec Node                                                     | `npm -v`        |
| Git        | toute version récente                                                | `git --version` |
| Navigateur | **Chromium** (Chrome, Edge, Opera) pour la reconnaissance vocale     | —               |

Installation de Node :

- **macOS** : `brew install node@22` ou via [nvm](https://github.com/nvm-sh/nvm) : `nvm install 22`
- **Windows** : installeur sur [nodejs.org](https://nodejs.org/) (version LTS)
- **Linux** : `nvm install 22`

> Le jeu a été conçu pour Windows, mais il se lance aussi sous macOS et Linux en mode web et en mode Electron. Seul l'exécutable `.exe` portable est propre à Windows.

## 2. Installation

```bash
git clone <url-du-depot>
cd B-ING-300-PAR-3-1-codewash-8
npm ci
```

`npm ci` installe exactement les versions de `package-lock.json` (préférer `npm ci` à `npm install` pour un résultat reproductible).

## 3. Lancer le jeu

### Mode web (développement) — recommandé

```bash
npm run dev
```

Ouvrir l'URL affichée (par défaut <http://localhost:5173>) dans **Chrome ou Edge**. Le rechargement à chaud est actif.

### Mode desktop (Electron)

```bash
npm run electron:dev
```

Construit le jeu dans `dist/` puis ouvre une fenêtre Electron 1280×720.

### Exécutable Windows portable

```bash
npm run electron:build
```

Produit `release/LevelUpRPG-Portable.exe`, à lancer par double-clic, sans installation. À lancer depuis Windows, ou récupérer l'artefact produit par la CI GitHub Actions.

### Aperçu de la version de production

```bash
npm run build
npm run preview
```

## 4. Scripts disponibles

| Commande                 | Rôle                                                   |
| ------------------------ | ------------------------------------------------------ |
| `npm run dev`            | Serveur de développement Vite                          |
| `npm run build`          | Build de production dans `dist/`                       |
| `npm run preview`        | Sert le contenu de `dist/`                             |
| `npm run lint`           | Analyse ESLint                                         |
| `npm run electron:dev`   | Build puis lancement dans Electron                     |
| `npm run electron:build` | Build puis exécutable Windows portable dans `release/` |

| `npm test` | Lance tous les tests une fois |
| `npm run test:watch` | Relance les tests à chaque modification |
| `npm run test:coverage` | Tests + rapport de couverture (`coverage/index.html`) |

> **À venir (D-24)** : `npm run format:check`.

## 5. Structure du dépôt

```
.
├── src/
│   ├── main.jsx              # Point d'entrée React
│   ├── App.jsx               # Orchestrateur : état, logique, persistance (God component, D-01)
│   ├── components/           # Mini-jeux (skills/), tiroirs, modales, profil, UI
│   ├── constants/            # Données du jeu : mobs, objets, succès
│   └── utils/                # Logique de jeu, succès, son
├── public/assets/            # Images, sons, thèmes
├── electron/main.cjs         # Fenêtre desktop Electron
├── docs/                     # Registre de dette, métriques, graphes
├── .github/workflows/        # CI (build de l'exe Windows)
└── CodeWash.pdf              # Sujet du projet
```

- **Persistance** : `localStorage` du navigateur (profils, progression). Pour repartir de zéro : bouton de réinitialisation du jeu, ou outils de développement → _Application_ → _Local Storage_ → effacer.
- **Entrées/sorties** : audio (`utils/soundManager.js`), micro via Web Speech API (`docs/MICROPHONE_FEATURE.md`), horloge et aléatoire dispersés dans `App.jsx` et `SkillCard.jsx`.
- La carte complète du code est dans [`docs/DEBT.md` § 3](docs/DEBT.md).

## 6. Problèmes connus au lancement

| Symptôme                                                | Cause                                                      | Solution                                                                                       |
| ------------------------------------------------------- | ---------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Le micro ne fonctionne pas (mini-jeu de lecture)        | Web Speech API absente de Firefox et Safari                | Utiliser Chrome ou Edge et autoriser l'accès au micro                                          |
| Pas de son au premier écran                             | Les navigateurs bloquent l'audio avant une interaction     | Cliquer une fois dans la page                                                                  |
| `npm run electron:build` échoue sur macOS               | La cible configurée est `portable` Windows x64             | Utiliser `npm run electron:dev` sur Mac ; construire l'exe sous Windows ou via la CI           |
| Erreur liée à `tailwindcss` sur une installation propre | `tailwindcss` n'est pas déclaré dans `package.json` (D-15) | Correctif prévu en phase 0 ; en attendant, `npm ci` récupère la dépendance de façon transitive |
| Le dossier `venv/` apparaît dans le dépôt               | Environnement Python sans rapport avec le jeu              | À ignorer ; retiré du suivi git (D-22)                                                         |
| Le menu est lent à s'afficher                           | Ressources lourdes chargées au démarrage                   | Connu, traité par la mission Performance                                                       |

Vous rencontrez un autre problème ? Ouvrez une issue GitHub avec votre OS, `node -v` et le message d'erreur.

## 7. Contribuer

Règles de l'équipe (protocole Code Wash Inc.) :

- **Aucun refactoring sans test** : figer d'abord le comportement par des tests de caractérisation.
- **Une PR = une intention**, liée à un identifiant `D-xx` du [registre de dette](docs/DEBT.md), dont le statut est mis à jour dans la PR.
- **Jamais de merge si la CI est rouge.**
- Couverture : 100 % du code ajouté, au moins 80 % des lignes modifiées.
- Messages de commit au format [Conventional Commits](https://www.conventionalcommits.org/) : `feat:`, `fix:`, `refactor:`, `test:`, `docs:`, `chore:`.
- **Scout Rule** : laisser chaque fichier touché plus propre qu'avant.

Branches : `main` protégée ; travail sur `feat/…`, `fix/…`, `refactor/D-xx-…`, `docs/…`.

## 8. Documentation

| Document                                                                                                     | Contenu                                                             |
| ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------- |
| [`docs/DEBT.md`](docs/DEBT.md)                                                                               | Registre de dette technique, métriques de référence, plan d'attaque |
| [`docs/architecture.svg`](docs/architecture.svg)                                                             | Graphe des dépendances entre modules                                |
| [`docs/metrics_loc.csv`](docs/metrics_loc.csv), [`docs/metrics_complexity.csv`](docs/metrics_complexity.csv) | Mesures brutes                                                      |
| [`docs/MICROPHONE_FEATURE.md`](docs/MICROPHONE_FEATURE.md)                                                   | Fonctionnement de la reconnaissance vocale                          |
| `docs/adr/` _(à venir)_                                                                                      | Architecture Decision Records                                       |
| `docs/RUNBOOK.md` _(à venir)_                                                                                | Que faire en cas de panne                                           |
| `CHANGELOG.md` _(à venir)_                                                                                   | Différences entre la version reçue et la version livrée             |

## 9. Règles du jeu à connaître

| Règle                                                                                                                    | Où dans le code                                                  | Testée par  |
| ------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------- | ----------- |
| Un mob normal tombe en 5 bonnes réponses (12 dégâts × multiplicateur, 60 PV × multiplicateur)                            | `gameUtils.js` : `calculateDamage`, `calculateMobHealth`         | F-03, F-04  |
| Le **mini-boss** (niveaux 10, 30, 50…) tombe en **1 seule** bonne réponse, mais son défi a une **difficulté +1** (max 7) | `App.jsx` : `isInstantDefeat` et `startBattle` (`challengeDiff`) | F-03 (D-29) |
| Les compétences « ménage » et « mémoire » se gagnent aussi en 1 réponse                                                  | `App.jsx` : `isInstantDefeat`                                    | —           |
| Rencontres : mob normal, mini-boss tous les 20 niveaux à partir du 10e, boss tous les 20 niveaux                         | `gameUtils.js` : `getEncounterType`                              | F-04        |

## 10. Performance (mission #17)

### Ce qui a été fait

| Optimisation                             | Résultat                                                                                                                                 |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Musiques de fond en MP3 (au lieu de WAV) | `sounds/bgm` : 190 Mo → 19 Mo ; 1er combat : 5,9 Mo / 8,26 s → 1 Mo                                                                      |
| Images du démarrage en WebP              | Poids au démarrage : 3 Mo → 1,6 Mo ; score Lighthouse 4G : 80 → 91                                                                       |
| Écran de chargement avec pourcentage     | Affiché instantanément (dans `index.html`, avant le JavaScript), puis progression réelle du préchargement des images du menu             |
| Animations                               | Mesurées à 60 FPS avec CPU ralenti x4 : conservées telles quelles (une optimisation testée a été écartée car elle dégradait les mesures) |

Détail complet des mesures avant/après : [`docs/perf/BASELINE.md`](docs/perf/BASELINE.md).

### Mesurer soi-même

```bash
npm run build
npm run preview
```

Dans un second terminal :

```bash
npx lighthouse http://localhost:4173 --only-categories=performance --view
npm install --no-save puppeteer-core
node scripts/mesure-animations.mjs mon-test
```

Avec Brave ou un Chrome installé ailleurs, définir d'abord `CHROME_PATH` (par exemple `export CHROME_PATH="/Applications/Brave Browser.app/Contents/MacOS/Brave Browser"`).

### Ajouter un son ou une image

- Musique de fond : format `.mp3` (128 kb/s), jamais `.wav`.
- Images : format `.webp` (`cwebp` pour une image fixe, `gif2webp` pour une animation).
- Une image affichée dès le menu doit être ajoutée à `src/components/loading/criticalAssets.js` pour être préchargée.
- [Ajouter un thème](docs/AJOUTER-UN-THEME.md)

## 11. Fonctionnalités ajoutées : comment les utiliser

| Fonctionnalité                     | Où la trouver dans le jeu                                                                  | Documentation              |
| ---------------------------------- | ------------------------------------------------------------------------------------------ | -------------------------- |
| Écran de chargement                | Au démarrage : barre et pourcentage jusqu'à l'ouverture du jeu                             | section 10                 |
| Thèmes (6, dont Fantasy et Sci-Fi) | Bouton **Themes & Cosmetics** (tiroir de gauche) → **Theme Select**, liste défilable       | `docs/AJOUTER-UN-THEME.md` |
| Images et sons par thème           | Automatique au changement de thème (fond, dos des cartes, mots du jeu Writing, musique)    | ADR 0002                   |
| Noms neutres des compétences       | Sur chaque carte : Spell Book, Circuits, Workshop, Inventory…                              | D-19                       |
| Traduction (anglais, français)     | Bouton 🌐 en bas à droite (à côté du 🐞) → liste des langues ; le choix est gardé          | section 12 ter, ADR 0005   |
| Signalement de bug                 | Bouton 🐞 en bas à droite : description, captures, fichiers, sauvegardes et erreurs joints | section 12 bis, ADR 0004   |

## 12 bis. Signaler un bug (mission #19)

- **Joueur** : bouton 🐞 en bas à droite → décrire le problème, ajouter des captures d'écran ou des
  fichiers, puis **Send report**. Les sauvegardes du jeu et le journal d'erreurs sont joints
  (décochables).
- **Configurer le contact** : créer un fichier `.env` à la racine :

  ```bash
  VITE_BUG_REPORT_EMAIL=equipe@exemple.com
  VITE_BUG_REPORT_ENDPOINT=http://localhost:8787/bug-reports
  ```

  Sans `VITE_BUG_REPORT_ENDPOINT`, le rapport est téléchargé et un e-mail prérempli s'ouvre.

- **Recevoir les rapports** : `node scripts/bug-report-server.mjs` (port 8787). Chaque rapport est
  rangé dans `bug-reports/<id>.json` ; le joueur voit le numéro de réception.

## 12 ter. Traduction (mission #20)

- **Joueur** : bouton 🌐 en bas à droite → choisir la langue. Tout le jeu change, et le choix est
  gardé au prochain lancement.
- **Ajouter une langue** : copier `src/i18n/fr.js` (par ex. en `es.js`), traduire les valeurs, puis
  l'ajouter à `DICTIONARIES` dans `src/i18n/translate.js`. La langue apparaît seule dans la liste.
  `npm test` vérifie qu'aucune clé ne manque.

## 12. Architecture

Le schéma et les règles d'organisation du code sont dans [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).
Les choix importants sont expliqués dans `docs/adr/` (0001 Vitest, 0002 ressources des thèmes,
0003 hasard et horloge injectables).

## 13. Crédits et licences

| Ressources                                                                 | Auteur                                                                                                                                                                                                                               | Licence                                                                        | Où                                         |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------ | ------------------------------------------ |
| Images, musiques et sons des thèmes K-Pop, Pokémon, Spy, Fantasy et Sci-Fi | [Kenney](https://www.kenney.nl) (packs Background Elements Redux, Platformer Art Complete, Animal Pack Redux, Robot Pack, Alien UFO Pack, Space Shooter Redux, Toon Characters 1, Shooting Gallery, Music Jingles, Interface Sounds) | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) (domaine public) | `public/assets/themes/<thème>/LICENSE.txt` |
| Images, sons et noms du thème Minecraft                                    | Mojang Studios                                                                                                                                                                                                                       | **Non libres** : ressources du jeu d'origine, gardées telles quelles           | Voir `docs/DEBT.md`, dette restante        |

Les noms « K-Pop Demon Hunters » et « Pokemon » sont des marques : seules des images libres et
génériques sont utilisées pour ces thèmes (ADR 0002).
