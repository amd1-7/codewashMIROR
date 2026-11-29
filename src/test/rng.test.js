import { describe, it, expect, afterEach, vi } from 'vitest';
import {
  random,
  setRandomSource,
  randomIndex,
  pickRandom,
  seededRandom,
  now,
  setClock,
  todayISO,
} from '../utils/rng';
import { getRandomMob, getReadingWord, generateMathProblem } from '../utils/gameUtils';
import { recordLoginDate } from '../utils/achievementUtils';

afterEach(() => {
  setRandomSource();
  setClock();
});

describe('source de hasard injectable (D-20)', () => {
  it('par défaut : Math.random (et reste espionnable par les anciens tests)', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.25);
    expect(random()).toBe(0.25);
  });

  it('une source fixée remplace le hasard partout', () => {
    setRandomSource(() => 0);
    expect(randomIndex(10)).toBe(0);
    expect(pickRandom(['a', 'b', 'c'])).toBe('a');
    setRandomSource(() => 0.99);
    expect(pickRandom(['a', 'b', 'c'])).toBe('c');
  });

  it('une valeur invalide remet la source par défaut', () => {
    setRandomSource(() => 0);
    setRandomSource('pas une fonction');
    vi.spyOn(Math, 'random').mockReturnValue(0.5);
    expect(random()).toBe(0.5);
  });

  it('même graine = même partie (reproductible)', () => {
    const tirage = (seed) => {
      setRandomSource(seededRandom(seed));
      return [getRandomMob(null), getReadingWord(1), generateMathProblem(3).question];
    };
    expect(tirage(42)).toEqual(tirage(42));
    expect(tirage(42)).not.toEqual(tirage(7));
  });

  it('le générateur à graine reste entre 0 et 1', () => {
    const gen = seededRandom(1);
    for (let i = 0; i < 1000; i++) {
      const v = gen();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });
});

describe('horloge injectable (D-20)', () => {
  it('par défaut : Date.now', () => {
    const avant = Date.now();
    expect(now()).toBeGreaterThanOrEqual(avant);
  });

  it('une horloge fixée donne une date fixe', () => {
    setClock(() => Date.UTC(2026, 11, 25, 12));
    expect(now()).toBe(Date.UTC(2026, 11, 25, 12));
    expect(todayISO()).toBe('2026-12-25');
  });

  it('les jours de connexion utilisent l’horloge du jeu', () => {
    setClock(() => Date.UTC(2026, 0, 2, 12));
    expect(recordLoginDate([])).toEqual(['2026-01-02']);
    expect(recordLoginDate(['2026-01-02'])).toEqual(['2026-01-02']);
  });
});
