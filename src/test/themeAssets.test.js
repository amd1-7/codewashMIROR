import { describe, it, expect } from 'vitest';
import { getThemeImage } from '../utils/themeAssets';
import { THEME_CONFIG, HOSTILE_MOBS, CHEST_BLOCKS, FRIENDLY_MOBS } from '../constants/gameData';

const themeAvecPack = {
  assets: { mobs: { Zombie: 'assets/themes/fantasy/mobs/orc.webp' }, chests: {} },
};

describe('getThemeImage (D-xx thèmes, #18)', () => {
  it("prend l'image du pack du thème quand elle existe", () => {
    expect(getThemeImage(themeAvecPack, 'mobs', 'Zombie')).toBe(
      'assets/themes/fantasy/mobs/orc.webp',
    );
  });

  it("retombe sur l'image par défaut quand le thème ne l'a pas", () => {
    expect(getThemeImage(themeAvecPack, 'mobs', 'Creeper')).toBe(HOSTILE_MOBS.Creeper);
  });

  it('trouve aussi les boss et mini-boss par défaut', () => {
    expect(getThemeImage(THEME_CONFIG.kpop, 'mobs', 'Herobrine')).toBe(
      'assets/mobs/boss/Herobrine.png',
    );
    expect(getThemeImage(THEME_CONFIG.kpop, 'mobs', 'Ravager')).toBe(
      'assets/mobs/miniboss/ravager.png',
    );
  });

  it('gère coffres et mobs amicaux', () => {
    expect(getThemeImage(THEME_CONFIG.spy, 'chests', 'Barrel')).toBe(CHEST_BLOCKS.Barrel);
    expect(getThemeImage(THEME_CONFIG.spy, 'friendly', 'Cat')).toBe(FRIENDLY_MOBS.Cat);
  });

  it('renvoie null pour un nom inconnu ou une catégorie inconnue', () => {
    expect(getThemeImage(themeAvecPack, 'mobs', 'Inconnu')).toBeNull();
    expect(getThemeImage(themeAvecPack, 'rien', 'Zombie')).toBeNull();
  });

  it('ne plante pas sans thème', () => {
    expect(getThemeImage(undefined, 'mobs', 'Zombie')).toBe(HOSTILE_MOBS.Zombie);
  });

  it('Minecraft garde exactement ses images actuelles (caractérisation)', () => {
    for (const nom of Object.keys(HOSTILE_MOBS)) {
      expect(getThemeImage(THEME_CONFIG.minecraft, 'mobs', nom)).toBe(HOSTILE_MOBS[nom]);
    }
  });
});
