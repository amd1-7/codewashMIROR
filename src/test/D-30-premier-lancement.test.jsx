/**
 * D-30 — Premier lancement sans erreur journalisée
 *
 * Au premier lancement, il n'y a aucune sauvegarde : c'est un cas normal,
 * pas une erreur. Le jeu ne doit donc rien signaler dans la console.
 * Une sauvegarde réellement corrompue, elle, doit toujours être signalée.
 */

import { describe, test, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import App from '../App.jsx';

/** Espionne console.warn sans rien afficher, et renvoie l'espion. */
function espionnerAvertissements() {
  return vi.spyOn(console, 'warn').mockImplementation(() => {});
}

/** Liste les premiers arguments de chaque appel à console.warn. */
function messagesDe(espion) {
  return espion.mock.calls.map((appel) => String(appel[0]));
}

describe('D-30 : premier lancement', () => {
  test('aucune sauvegarde : aucun avertissement « Failed to parse »', () => {
    const espion = espionnerAvertissements();
    render(<App />);
    const messages = messagesDe(espion);
    expect(messages).not.toContain('Failed to parse theme:');
    expect(messages).not.toContain('Failed to parse stats:');
  });

  test('sauvegarde corrompue : le problème est toujours signalé', () => {
    const espion = espionnerAvertissements();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    localStorage.setItem('heroSkills_v23_p1', '{ cassé');
    render(<App />);
    const messages = messagesDe(espion);
    expect(messages).toContain('Failed to parse theme:');
    expect(messages).toContain('Failed to parse stats:');
  });
});
