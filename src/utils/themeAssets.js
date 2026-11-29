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

// 1. image déclarée pour ce nom dans le thème ;
// 2. sinon, une image de la réserve du thème (pools) : le n-ième nom reçoit la n-ième image,
//    ce qui répartit toute la réserve et donne toujours la même image au même nom ;
// 3. sinon, l'image par défaut (Minecraft).
export function getThemeImage(themeData, categorie, nom) {
  const imageDuTheme = themeData?.assets?.[categorie]?.[nom];
  if (imageDuTheme) return imageDuTheme;
  const parDefaut = IMAGES_PAR_DEFAUT[categorie]?.[nom] ?? null;
  const reserve = themeData?.assets?.pools?.[categorie];
  if (parDefaut && reserve?.length) {
    const rang = Object.keys(IMAGES_PAR_DEFAUT[categorie]).indexOf(nom);
    return reserve[rang % reserve.length];
  }
  return parDefaut;
}
