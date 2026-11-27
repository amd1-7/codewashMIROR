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

export function getThemeImage(themeData, categorie, nom) {
  const imageDuTheme = themeData?.assets?.[categorie]?.[nom];
  if (imageDuTheme) return imageDuTheme;
  return IMAGES_PAR_DEFAUT[categorie]?.[nom] ?? null;
}
