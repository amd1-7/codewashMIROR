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
