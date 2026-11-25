/**
 * F-02 — Migration de l'ancienne clé de sauvegarde (D-05)
 *
 * Tests de CARACTÉRISATION : ils figent le comportement ACTUEL de src/App.jsx.
 *
 * Contexte : une ancienne version du jeu sauvegardait tout sous la clé
 * `heroSkills_v23` (un seul joueur). La version actuelle sauvegarde un profil
 * par clé : `heroSkills_v23_p1`, `heroSkills_v23_p2`, `heroSkills_v23_p3`.
 *
 * Règle actuelle (copiée 4 fois dans App.jsx, voir D-06) :
 *   si le profil 1 n'a pas de sauvegarde, le jeu lit l'ancienne clé.
 * Les données sont ensuite réécrites sous la nouvelle clé du profil 1.
 */

import { describe, test, expect, vi, beforeEach } from 'vitest';
import { render } from '@testing-library/react';
import App from '../App.jsx';

/* ------------------------------------------------------------------ */
/* Outils                                                              */
/* ------------------------------------------------------------------ */

const ANCIENNE_CLE = 'heroSkills_v23';

/** Une ancienne sauvegarde typique. */
const ANCIENNE_SAUVEGARDE = {
  skills: { math: { level: 12, xp: 30 }, reading: { level: 4, xp: 5 } },
  theme: 'pokemon',
  stats: { totalMobsDefeated: 25 },
};

function preparerSauvegarde(cle, valeur) {
  localStorage.setItem(cle, JSON.stringify(valeur));
}

function lireSauvegarde(cle) {
  return JSON.parse(localStorage.getItem(cle));
}

function lancerLeJeu() {
  return render(<App />);
}

// Le jeu affiche un avertissement quand il ne trouve pas de sauvegarde :
// on le rend silencieux pour garder une sortie de test lisible.
beforeEach(() => {
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});

/* ================================================================== */
/* 1. Seule l'ancienne clé existe                                      */
/* ================================================================== */

describe('ancienne sauvegarde seule', () => {
  test('la progression est récupérée sur le profil 1', () => {
    preparerSauvegarde(ANCIENNE_CLE, ANCIENNE_SAUVEGARDE);
    lancerLeJeu();
    const { skills } = lireSauvegarde('heroSkills_v23_p1');
    expect(skills.math.level).toBe(12);
    expect(skills.math.xp).toBe(30);
    expect(skills.reading.level).toBe(4);
  });

  test('le thème est récupéré', () => {
    preparerSauvegarde(ANCIENNE_CLE, ANCIENNE_SAUVEGARDE);
    lancerLeJeu();
    expect(lireSauvegarde('heroSkills_v23_p1').theme).toBe('pokemon');
  });

  test('les statistiques sont récupérées et complétées', () => {
    preparerSauvegarde(ANCIENNE_CLE, ANCIENNE_SAUVEGARDE);
    lancerLeJeu();
    const { stats } = lireSauvegarde('heroSkills_v23_p1');
    expect(stats.totalMobsDefeated).toBe(25);
    // Les champs absents de l'ancienne sauvegarde prennent leur valeur par défaut
    expect(stats.totalBossesDefeated).toBe(0);
  });

  test('très vieux format, sans enveloppe « skills »', () => {
    preparerSauvegarde(ANCIENNE_CLE, { math: { level: 8, xp: 0 } });
    lancerLeJeu();
    expect(lireSauvegarde('heroSkills_v23_p1').skills.math.level).toBe(8);
  });

  test("l'ancienne clé n'est pas supprimée après la migration", () => {
    preparerSauvegarde(ANCIENNE_CLE, ANCIENNE_SAUVEGARDE);
    lancerLeJeu();
    expect(lireSauvegarde(ANCIENNE_CLE)).toEqual(ANCIENNE_SAUVEGARDE);
  });
});

/* ================================================================== */
/* 2. L'ancienne et la nouvelle clé existent                           */
/* ================================================================== */

describe('ancienne et nouvelle sauvegarde', () => {
  test('la nouvelle clé du profil 1 est prioritaire', () => {
    preparerSauvegarde(ANCIENNE_CLE, ANCIENNE_SAUVEGARDE);
    preparerSauvegarde('heroSkills_v23_p1', {
      skills: { math: { level: 2, xp: 0 } },
      theme: 'spy',
    });
    lancerLeJeu();
    const sauvegarde = lireSauvegarde('heroSkills_v23_p1');
    expect(sauvegarde.skills.math.level).toBe(2);
    expect(sauvegarde.theme).toBe('spy');
  });
});

/* ================================================================== */
/* 3. La migration ne concerne que le profil 1                         */
/* ================================================================== */

describe('profil actif autre que le profil 1', () => {
  test("profil 2 : l'ancienne clé est ignorée", () => {
    localStorage.setItem('currentProfile_v1', '2');
    preparerSauvegarde(ANCIENNE_CLE, ANCIENNE_SAUVEGARDE);
    lancerLeJeu();
    const sauvegarde = lireSauvegarde('heroSkills_v23_p2');
    expect(sauvegarde.skills.math.level).toBe(1);
    expect(sauvegarde.theme).toBe('minecraft');
  });
});
