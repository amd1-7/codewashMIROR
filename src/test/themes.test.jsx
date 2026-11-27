/**
 * Mission Thèmes (#18) — étape 1 : chaque thème doit pointer vers de vraies images.
 *
 * On lit la configuration des thèmes (gameData.jsx) et on vérifie, fichier par
 * fichier, que chaque image existe bien dans public/. Une image manquante
 * s'affiche cassée dans le jeu.
 */
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { describe, test, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from '../App.jsx';
import { THEME_CONFIG, THEMES_LIST } from '../constants/gameData';

/** Vrai si le fichier existe dans le dossier public/. */
function existe(chemin) {
  return fs.existsSync(path.join(process.cwd(), 'public', chemin));
}

/** Extrait le chemin d'une valeur CSS du type url('assets/...'). */
function cheminDuFond(backgroundImage) {
  return backgroundImage.match(/url\(['"]?([^'")]+)['"]?\)/)[1];
}

describe.each(Object.entries(THEME_CONFIG))('thème %s', (id, theme) => {
  test('le fond d’écran existe', () => {
    expect(existe(cheminDuFond(theme.style.backgroundImage))).toBe(true);
  });

  test('le logo existe (ou le thème n’a pas de logo)', () => {
    if (theme.assets.logo) expect(existe(theme.assets.logo)).toBe(true);
  });

  test('le dos des cartes du jeu de mémoire existe', () => {
    expect(existe(theme.assets.cardBack)).toBe(true);
  });

  test('toutes les images de monstres existent', () => {
    for (const image of Object.values(theme.assets.mobs)) {
      expect(existe(image), image).toBe(true);
    }
  });
});

describe('liste des thèmes du menu', () => {
  test.each(THEMES_LIST)('la vignette du thème $id existe', ({ img }) => {
    expect(existe(img)).toBe(true);
  });

  test('chaque thème du menu a une configuration', () => {
    for (const { id } of THEMES_LIST) expect(THEME_CONFIG[id]).toBeDefined();
  });
});

describe('thème Spy', () => {
  test('utilise son propre fond, pas celui de Minecraft', () => {
    expect(THEME_CONFIG.spy.style.backgroundImage).toContain('spy');
  });
});

describe('thème sans logo', () => {
  test('le jeu n’affiche pas d’image de logo cassée', () => {
    localStorage.setItem('heroSkills_v23_p1', JSON.stringify({ theme: 'spy' }));
    render(<App />);
    expect(screen.queryByAltText('Game Logo')).toBeNull();
  });
});
