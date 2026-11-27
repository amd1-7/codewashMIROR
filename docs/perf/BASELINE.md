# Baseline performance (mission #17)

Mesures prises le 27/11/2026, avant toute optimisation, sur `npm run build` + `npm run preview`.
Outils : Lighthouse 13.6 (Brave headless), DevTools Network.

## Démarrage

| Métrique                     | Local (médiane de 3)                      | 4G simulée (`--throttling-method=devtools`) |
| ---------------------------- | ----------------------------------------- | ------------------------------------------- |
| Score Lighthouse performance | 93 (66 / 93 / 99)                         | 80                                          |
| First Contentful Paint       | 1,6 s                                     | 3,3 s                                       |
| Largest Contentful Paint     | 1,6 s                                     | 3,3 s                                       |
| Speed Index                  | 1,6 s                                     | 4,4 s                                       |
| Total Blocking Time          | 40 ms (7 150 ms au 1er lancement à froid) | 20 ms                                       |
| Poids transféré au démarrage | 3 Mo                                      | 3 Mo                                        |

Les 3 mesures locales varient fortement (score 66 à 99) : la 1re est un lancement à froid. La médiane sert de référence.

Plus gros fichiers téléchargés au démarrage : `reading_icon.gif` (896 Ko), `ghast.gif` (462 Ko), `minecraft.png` (386 Ko), `cleaning_icon.gif` (215 Ko), `pillager.png` (200 Ko), `spider.png` (191 Ko), `chest.gif` (164 Ko). Ces 7 images font ~2,5 Mo sur 3. Le JavaScript ne pèse que 100 Ko (gzip).

## Premier combat (clic sur « Enchant! »)

| Fichier                 | Poids  | Temps (sans limitation réseau) |
| ----------------------- | ------ | ------------------------------ |
| `sounds/bgm/piano1.wav` | 5,9 Mo | 8,26 s                         |

La musique de fond est chargée au premier clic : c'est la principale source de lenteur ressentie.

## Poids du build

| Élément                        | Poids                                                                |
| ------------------------------ | -------------------------------------------------------------------- |
| `dist/` total                  | 252 Mo                                                               |
| JavaScript                     | 356 Ko (103 Ko gzip)                                                 |
| CSS                            | 64 Ko (11 Ko gzip)                                                   |
| `public/assets/sounds`         | 201 Mo (musiques en `.wav` non compressé, jusqu'à 48 Mo par fichier) |
| `public/assets/mobs` / `items` | 18 Mo / 18 Mo                                                        |
| Fichiers de plus de 500 Ko     | 28                                                                   |

## Rapports bruts

`baseline-1/2/3.report.html` (local) et `baseline-4g.report.html` (4G simulée), dans ce dossier.

## Après optimisation 1 : musiques de fond en MP3 (128 kb/s)

| Mesure                     | Avant                   | Après                 | Gain   |
| -------------------------- | ----------------------- | --------------------- | ------ |
| `public/assets/sounds/bgm` | 190 Mo                  | 19 Mo                 | −90 %  |
| `dist/` total              | 252 Mo                  | 79 Mo                 | −69 %  |
| `piano1` au premier combat | 5,9 Mo, 8,26 s (`.wav`) | 1,0 Mo, XX s (`.mp3`) | ~−90 % |

Les effets sonores courts restent en `.wav` : ils sont légers et démarrent sans délai de décodage.

## Après optimisation 2 : images du démarrage en WebP

7 images converties (`gif2webp` pour les animations, `cwebp` pour les images fixes ; `pillager` et `spider` en lossless pour garder le pixel art net).

| Image                   | Avant        | Après                                                                         |
| ----------------------- | ------------ | ----------------------------------------------------------------------------- |
| `themes/minecraft`      | 385 Ko (PNG) | 11 Ko                                                                         |
| `mobs/hostile/ghast`    | 462 Ko (GIF) | 90 Ko                                                                         |
| `items/chests/chest`    | 164 Ko (GIF) | 48 Ko                                                                         |
| `skills/cleaning_icon`  | 214 Ko (GIF) | 111 Ko                                                                        |
| `mobs/hostile/pillager` | 200 Ko (PNG) | 127 Ko                                                                        |
| `mobs/hostile/spider`   | 191 Ko (PNG) | 135 Ko                                                                        |
| `skills/reading_icon`   | 896 Ko (GIF) | 743 Ko (réglage `-mixed`, le réglage `-lossy` donnait 1,4 Mo et a été écarté) |

| Métrique                              | Baseline          | Après WebP           |
| ------------------------------------- | ----------------- | -------------------- |
| Score Lighthouse local (médiane de 3) | 93 (66 / 93 / 99) | 100 (99 / 100 / 100) |
| Score Lighthouse 4G simulée           | 80                | 91                   |
| FCP / LCP local                       | 1,6 s             | 1,5 s                |
| FCP / LCP 4G simulée                  | 3,3 s             | 2,1 s (−36 %)        |
| Speed Index 4G simulée                | 4,4 s             | 2,8 s (−36 %)        |
| Poids transféré au démarrage          | 3 Mo              | 1,6 Mo (−47 %)       |

Les mesures sont aussi plus stables (écart de score de 1 point contre 33 avant).

## Animations : mesure et décision

Script reproductible : `node scripts/mesure-animations.mjs <nom>` (Brave sans fenêtre, bordure « fire » équipée, CPU ralenti x4, 5 s, médiane de 3 essais ; nécessite `npm install --no-save puppeteer-core` et `npm run preview`).

| Médiane                 | Sans correction | Avec `will-change` sur bordures et auras |
| ----------------------- | --------------- | ---------------------------------------- |
| FPS                     | 60,2            | 59,2                                     |
| Images lentes (> 33 ms) | 0               | 4                                        |
| Temps Paint (5 s)       | 401 ms          | 609 ms                                   |
| Temps Styles (5 s)      | 312 ms          | 498 ms                                   |

**Décision : correction écartée.** Créer un calque par élément animé coûte plus cher que les repaints économisés.

**Conclusion :** le menu tourne déjà à 60 FPS (maximum) avec un CPU ralenti x4. Les animations ne sont pas la cause de la lenteur ressentie : elle venait du chargement (3 Mo d'images au démarrage, musique de 5,9 Mo / 8,26 s au premier combat), corrigé par les optimisations 1 et 2 et par l'écran de chargement. Les animations sont conservées telles quelles, comme le demande le sujet.

Mesures brutes : `animations-avant.json`, `animations-apres.json`.
