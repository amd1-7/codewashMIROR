/**
 * Tests de src/utils/storage.js (D-08) : lecture sécurisée du localStorage.
 */
import { describe, test, expect, vi } from 'vitest';
import { readJSON, readProfileId } from '../utils/storage';

describe('readJSON', () => {
  test('clé absente : renvoie la valeur par défaut', () => {
    expect(readJSON('absente', { a: 1 })).toEqual({ a: 1 });
  });

  test('JSON valide : renvoie la valeur décodée', () => {
    localStorage.setItem('cle', JSON.stringify({ a: 2 }));
    expect(readJSON('cle', { a: 1 })).toEqual({ a: 2 });
  });

  test('JSON corrompu : renvoie la valeur par défaut et avertit', () => {
    const avertissement = vi.spyOn(console, 'warn').mockImplementation(() => {});
    localStorage.setItem('cle', 'pas du JSON');
    expect(readJSON('cle', { a: 1 })).toEqual({ a: 1 });
    expect(avertissement).toHaveBeenCalledWith('Sauvegarde corrompue ignorée : cle');
  });
});

describe('readProfileId', () => {
  test('clé absente : profil 1', () => {
    expect(readProfileId('profil')).toBe(1);
  });

  test('profils 1, 2 et 3 acceptés', () => {
    for (const profil of ['1', '2', '3']) {
      localStorage.setItem('profil', profil);
      expect(readProfileId('profil')).toBe(Number(profil));
    }
  });

  test('valeur invalide : profil 1', () => {
    for (const valeur of ['abc', '0', '7', '2.5', '']) {
      localStorage.setItem('profil', valeur);
      expect(readProfileId('profil')).toBe(1);
    }
  });
});
