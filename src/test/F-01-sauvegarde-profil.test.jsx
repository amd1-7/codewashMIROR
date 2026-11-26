/**
 * F-01 — Chargement et sauvegarde d'un profil (D-05)
 *
 * Tests de CARACTÉRISATION : ils figent le comportement ACTUEL de la
 * persistance dans src/App.jsx, sans rien corriger.
 *
 * Principe : on prépare le localStorage (ou on le laisse vide),
 * on lance le jeu, puis on regarde ce que le jeu a écrit dans le localStorage.
 *
 * Clés utilisées par le jeu (App.jsx) :
 *   heroSkills_v23_p{N}  -> progression du profil N (skills, thème, stats)
 *   currentProfile_v1    -> profil actif
 *   heroProfileNames_v1  -> noms des 3 profils
 *   heroParentStatus_v1  -> statut « parent vérifié » des 3 profils
 *   borderEffect_p{N}, borderColor_p{N} -> cosmétiques du profil N
 */

import { describe, test, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import App from '../App.jsx';

/* ------------------------------------------------------------------ */
/* Outils                                                              */
/* ------------------------------------------------------------------ */

/** Les 6 compétences du jeu (SKILL_DATA dans gameData.jsx). */
const COMPETENCES = ['reading', 'math', 'writing', 'cleaning', 'memory', 'patterns'];

/** Écrit une valeur JSON dans le localStorage avant de lancer le jeu. */
function preparerSauvegarde(cle, valeur) {
  localStorage.setItem(cle, JSON.stringify(valeur));
}

/** Lit et décode une valeur JSON écrite par le jeu. */
function lireSauvegarde(cle) {
  return JSON.parse(localStorage.getItem(cle));
}

/** Lance le jeu (monte le composant App). */
function lancerLeJeu() {
  return render(<App />);
}

/* ================================================================== */
/* 1. Premier lancement : localStorage vide                            */
/* ================================================================== */

describe('premier lancement (aucune sauvegarde)', () => {
  test('le jeu crée la sauvegarde du profil 1', () => {
    lancerLeJeu();
    const sauvegarde = lireSauvegarde('heroSkills_v23_p1');
    expect(sauvegarde).not.toBeNull();
    expect(Object.keys(sauvegarde)).toEqual(['skills', 'theme', 'stats']);
  });

  test('chaque compétence démarre niveau 1, 0 XP, difficulté 1', () => {
    lancerLeJeu();
    const { skills } = lireSauvegarde('heroSkills_v23_p1');
    expect(Object.keys(skills)).toEqual(COMPETENCES);
    for (const id of COMPETENCES) {
      expect(skills[id].level).toBe(1);
      expect(skills[id].xp).toBe(0);
      expect(skills[id].difficulty).toBe(1);
      expect(skills[id].earnedBadges).toEqual([]);
      expect(skills[id].mobHealth).toBe(60);
    }
  });

  test('profil actif, noms et statut parent par défaut', () => {
    lancerLeJeu();
    expect(localStorage.getItem('currentProfile_v1')).toBe('1');
    expect(lireSauvegarde('heroProfileNames_v1')).toEqual({
      1: 'Player 1',
      2: 'Player 2',
      3: 'Player 3',
    });
    expect(lireSauvegarde('heroParentStatus_v1')).toEqual({ 1: false, 2: false, 3: false });
  });

  test('cosmétiques par défaut', () => {
    lancerLeJeu();
    expect(localStorage.getItem('borderEffect_p1')).toBe('solid');
    expect(localStorage.getItem('borderColor_p1')).toBe('#FFD700');
  });

  test('thème et statistiques par défaut (figés)', () => {
    // Les stats contiennent la date du jour (loginDates) :
    // on fige l'horloge pour que le test donne le même résultat chaque jour.
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-01-15T10:00:00'));
    lancerLeJeu();
    const { theme, stats } = lireSauvegarde('heroSkills_v23_p1');
    vi.useRealTimers();
    expect(theme).toMatchInlineSnapshot(`"minecraft"`);
    expect(stats).toMatchSnapshot();
  });
});

/* ================================================================== */
/* 2. Rechargement d'une sauvegarde existante                          */
/* ================================================================== */

describe("rechargement d'une sauvegarde", () => {
  test('la progression sauvegardée est conservée', () => {
    preparerSauvegarde('heroSkills_v23_p1', {
      skills: { math: { level: 7, xp: 42, difficulty: 2 } },
    });
    lancerLeJeu();
    const { skills } = lireSauvegarde('heroSkills_v23_p1');
    expect(skills.math.level).toBe(7);
    expect(skills.math.xp).toBe(42);
    expect(skills.math.difficulty).toBe(2);
  });

  test("les champs manquants d'une vieille sauvegarde sont complétés", () => {
    // Ancienne sauvegarde : pas de difficulté, pas de badges, pas de vie du mob
    preparerSauvegarde('heroSkills_v23_p1', { skills: { reading: { level: 3, xp: 10 } } });
    lancerLeJeu();
    const { reading } = lireSauvegarde('heroSkills_v23_p1').skills;
    expect(reading.level).toBe(3);
    expect(reading.difficulty).toBe(1);
    expect(reading.earnedBadges).toEqual([]);
    expect(reading.mobHealth).toBe(60);
    expect(reading.lostLevel).toBe(false);
  });

  test('format sans enveloppe « skills » : accepté aussi', () => {
    // Le jeu lit `parsed.skills || parsed`
    preparerSauvegarde('heroSkills_v23_p1', { writing: { level: 5, xp: 0 } });
    lancerLeJeu();
    expect(lireSauvegarde('heroSkills_v23_p1').skills.writing.level).toBe(5);
  });

  test('les noms de profils et les cosmétiques sont conservés', () => {
    preparerSauvegarde('heroProfileNames_v1', { 1: 'Alice', 2: 'Bob', 3: 'Chloé' });
    localStorage.setItem('borderEffect_p1', 'rainbow');
    localStorage.setItem('borderColor_p1', '#00FF00');
    lancerLeJeu();
    expect(lireSauvegarde('heroProfileNames_v1')).toEqual({ 1: 'Alice', 2: 'Bob', 3: 'Chloé' });
    expect(localStorage.getItem('borderEffect_p1')).toBe('rainbow');
    expect(localStorage.getItem('borderColor_p1')).toBe('#00FF00');
  });
});

/* ================================================================== */
/* 3. Profil actif différent du profil 1                               */
/* ================================================================== */

describe('profil actif = 2', () => {
  test('le jeu charge et sauvegarde le profil 2, pas le profil 1', () => {
    localStorage.setItem('currentProfile_v1', '2');
    preparerSauvegarde('heroSkills_v23_p2', { skills: { math: { level: 9, xp: 0 } } });
    lancerLeJeu();
    expect(lireSauvegarde('heroSkills_v23_p2').skills.math.level).toBe(9);
    expect(localStorage.getItem('heroSkills_v23_p1')).toBeNull();
  });
});

/* ================================================================== */
/* 4. Sauvegardes abîmées (JSON invalide)                              */
/* ================================================================== */

describe('sauvegarde corrompue', () => {
  test("progression corrompue : le jeu repart d'une progression neuve", () => {
    // Le JSON.parse de loadSkills est protégé par un try/catch
    vi.spyOn(console, 'error').mockImplementation(() => {});
    localStorage.setItem('heroSkills_v23_p1', "{ ceci n'est pas du JSON");
    lancerLeJeu();
    const { skills } = lireSauvegarde('heroSkills_v23_p1');
    expect(skills.math.level).toBe(1);
  });

  test('D-08 corrigé : noms de profils corrompus -> le jeu démarre avec les noms par défaut', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    localStorage.setItem('heroProfileNames_v1', 'pas du JSON');
    expect(() => lancerLeJeu()).not.toThrow();
    expect(lireSauvegarde('heroProfileNames_v1')).toEqual({
      1: 'Player 1',
      2: 'Player 2',
      3: 'Player 3',
    });
  });

  test('D-08 corrigé : statut parent corrompu -> le jeu démarre avec le statut par défaut', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    localStorage.setItem('heroParentStatus_v1', '{ cassé');
    expect(() => lancerLeJeu()).not.toThrow();
    expect(lireSauvegarde('heroParentStatus_v1')).toEqual({ 1: false, 2: false, 3: false });
  });

  test('D-08 corrigé : profil actif invalide -> le jeu utilise le profil 1', () => {
    localStorage.setItem('currentProfile_v1', 'abc');
    lancerLeJeu();
    expect(localStorage.getItem('currentProfile_v1')).toBe('1');
    expect(localStorage.getItem('heroSkills_v23_pNaN')).toBeNull();
  });
});
