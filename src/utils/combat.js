// Pure combat rules extracted from App.jsx (D-01).
// No React, no sound, no storage: given a state, they return the next values.
import { SKILL_DATA } from '../constants/gameData';
import { calculateDamage, getEncounterType } from './gameUtils';
import { addUniqueToArray } from './achievementUtils';

// Damage of one correct answer, and whether it is a one-shot (cleaning, memory, miniboss: rule D-29).
export const computeHit = (skillId, state) => {
  const skillConfig = SKILL_DATA.find((s) => s.id === skillId);
  const difficulty = state.difficulty || 1;
  const damage = calculateDamage(state.level, difficulty);
  const isMiniboss = getEncounterType(state.level) === 'miniboss' && skillConfig.id !== 'cleaning';
  const isInstantDefeat =
    skillConfig.id === 'cleaning' || skillConfig.id === 'memory' || isMiniboss;
  const actualDamage = isInstantDefeat ? state.mobHealth : damage;
  return {
    damage,
    actualDamage,
    isInstantDefeat,
    willDefeatMob: state.mobHealth - actualDamage <= 0,
  };
};

// XP given by this hit. The mob's total XP is split between the hits needed to kill it;
// the killing hit gives what is left (so rounding never loses XP).
export const xpForHit = (state, { damage, actualDamage, isInstantDefeat }, totalXPReward) => {
  const effectiveDamage = isInstantDefeat ? state.mobMaxHealth : damage;
  const hitsToKill = Math.ceil(state.mobMaxHealth / effectiveDamage);
  const xpPerHit = Math.floor(totalXPReward / hitsToKill);
  if (state.mobHealth - actualDamage > 0) return xpPerHit;
  const hitsDealt = Math.ceil((state.mobMaxHealth - state.mobHealth) / effectiveDamage);
  return totalXPReward - hitsDealt * xpPerHit;
};

// Statistics after defeating the current enemy of a skill.
export const recordDefeat = (prevStats, state) => {
  const stats = { ...prevStats };
  stats.battlesThisSession = (stats.battlesThisSession || 0) + 1;
  const encounterType = getEncounterType(state.level);
  if (encounterType === 'boss') {
    stats.totalBossesDefeated = (stats.totalBossesDefeated || 0) + 1;
    stats.uniqueBossesDefeated = addUniqueToArray(
      stats.uniqueBossesDefeated || [],
      state.currentBoss,
    );
  } else if (encounterType === 'miniboss') {
    stats.totalMinibossesDefeated = (stats.totalMinibossesDefeated || 0) + 1;
    stats.uniqueMinibossesDefeated = addUniqueToArray(
      stats.uniqueMinibossesDefeated || [],
      state.currentMiniboss,
    );
  } else {
    stats.totalMobsDefeated = (stats.totalMobsDefeated || 0) + 1;
    stats.uniqueMobsDefeated = addUniqueToArray(stats.uniqueMobsDefeated || [], state.currentMob);
  }
  return stats;
};

// Skill state after the player dies: one level lost (never below 1) and an easier difficulty suggested.
export const applyDeathPenalty = (state) => ({
  ...state,
  level: Math.max(1, state.level - 1),
  lostLevel: state.level > 1,
  recoveryDifficulty: Math.max(1, (state.difficulty || 1) - 1),
});
