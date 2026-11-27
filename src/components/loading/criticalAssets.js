/**
 * Images affichées dès le menu principal : elles sont préchargées
 * pendant l'écran de chargement pour que le menu apparaisse complet.
 */
import { BASE_ASSETS, THEMES_LIST, HOSTILE_MOBS } from '../../constants/gameData';

export const CRITICAL_ASSETS = [
  ...Object.values(BASE_ASSETS.skillIcons),
  ...THEMES_LIST.map((theme) => theme.img),
  ...Object.values(HOSTILE_MOBS),
];
