import { describe, it, expect } from 'vitest';
import { computeHit, xpForHit, recordDefeat, applyDeathPenalty } from '../utils/combat';

const etat = (extra) => ({
  level: 1,
  difficulty: 1,
  mobHealth: 60,
  mobMaxHealth: 60,
  currentMob: 'Zombie',
  currentMiniboss: 'Ravager',
  currentBoss: 'Wither',
  ...extra,
});

describe('computeHit (D-01, règles de combat)', () => {
  it('coup normal : 12 dégâts en difficulté 1, le mob survit', () => {
    expect(computeHit('math', etat())).toEqual({
      damage: 12,
      actualDamage: 12,
      isInstantDefeat: false,
      willDefeatMob: false,
    });
  });

  it('dernier coup : le mob tombe', () => {
    expect(computeHit('math', etat({ mobHealth: 12 })).willDefeatMob).toBe(true);
  });

  it('Cleaning et Memory : battus en un coup', () => {
    expect(computeHit('cleaning', etat()).actualDamage).toBe(60);
    expect(computeHit('memory', etat()).isInstantDefeat).toBe(true);
  });

  it('mini-boss au niveau 10 : un seul coup (règle D-29), sauf pour Cleaning', () => {
    expect(computeHit('reading', etat({ level: 10 })).isInstantDefeat).toBe(true);
    expect(computeHit('cleaning', etat({ level: 10 })).isInstantDefeat).toBe(true);
  });
});

describe('xpForHit (D-01)', () => {
  const coup = { damage: 12, actualDamage: 12, isInstantDefeat: false };

  it('XP répartie entre les 5 coups nécessaires', () => {
    expect(xpForHit(etat(), coup, 100)).toBe(20);
  });

  it('le coup fatal donne le reste (aucune XP perdue à l’arrondi)', () => {
    expect(xpForHit(etat({ mobHealth: 12 }), coup, 103)).toBe(23);
  });

  it('un coup unique donne toute l’XP', () => {
    const unique = { damage: 12, actualDamage: 60, isInstantDefeat: true };
    expect(xpForHit(etat(), unique, 100)).toBe(100);
  });
});

describe('recordDefeat (D-01)', () => {
  it('mob normal', () => {
    expect(recordDefeat({}, etat())).toEqual({
      battlesThisSession: 1,
      totalMobsDefeated: 1,
      uniqueMobsDefeated: ['Zombie'],
    });
  });

  it('mini-boss (niveau 10) et boss (niveau 20)', () => {
    expect(recordDefeat({}, etat({ level: 10 })).uniqueMinibossesDefeated).toEqual(['Ravager']);
    const boss = recordDefeat({ totalBossesDefeated: 2 }, etat({ level: 20 }));
    expect(boss.totalBossesDefeated).toBe(3);
    expect(boss.uniqueBossesDefeated).toEqual(['Wither']);
  });

  it('ne modifie pas les statistiques d’origine', () => {
    const avant = { totalMobsDefeated: 4 };
    recordDefeat(avant, etat());
    expect(avant).toEqual({ totalMobsDefeated: 4 });
  });
});

describe('applyDeathPenalty (D-01)', () => {
  it('perd un niveau et propose une difficulté plus facile', () => {
    expect(applyDeathPenalty(etat({ level: 5, difficulty: 3 }))).toMatchObject({
      level: 4,
      lostLevel: true,
      recoveryDifficulty: 2,
    });
  });

  it('jamais sous le niveau 1 ni la difficulté 1', () => {
    expect(applyDeathPenalty(etat({ level: 1, difficulty: undefined }))).toMatchObject({
      level: 1,
      lostLevel: false,
      recoveryDifficulty: 1,
    });
  });
});
