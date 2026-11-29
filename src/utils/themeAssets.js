import {
  HOSTILE_MOBS,
  BOSS_MOBS,
  MINIBOSS_MOBS,
  CHEST_BLOCKS,
  FRIENDLY_MOBS,
  BASE_ASSETS,
} from '../constants/gameData';

const IMAGES_PAR_DEFAUT = {
  mobs: { ...HOSTILE_MOBS, ...BOSS_MOBS, ...MINIBOSS_MOBS },
  chests: CHEST_BLOCKS,
  friendly: FRIENDLY_MOBS,
  items: BASE_ASSETS.items,
  skillIcons: BASE_ASSETS.skillIcons,
  badges: BASE_ASSETS.badges,
};

// Numéro stable calculé à partir du nom : le même monstre a toujours la même image.
const hashName = (nom) => [...String(nom)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

// 1. image déclarée pour ce nom dans le thème ;
// 2. sinon, une image de la réserve du thème (pools), choisie de façon stable par le nom ;
// 3. sinon, l'image par défaut (Minecraft).
export function getThemeImage(themeData, categorie, nom) {
  const imageDuTheme = themeData?.assets?.[categorie]?.[nom];
  if (imageDuTheme) return imageDuTheme;
  const parDefaut = IMAGES_PAR_DEFAUT[categorie]?.[nom] ?? null;
  const reserve = themeData?.assets?.pools?.[categorie];
  if (parDefaut && reserve?.length) return reserve[hashName(nom) % reserve.length];
  return parDefaut;
}
