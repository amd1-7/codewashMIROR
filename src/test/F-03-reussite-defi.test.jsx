/**
 * F-03 — Réussite d'un défi : dégâts, XP, niveaux, statistiques (D-05)
 *
 * Tests de CARACTÉRISATION : ils figent le comportement ACTUEL de
 * `handleSuccessHit` (App.jsx, ~360 lignes) en jouant comme un joueur.
 *
 * Scénario utilisé : la carte « Reading », au centre au démarrage.
 *   1. clic sur « Enchant! »               -> le combat commence
 *   2. clic sur « Skip / Manual Success »  -> 1 bonne réponse
 *
 * Pour que le résultat soit toujours le même :
 *   - Math.random est truqué (monstres choisis au hasard) ;
 *   - les minuteurs sont simulés (animations, délais) ;
 *   - la date est figée (statistiques de connexion).
 */

import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import App from '../App.jsx';
import { getReadingWord } from '../utils/gameUtils';

/* ------------------------------------------------------------------ */
/* Outils                                                              */
/* ------------------------------------------------------------------ */

/** Lance le jeu et démarre un combat sur la carte Reading. */
function demarrerCombat() {
  render(<App />);
  fireEvent.click(screen.getByText('Enchant!'));
  laisserPasserLeTemps(1000);
}

/** Donne une bonne réponse, puis laisse les animations se terminer. */
function bonneReponse() {
  fireEvent.click(screen.getByText(/Skip \/ Manual Success/));
  laisserPasserLeTemps(3000);
}

/** Donne `n` bonnes réponses d'affilée. */
function bonnesReponses(n) {
  for (let i = 0; i < n; i++) bonneReponse();
}

/** Avance les minuteurs simulés de `ms` millisecondes. */
function laisserPasserLeTemps(ms) {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

/** Lit ce que le jeu a sauvegardé pour le profil 1. */
function lireSauvegarde() {
  return JSON.parse(localStorage.getItem('heroSkills_v23_p1'));
}

/** Raccourci : l'état de la compétence Reading. */
function etatReading() {
  return lireSauvegarde().skills.reading;
}

/* ------------------------------------------------------------------ */
/* Préparation : hasard, temps et date figés                           */
/* ------------------------------------------------------------------ */

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-01-15T10:00:00'));
  vi.spyOn(Math, 'random').mockReturnValue(0.5);
  // Le jeu écrit beaucoup dans la console : on la rend silencieuse.
  vi.spyOn(console, 'log').mockImplementation(() => {});
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});

afterEach(() => {
  vi.useRealTimers();
});

/* ================================================================== */
/* 1. Une bonne réponse                                                */
/* ================================================================== */

describe('une bonne réponse', () => {
  test('le mob perd 12 PV (60 -> 48)', () => {
    demarrerCombat();
    bonneReponse();
    expect(etatReading().mobHealth).toBe(48);
    expect(etatReading().mobMaxHealth).toBe(60);
  });

  test('le joueur gagne 20 XP et reste niveau 1', () => {
    demarrerCombat();
    bonneReponse();
    expect(etatReading().xp).toBe(20);
    expect(etatReading().level).toBe(1);
  });
});

/* ================================================================== */
/* 2. Battre un mob                                                    */
/* ================================================================== */

describe('5 bonnes réponses = mob battu', () => {
  test('le joueur passe niveau 2, XP remise à 0', () => {
    demarrerCombat();
    bonnesReponses(5);
    expect(etatReading().level).toBe(2);
    expect(etatReading().xp).toBe(0);
  });

  test('un nouveau mob arrive avec toute sa vie', () => {
    demarrerCombat();
    bonnesReponses(5);
    expect(etatReading().mobHealth).toBe(60);
  });

  test('les statistiques comptent le mob battu', () => {
    demarrerCombat();
    bonnesReponses(5);
    const { stats } = lireSauvegarde();
    expect(stats.totalMobsDefeated).toBe(1);
    expect(stats.uniqueMobsDefeated).toHaveLength(1);
    expect(stats.battlesThisSession).toBe(1);
  });

  test('les autres compétences ne bougent pas', () => {
    demarrerCombat();
    bonnesReponses(5);
    const { skills } = lireSauvegarde();
    expect(skills.math.level).toBe(1);
    expect(skills.writing.level).toBe(1);
  });
});

/* ================================================================== */
/* 3. Progression jusqu'au mini-boss (niveau 10)                       */
/* ================================================================== */

describe('progression sur plusieurs niveaux', () => {
  test('45 bonnes réponses : niveau 10, 9 mobs battus', () => {
    demarrerCombat();
    bonnesReponses(45);
    expect(etatReading().level).toBe(10);
    expect(lireSauvegarde().stats.totalMobsDefeated).toBe(9);
  }, 30000);

  test('Règle (D-29) : le mini-boss du niveau 10 tombe en 1 seule réponse', () => {
    // Règle de game design voulue, pas un bug : voir App.jsx,
    // « Cleaning/memory/miniboss are defeated in single hit » (isInstantDefeat).
    demarrerCombat();
    bonnesReponses(46);
    expect(etatReading().level).toBe(11);
    expect(lireSauvegarde().stats.totalMinibossesDefeated).toBe(1);
  }, 30000);

  test('Règle (D-29) : en contrepartie, le défi du mini-boss a une difficulté +1', () => {
    // App.jsx (startBattle) : challengeDiff = Math.min(7, currentDiff + 1) pour un mini-boss.
    // Avec le dé truqué à 0.5 : difficulté 1 -> « FOX », difficulté 2 -> « PLAY ».
    const motDifficulte1 = getReadingWord(1);
    const motDifficulte2 = getReadingWord(2);

    // Niveau 9 (mob normal) : défi de difficulté 1
    localStorage.setItem(
      'heroSkills_v23_p1',
      JSON.stringify({ skills: { reading: { level: 9, xp: 0, difficulty: 1 } } }),
    );
    const { unmount } = render(<App />);
    fireEvent.click(screen.getByText('Enchant!'));
    laisserPasserLeTemps(1000);
    expect(screen.queryByText(motDifficulte1)).not.toBeNull();
    expect(screen.queryByText(motDifficulte2)).toBeNull();
    unmount();

    // Niveau 10 (mini-boss) : défi de difficulté 2
    localStorage.clear();
    localStorage.setItem(
      'heroSkills_v23_p1',
      JSON.stringify({ skills: { reading: { level: 10, xp: 0, difficulty: 1 } } }),
    );
    render(<App />);
    fireEvent.click(screen.getByText('Enchant!'));
    laisserPasserLeTemps(1000);
    expect(screen.queryByText(motDifficulte2)).not.toBeNull();
    expect(screen.queryByText(motDifficulte1)).toBeNull();
  });

  test('trace complète de 60 bonnes réponses (figée)', () => {
    demarrerCombat();
    const trace = [];
    for (let i = 1; i <= 60; i++) {
      bonneReponse();
      const { level, xp, mobHealth } = etatReading();
      trace.push(`réponse ${i} : niveau ${level}, xp ${xp}, PV mob ${mobHealth}`);
    }
    expect(trace).toMatchSnapshot();
  }, 30000); // test long (60 réponses) : délai maximal porté à 30 s
});
