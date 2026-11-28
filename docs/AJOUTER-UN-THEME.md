# Ajouter un thème — guide pas à pas

Ce guide s'adresse à une personne **sans connaissance en programmation**.
Durée : environ 30 minutes. Aucun code à écrire : on remplit seulement une fiche.

## 1. Préparer les images

| Image                                   | Rôle                         | Format conseillé         |
| --------------------------------------- | ---------------------------- | ------------------------ |
| Fond d'écran                            | Image derrière tout le jeu   | 1920 px de large         |
| Dos de carte                            | Dos des cartes du jeu Memory | 687 × 1024 px (portrait) |
| Logo (facultatif)                       | En haut de l'écran           | PNG transparent          |
| Monstres, coffres, animaux (facultatif) | Remplacent ceux de Minecraft | PNG ou WebP carré        |

Règle importante : utilisez **uniquement des images libres de droits** (par exemple
[kenney.nl](https://kenney.nl/assets), licence CC0). Gardez le fichier de licence.

## 2. Convertir et ranger les images (Mac)

Ouvrez le Terminal dans le dossier du projet et remplacez `montheme` par le nom de votre thème
(en minuscules, sans espace) :

```bash
sips -Z 1920 ~/Downloads/fond.jpg --out /tmp/fond.jpg
cwebp -q 75 /tmp/fond.jpg -o public/assets/themes/montheme.webp
sips -c 1024 687 ~/Downloads/fond.jpg --out /tmp/carte.jpg
cwebp -q 75 /tmp/carte.jpg -o public/assets/themes/montheme_memorycard.webp
```

Les images de monstres vont dans `public/assets/themes/montheme/mobs/`, avec le fichier
`LICENSE.txt` du pack dans `public/assets/themes/montheme/`.

## 3. Remplir la fiche du thème

Ouvrez `src/constants/gameData.jsx`, cherchez `THEME_CONFIG`, copiez le bloc `fantasy: { ... },`
et collez-le juste en dessous. Changez ensuite :

- `fantasy` → `montheme` (le nom court) ;
- `name` → le nom affiché dans le menu ;
- les chemins des images ;
- dans `skills`, le **nom de chaque compétence** et son **boss** (6 lignes).

Pour remplacer un monstre de Minecraft, ajoutez-le dans `mobs` :

```js
mobs: { Zombie: 'assets/themes/montheme/mobs/orc.webp' },
```

Tout ce que vous ne remplacez pas garde automatiquement l'image Minecraft : le jeu ne casse jamais.

Enfin, cherchez `THEMES_LIST` et ajoutez une ligne :

```js
{ id: 'montheme', name: 'Mon Thème', img: 'assets/themes/montheme.webp' },
```

## 4. (Facultatif) Musique et sons

Dans `src/utils/soundManager.js`, cherchez `THEME_AUDIO` et ajoutez :

```js
montheme: { bgm: ['assets/themes/montheme/musique.mp3'], ui: { click: 'assets/themes/montheme/clic.wav' } },
```

## 5. Vérifier

```bash
npm test
npm run dev
```

Ouvrez le menu **Themes & Cosmetics**, choisissez votre thème et vérifiez le fond, le dos des cartes
Memory et les noms des compétences. Si `npm test` affiche du rouge, une image est sûrement mal nommée.
