import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import process from 'node:process';
import { getThemeImage } from '../utils/themeAssets';
import { getWordForDifficulty } from '../utils/gameUtils';
import { THEME_AUDIO } from '../utils/soundManager';
import {
  THEME_CONFIG,
  HOSTILE_MOBS,
  BOSS_MOBS,
  MINIBOSS_MOBS,
  FRIENDLY_MOBS,
  CHEST_BLOCKS,
} from '../constants/gameData';

const existe = (chemin) => existsSync(`${process.cwd()}/public/${chemin}`);
const THEMES = ['kpop', 'pokemon', 'spy', 'fantasy', 'scifi'];
const NOMS = {
  mobs: Object.keys({ ...HOSTILE_MOBS, ...BOSS_MOBS, ...MINIBOSS_MOBS }),
  friendly: Object.keys(FRIENDLY_MOBS),
  chests: Object.keys(CHEST_BLOCKS),
};

describe.each(THEMES)('pack d’images libres du thème %s (#18)', (id) => {
  const theme = THEME_CONFIG[id];

  it('aucune image Minecraft : chaque monstre, animal et coffre a une image du thème', () => {
    for (const [categorie, noms] of Object.entries(NOMS)) {
      for (const nom of noms) {
        expect(getThemeImage(theme, categorie, nom)).toMatch(`assets/themes/${id}/`);
      }
    }
  });

  it('le même nom donne toujours la même image (stable)', () => {
    expect(getThemeImage(theme, 'mobs', 'Zombie')).toBe(getThemeImage(theme, 'mobs', 'Zombie'));
  });

  it('toutes les images et tous les sons déclarés existent', () => {
    const chemins = [
      ...Object.values(theme.assets.pools).flat(),
      ...theme.assets.writingWords.map((w) => w.imagePath),
      theme.assets.cardBack,
      ...THEME_AUDIO[id].bgm,
      ...Object.values(THEME_AUDIO[id].ui),
    ];
    for (const chemin of chemins) expect(existe(chemin), chemin).toBe(true);
  });

  it('pas de logo de marque, et la licence CC0 est fournie', () => {
    expect(theme.assets.logo).toBeNull();
    expect(existe(`assets/themes/${id}/LICENSE.txt`)).toBe(true);
  });

  it('le jeu Writing utilise les mots du thème à chaque difficulté', () => {
    for (let d = 1; d <= 7; d++) {
      expect(getWordForDifficulty(d, theme.assets.writingWords).image).toMatch(
        `assets/themes/${id}/items/`,
      );
    }
  });
});

describe('Minecraft reste inchangé (caractérisation)', () => {
  it('garde ses images d’origine', () => {
    expect(getThemeImage(THEME_CONFIG.minecraft, 'mobs', 'Creeper')).toBe(HOSTILE_MOBS.Creeper);
    expect(getThemeImage(THEME_CONFIG.minecraft, 'friendly', 'Cat')).toBe(FRIENDLY_MOBS.Cat);
  });
});

describe('Memory : jamais deux paires avec la même image (#18)', () => {
  it.each(THEMES)('%s : 10 paires distinctes à la difficulté maximale', async (id) => {
    const { buildMemoryDeck } = await import('../utils/memoryGame');
    const deck = buildMemoryDeck(10, THEME_CONFIG[id]);
    const images = new Set(deck.map((c) => c.img));
    expect(images.size).toBe(10);
    expect(deck).toHaveLength(20);
  });
});
