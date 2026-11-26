/**
 * Test de fumée (D-05) : vérifie que l'environnement de test fonctionne
 * et que le jeu se monte sans planter.
 */
import { test, expect } from 'vitest';
import { render } from '@testing-library/react';
import App from '../App.jsx';

test('le jeu se monte sans planter', () => {
  const { container } = render(<App />);
  expect(container).not.toBeEmptyDOMElement();
});
