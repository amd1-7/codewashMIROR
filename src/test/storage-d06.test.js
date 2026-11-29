import { describe, it, expect } from 'vitest';
import {
  SAVE_KEYS,
  readText,
  writeText,
  writeJSON,
  removeKey,
  readJSON,
  readProfileSave,
  writeGame,
  resetProfile,
} from '../utils/storage';

describe('D-06 : accès unique à la sauvegarde', () => {
  it('les noms de clés ne changent pas (contrat des anciennes sauvegardes)', () => {
    expect(SAVE_KEYS.profileSave(2)).toBe('heroSkills_v23_p2');
    expect(SAVE_KEYS.legacySave).toBe('heroSkills_v23');
    expect(SAVE_KEYS.currentProfile).toBe('currentProfile_v1');
    expect(SAVE_KEYS.border(3)).toBe('borderEffect_p3');
    expect(SAVE_KEYS.borderColor(1)).toBe('borderColor_p1');
  });

  it('lecture, écriture et suppression simples', () => {
    writeText('cle', 42);
    expect(readText('cle')).toBe('42');
    writeJSON('obj', { a: 1 });
    expect(readJSON('obj', null)).toEqual({ a: 1 });
    removeKey('cle');
    expect(readText('cle')).toBeNull();
  });

  it('profil 1 : retombe sur l’ancienne clé, pas les autres profils', () => {
    writeText('heroSkills_v23', 'ancienne');
    expect(readProfileSave(1)).toBe('ancienne');
    expect(readProfileSave(2)).toBeNull();
    writeText('heroSkills_v23_p1', 'nouvelle');
    expect(readProfileSave(1)).toBe('nouvelle');
  });

  it('writeGame écrit le profil et l’état partagé', () => {
    writeGame({
      profileId: 2,
      skills: { math: { level: 3 } },
      theme: 'spy',
      stats: { mobsDefeated: 1 },
      profileNames: { 1: 'A', 2: 'B', 3: 'C' },
      parentStatus: { 1: false, 2: true, 3: false },
    });
    expect(readJSON('heroSkills_v23_p2', null)).toEqual({
      skills: { math: { level: 3 } },
      theme: 'spy',
      stats: { mobsDefeated: 1 },
    });
    expect(readText('currentProfile_v1')).toBe('2');
    expect(readJSON('heroProfileNames_v1', null)[2]).toBe('B');
    expect(readJSON('heroParentStatus_v1', null)[2]).toBe(true);
  });

  it('resetProfile efface la progression et remet nom et statut par défaut', () => {
    writeText('heroSkills_v23_p1', '{}');
    writeText('heroSkills_v23', '{}');
    writeJSON('heroProfileNames_v1', { 1: 'Léa', 2: 'Tom', 3: 'Zoé' });
    writeJSON('heroParentStatus_v1', { 1: true, 2: true, 3: false });
    resetProfile(1);
    expect(readText('heroSkills_v23_p1')).toBeNull();
    expect(readText('heroSkills_v23')).toBeNull();
    expect(readJSON('heroProfileNames_v1', null)).toEqual({ 1: 'Player 1', 2: 'Tom', 3: 'Zoé' });
    expect(readJSON('heroParentStatus_v1', null)).toEqual({ 1: false, 2: true, 3: false });
  });

  it('resetProfile sans données existantes : valeurs par défaut', () => {
    resetProfile(3);
    expect(readJSON('heroProfileNames_v1', null)[3]).toBe('Player 3');
    expect(readJSON('heroParentStatus_v1', null)[3]).toBe(false);
  });
});
