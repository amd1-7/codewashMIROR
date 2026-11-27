import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import process from 'node:process';
import { THEME_CONFIG, THEMES_LIST, SKILL_DATA } from '../constants/gameData';

const fichierExiste = (chemin) => existsSync(`${process.cwd()}/public/${chemin}`);

describe.each(['fantasy', 'scifi'])('nouveau thème %s (#18)', (id) => {
  const theme = THEME_CONFIG[id];

  it('existe dans la config et dans le menu', () => {
    expect(theme).toBeDefined();
    expect(THEMES_LIST.map((t) => t.id)).toContain(id);
  });

  it('a un nom et un boss pour chaque compétence', () => {
    for (const skill of SKILL_DATA) {
      expect(theme.skills[skill.id].name).toBeTruthy();
      expect(theme.skills[skill.id].boss).toBeTruthy();
    }
  });

  it('ses images de fond et de dos de carte existent', () => {
    expect(fichierExiste(`assets/themes/${id}.webp`)).toBe(true);
    expect(fichierExiste(theme.assets.cardBack)).toBe(true);
  });
});
