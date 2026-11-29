import { describe, it, expect, vi, beforeEach } from 'vitest';
import { recordError, getErrorLog, clearErrorLog, installErrorCapture } from '../utils/errorLog';

beforeEach(() => clearErrorLog());

describe('journal des erreurs (#19)', () => {
  it('enregistre texte, erreurs et objets', () => {
    recordError('test', 'texte', new Error('boom'), { a: 1 });
    const [e] = getErrorLog();
    expect(e.source).toBe('test');
    expect(e.message).toBe('texte Error: boom {"a":1}');
    expect(e.at).toMatch(/^\d{4}-/);
  });

  it('objet impossible à convertir en JSON', () => {
    const cycle = {};
    cycle.moi = cycle;
    recordError('test', cycle);
    expect(getErrorLog()[0].message).toBe('[object Object]');
  });

  it('garde seulement les 50 dernières', () => {
    for (let i = 0; i < 60; i++) recordError('test', `n${i}`);
    const log = getErrorLog();
    expect(log).toHaveLength(50);
    expect(log[0].message).toBe('n10');
  });

  it('capture console.error, erreurs et promesses rejetées (une seule installation)', () => {
    const cible = new EventTarget();
    const logger = { error: vi.fn() };
    installErrorCapture(cible, logger);
    installErrorCapture(cible, logger);
    logger.error('aïe');
    const erreur = new Event('error');
    erreur.message = 'script cassé';
    cible.dispatchEvent(erreur);
    const rejet = new Event('unhandledrejection');
    rejet.reason = 'refusé';
    cible.dispatchEvent(rejet);
    expect(getErrorLog().map((e) => [e.source, e.message])).toEqual([
      ['console.error', 'aïe'],
      ['window.error', 'script cassé'],
      ['promise', 'refusé'],
    ]);
  });
});
