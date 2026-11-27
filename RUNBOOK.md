# Runbook — Level Up RPG

Procédures pour faire tourner, vérifier, livrer et dépanner le jeu.
Prérequis : **Node ≥ 22.12**, npm, Git. Sur Mac : `brew install webp ffmpeg` pour les images et les sons.

## 1. Lancer le jeu

| Besoin                           | Commande                                 |
| -------------------------------- | ---------------------------------------- |
| Installer                        | `npm ci`                                 |
| Développement (navigateur)       | `npm run dev` puis ouvrir l'URL affichée |
| Build web                        | `npm run build` (résultat dans `dist/`)  |
| Application de bureau (Electron) | voir le README, section Lancement        |

## 2. Vérifier avant une PR

```bash
npm run lint
npm run format:check
npm test
npm run test:coverage
npm run build
```

Ce sont exactement les étapes de la CI (`.github/workflows/ci.yml`). Si une étape échoue en local,
elle échouera aussi sur GitHub. Pour lancer la CI en local : `act pull_request` (Docker requis,
sur Mac Apple Silicon sans l'option `--container-architecture`).

## 3. Règles de contribution

- Une branche par issue : `type/D-xx-description` (ex. `fix/D-08-localstorage`).
- Commits au format Conventional Commits, avec `Refs #n` ou `Closes #n`.
- `main` est protégée : on passe toujours par une PR avec la CI au vert.
- Une correction de bug commence par un **test rouge**, puis le correctif le rend vert.
- Toute dette trouvée ou corrigée est mise à jour dans `docs/DEBT.md`.

## 4. Pannes courantes

| Symptôme                            | Cause probable                                      | Solution                                                                     |
| ----------------------------------- | --------------------------------------------------- | ---------------------------------------------------------------------------- |
| `EBADENGINE` à `npm ci`             | Node trop ancien                                    | Installer Node 22.12 ou plus                                                 |
| `format:check` rouge en CI          | fichier non formaté                                 | `npm run format` puis commit                                                 |
| Lint rouge après Prettier           | `eslint-disable` déplacé par le formatage           | remettre le commentaire juste au-dessus de la ligne visée                    |
| Le jeu démarre sans progression     | sauvegarde corrompue (ignorée volontairement, D-08) | message `Sauvegarde corrompue ignorée` dans la console ; rien à faire        |
| Une image de thème ne s'affiche pas | chemin faux dans `THEME_CONFIG`                     | `npm test` (le test des thèmes indique le fichier manquant)                  |
| Pas de son                          | le navigateur bloque l'audio avant un clic          | cliquer une fois dans la page                                                |
| Lighthouse « No Chrome »            | Chrome absent                                       | `CHROME_PATH="/Applications/Brave Browser.app/Contents/MacOS/Brave Browser"` |

## 5. Réinitialiser la sauvegarde d'un joueur

Dans le jeu : menu Paramètres → Reset. Ou dans la console du navigateur : `localStorage.clear()`
puis recharger la page. **Toute la progression est perdue.**

## 6. Ajouter du contenu

- Nouveau thème : `docs/AJOUTER-UN-THEME.md`.
- Nouvelles images ou sons : convertir en WebP ou MP3 (voir `docs/perf/BASELINE.md`), garder la licence.

## 7. Documents de référence

`README.md`, `docs/DEBT.md`, `docs/adr/`, `docs/perf/BASELINE.md`, `CHANGELOG.md`.
