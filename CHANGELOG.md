# Changelog

Format inspiré de [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/).
Chaque entrée renvoie à sa dette (`D-xx`, voir `docs/DEBT.md`) ou à son issue (`#n`).

## [Non publié]

- Suppression du doublon `docs/runbook.md` et mise à jour des dettes D-03, D-13, D-29 et D-31 dans `docs/DEBT.md`.
- Ajout des mesures de fin de phase 1 (`knip` et `jscpd`) dans `docs/DEBT.md`.
- Vérification et couverture par tests de la règle du mini-boss de niveau 10 (D-29).

### Ajouté

- Traduction (#20) : bouton 🌐 et liste des langues, anglais et français, aucun texte en dur ;
  ajouter une langue = un fichier (ADR 0005). Remplace la version de la PR #39 qui n'était pas branchée.

- Rapport de bug complet (#19) : description, captures, fichiers, sauvegardes et journal d'erreurs ;
  contact configurable (`.env`) ; envoi au serveur avec accusé de réception ou par e-mail + fichier ;
  serveur de réception `scripts/bug-report-server.mjs` ; ADR 0004.

- Packs d'images et de sons libres (Kenney, CC0) pour les 5 thèmes non Minecraft : fonds, dos de
  cartes, monstres, animaux, coffres, mots du jeu Writing, musiques et sons ; images non libres et
  logos de marque supprimés (#18).

- `docs/ARCHITECTURE.md` (schéma du système), mesures avant/après et dette restante dans `docs/DEBT.md`.
- Script `npm run ci` : les mêmes vérifications que la CI, en local.

- Thèmes **Fantasy** et **Sci-Fi** (#18).
- Sons et musique propres à chaque thème, avec repli sur les sons Minecraft (#18).
- Guide `docs/AJOUTER-UN-THEME.md` pour ajouter un thème sans coder, et ADR 0002 (#18).
- Écran de chargement avec pourcentage au démarrage (#17).
- Règles du jeu dans le README, dont la règle du mini-boss (D-29, #15).
- Filet de sécurité : Vitest, tests de caractérisation F-01 à F-04, test de fumée, ADR 0001 (D-05, #1).
- CI GitHub Actions sur chaque PR : lint, format, build, tests et couverture (D-24, #2).
- Prettier et règle ESLint `complexity` (D-24).
- README d'installation et de lancement (D-18) ; registre de dettes `docs/DEBT.md`.
- Spécifications des 4 missions retenues dans `docs/missions/` : **Translation**, **Themes**, **Improve performance** et **New game** (avec critères de réussite et dettes liées selon §6.4 de `docs/DEBT.md`).

### Modifié

- Refactoring de `SkillCard` (D-02) : mini-jeux Memory et Patterns, saisies Math/Writing et style
  extraits ; complexité 107 → 62.
- Règles de combat pures dans `utils/combat.js` (D-01) ; sauvegarde centralisée dans
  `utils/storage.js` (D-06) ; hasard et horloge injectables dans `utils/rng.js` (D-20, ADR 0003).
- Seuils de couverture relevés (lignes 72 %) ; analyse statique `knip` + `jscpd` dans la CI.
- Jeu Writing par thème, boîte d'image commune, noms neutres des compétences (D-19).

- Toutes les images des mobs, coffres et cartes Memory passent par `getThemeImage` (#18).
  La complexité de `SkillCard` passe de 107 à 98.
- Nouveaux fonds WebP pour K-Pop, Pokémon et Spy (#18).
- Menu des thèmes défilable, avec barre de défilement visible (#18).
- Musiques de fond en MP3 : 190 Mo → 19 Mo ; taille du build 252 Mo → 79 Mo (#17).
- Images du démarrage en WebP : score Lighthouse 4G 80 → 91, FCP 3,3 s → 2,1 s (#17).
- CI et README passés à Node 22.12 (prérequis de Vitest).
- Workflow `.github/workflows/build-exe.yml` : ajout du job `test` avec `needs: test` et déclenchement sur `pull_request` pour bloquer la publication en cas d'échec (D-27).

### Corrigé

- Sons d'interface, de combat et de mobs muets depuis l'origine : mauvais chemins de fichiers (D-32),
  trouvé par le test automatique du jeu.

- Le thème Spy affichait le fond Minecraft, un logo cassé et un dos de carte manquant (#18).
- Plantage au démarrage avec une sauvegarde corrompue : lecture sécurisée du localStorage (D-08, #11).
- Exception au premier lancement quand aucune sauvegarde n'existe (D-30, #13).
- `tailwindcss` absent de `package.json` (D-15, #7).
- Classes Tailwind collées `text-lgfont-mono` remplacées par `text-lg font-mono` dans `src/components/ui/ParentalVerificationModal.jsx` (D-28).
- Nettoyage de la dette D-22 (`venv` / hygiène du dépôt).

### Écarté

- Optimisation des animations avec `will-change` : mesurée, elle dégradait les FPS (60,2 → 59,2)
  et le temps de peinture ; annulée et documentée dans `docs/perf/BASELINE.md` (#17).

## [0.0.0] — import initial

- Import du code d'origine, sans modification.
