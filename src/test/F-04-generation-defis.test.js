/**
 * F-04 — Génération des défis et des mobs (D-05)
 *
 * Tests de CARACTÉRISATION : ils figent le comportement ACTUEL
 * de src/utils/gameUtils.js, sans juger s'il est juste.
 * Si un refactoring change un résultat, le test devient rouge.
 *
 * Deux familles :
 *   1. Fonctions sans hasard  -> appel direct, valeurs notées.
 *   2. Fonctions avec hasard   -> Math.random est remplacé par un
 *      « dé truqué » qui renvoie toujours la même valeur.
 *
 * Les valeurs entre toMatchInlineSnapshot(...) ont été générées
 * automatiquement par Vitest à partir du code actuel.
 */

import { describe, test, expect, vi } from 'vitest';
import {
  getEncounterType,
  getDifficultyMultiplier,
  calculateDamage,
  calculateMobHealth,
  getExpectedDifficulty,
  calculateXPReward,
  calculateXPToLevel,
  getRandomMob,
  getRandomBoss,
  getMobForSkill,
  getReadingWord,
  generateMathProblem,
  getWordForDifficulty,
} from '../utils/gameUtils';

/* ------------------------------------------------------------------ */
/* Outil : le dé truqué                                                */
/* ------------------------------------------------------------------ */

/**
 * Force Math.random à toujours renvoyer `valeur`.
 *   0    -> premier choix possible
 *   0.5  -> choix du milieu
 *   0.99 -> dernier choix possible
 * setup.js annule ce truquage après chaque test.
 */
function truquerLeDe(valeur) {
  vi.spyOn(Math, 'random').mockReturnValue(valeur);
}

/* ================================================================== */
/* FAMILLE 1 : fonctions sans hasard                                   */
/* ================================================================== */

describe('getEncounterType — type de rencontre selon le niveau', () => {
  test('niveaux 1 à 9 : mob hostile', () => {
    expect(getEncounterType(1)).toBe('hostile');
    expect(getEncounterType(9)).toBe('hostile');
  });

  test('niveau 10 : mini-boss', () => {
    expect(getEncounterType(10)).toBe('miniboss');
  });

  test('niveau 20 : boss', () => {
    expect(getEncounterType(20)).toBe('boss');
  });

  test('le cycle recommence tous les 20 niveaux', () => {
    expect(getEncounterType(21)).toBe('hostile');
    expect(getEncounterType(30)).toBe('miniboss');
    expect(getEncounterType(40)).toBe('boss');
  });
});

describe('getDifficultyMultiplier — multiplicateur 3^(difficulté-1)', () => {
  test('difficultés 1 à 4', () => {
    expect(getDifficultyMultiplier(1)).toBe(1);
    expect(getDifficultyMultiplier(2)).toBe(3);
    expect(getDifficultyMultiplier(3)).toBe(9);
    expect(getDifficultyMultiplier(4)).toBe(27);
  });
});

describe('calculateDamage et calculateMobHealth — combat en 5 coups', () => {
  test('dégâts : 12 × multiplicateur, le niveau du joueur ne compte pas', () => {
    expect(calculateDamage(1, 1)).toBe(12);
    expect(calculateDamage(50, 1)).toBe(12);
    expect(calculateDamage(1, 2)).toBe(36);
  });

  test('vie du mob : 60 × multiplicateur', () => {
    expect(calculateMobHealth(1)).toBe(60);
    expect(calculateMobHealth(3)).toBe(540);
  });

  test('un mob meurt toujours en 5 coups', () => {
    for (let difficulte = 1; difficulte <= 7; difficulte++) {
      expect(calculateMobHealth(difficulte) / calculateDamage(1, difficulte)).toBe(5);
    }
  });
});

describe('getExpectedDifficulty — difficulté attendue selon le niveau', () => {
  test('une difficulté de plus tous les 20 niveaux', () => {
    expect(getExpectedDifficulty(1)).toBe(1);
    expect(getExpectedDifficulty(20)).toBe(1);
    expect(getExpectedDifficulty(21)).toBe(2);
  });

  test('plafonnée à 7', () => {
    expect(getExpectedDifficulty(500)).toBe(7);
  });
});

describe('calculateXPReward — XP gagnée en battant un mob', () => {
  test('sans niveau du joueur : 100 × multiplicateur', () => {
    expect(calculateXPReward(1)).toBe(100);
    expect(calculateXPReward(2)).toBe(300);
  });

  test('niveau 1, difficulté 1 : 100 XP', () => {
    expect(calculateXPReward(1, 1)).toBe(100);
  });

  test('valeurs figées pour quelques niveaux', () => {
    expect(calculateXPReward(1, 10)).toMatchInlineSnapshot(`136`);
    expect(calculateXPReward(2, 21)).toMatchInlineSnapshot(`596`);
  });

  test('pénalité si on joue sous la difficulté attendue', () => {
    // Niveau 21 : difficulté attendue = 2. Jouer en difficulté 1 rapporte moins.
    expect(calculateXPReward(1, 21)).toBeLessThan(calculateXPReward(2, 21));
    expect(calculateXPReward(1, 21)).toMatchInlineSnapshot(`59`);
  });
});

describe('calculateXPToLevel — XP nécessaire pour monter de niveau', () => {
  test('sans niveau du joueur : 100 × multiplicateur', () => {
    expect(calculateXPToLevel(1)).toBe(100);
    expect(calculateXPToLevel(3)).toBe(900);
  });

  test('à la bonne difficulté : 1 mob battu = 1 niveau', () => {
    for (const niveau of [1, 10, 21, 45]) {
      const difficulte = getExpectedDifficulty(niveau);
      expect(calculateXPReward(difficulte, niveau)).toBe(calculateXPToLevel(difficulte, niveau));
    }
  });
});

/* ================================================================== */
/* FAMILLE 2 : fonctions avec hasard (dé truqué)                       */
/* ================================================================== */

describe('generateMathProblem — calcul à résoudre', () => {
  test('difficultés 1 à 7, dé truqué à 0, 0.5 et 0.99', () => {
    const resultats = {};
    for (let difficulte = 1; difficulte <= 7; difficulte++) {
      for (const valeur of [0, 0.5, 0.99]) {
        truquerLeDe(valeur);
        resultats[`difficulte ${difficulte} / de ${valeur}`] = generateMathProblem(difficulte);
      }
    }
    expect(resultats).toMatchSnapshot();
  });

  test('pour + - × ÷, la réponse correspond bien au calcul', () => {
    for (let difficulte = 1; difficulte <= 5; difficulte++) {
      for (const valeur of [0, 0.3, 0.5, 0.7, 0.99]) {
        truquerLeDe(valeur);
        const { question, answer } = generateMathProblem(difficulte);
        // "7 × 5 = ?" -> on refait le calcul nous-mêmes
        const [a, operation, b] = question.replace(' = ?', '').split(' ');
        const calcul = {
          '+': Number(a) + Number(b),
          '-': Number(a) - Number(b),
          '×': Number(a) * Number(b),
          '÷': Number(a) / Number(b),
        };
        expect(answer).toBe(String(calcul[operation]));
      }
    }
  });

  test('difficulté inconnue : utilise la difficulté 1', () => {
    truquerLeDe(0);
    expect(generateMathProblem(99)).toEqual(generateMathProblem(1));
  });
});

describe('getReadingWord — mot à lire', () => {
  test('difficultés 1 à 7, dé truqué à 0 et 0.99', () => {
    const resultats = {};
    for (let difficulte = 1; difficulte <= 7; difficulte++) {
      for (const valeur of [0, 0.99]) {
        truquerLeDe(valeur);
        resultats[`difficulte ${difficulte} / de ${valeur}`] = getReadingWord(difficulte);
      }
    }
    expect(resultats).toMatchSnapshot();
  });
});

describe('getWordForDifficulty — mot à écrire', () => {
  test('difficultés 1 à 7, dé truqué à 0 et 0.99', () => {
    const resultats = {};
    for (let difficulte = 1; difficulte <= 7; difficulte++) {
      for (const valeur of [0, 0.99]) {
        truquerLeDe(valeur);
        resultats[`difficulte ${difficulte} / de ${valeur}`] = getWordForDifficulty(difficulte);
      }
    }
    expect(resultats).toMatchSnapshot();
  });

  test('le mot est toujours en majuscules', () => {
    truquerLeDe(0.5);
    const { word } = getWordForDifficulty(3);
    expect(word).toBe(word.toUpperCase());
  });
});

describe("getRandomMob et getRandomBoss — tirage d'un monstre", () => {
  test('dé à 0 : premier monstre de la liste', () => {
    truquerLeDe(0);
    expect(getRandomMob(null)).toMatchInlineSnapshot(`"Blaze"`);
    expect(getRandomBoss()).toMatchInlineSnapshot(`"Ender Dragon"`);
  });

  test("getRandomMob n'a jamais le monstre exclu", () => {
    truquerLeDe(0);
    const premier = getRandomMob(null);
    expect(getRandomMob(premier)).not.toBe(premier);
  });
});

describe('getMobForSkill — monstre choisi pour une compétence', () => {
  test('ménage (cleaning) : coffre spécial aux niveaux 5 et 20', () => {
    expect(getMobForSkill({ id: 'cleaning' }, { level: 5 })).toBe('Shulker Box');
    expect(getMobForSkill({ id: 'cleaning' }, { level: 20 })).toBe('Ender Chest');
    expect(getMobForSkill({ id: 'cleaning' }, { level: 1 })).toMatchInlineSnapshot(`"Chest"`);
  });

  test('mémoire : garde le mob déjà enregistré', () => {
    expect(getMobForSkill({ id: 'memory' }, { level: 1, memoryMob: 'Allay' })).toBe('Allay');
  });

  test('niveau 20 : garde le boss déjà enregistré', () => {
    expect(getMobForSkill({ id: 'math' }, { level: 20, currentBoss: 'Wither' })).toBe('Wither');
  });

  test('niveau 10 : garde le mini-boss déjà enregistré', () => {
    expect(getMobForSkill({ id: 'math' }, { level: 10, currentMiniboss: 'Ravager' })).toBe(
      'Ravager',
    );
  });

  test('compétence de combat : garde son mob enregistré', () => {
    expect(getMobForSkill({ id: 'math' }, { level: 3, mathMob: 'Creeper' })).toBe('Creeper');
  });

  test('compétence de combat sans mob : en tire un au hasard', () => {
    truquerLeDe(0);
    expect(getMobForSkill({ id: 'reading' }, { level: 3 })).toBe(getRandomMob(null));
  });

  test("autre compétence : garde currentMob s'il est valide", () => {
    truquerLeDe(0);
    const mobValide = getRandomMob(null);
    expect(getMobForSkill({ id: 'autre' }, { level: 3, currentMob: mobValide })).toBe(mobValide);
  });

  test('autre compétence : currentMob invalide -> tirage au hasard', () => {
    truquerLeDe(0);
    expect(getMobForSkill({ id: 'autre' }, { level: 3, currentMob: 'MobInexistant' })).toBe(
      getRandomMob(null),
    );
  });
});
