/**
 * Tests de l'écran de chargement (mission Performance #17).
 */
import { describe, test, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { preloadImages } from '../utils/preloadImages';
import LoadingScreen from '../components/loading/LoadingScreen.jsx';
import AppLoader from '../components/loading/AppLoader.jsx';
import { CRITICAL_ASSETS } from '../components/loading/criticalAssets';

// Le vrai jeu est remplacé par un faux composant : on teste le chargeur, pas le jeu.
vi.mock('../App.jsx', () => ({ default: () => <p>JEU LANCÉ</p> }));

/** Fausse image : réussit, sauf si l'URL contient « casse ». */
class FausseImage {
  set src(url) {
    setTimeout(() => (url.includes('casse') ? this.onerror() : this.onload()), 0);
  }
}

describe('preloadImages', () => {
  test('signale 33, 67 puis 100 % pour 3 images', async () => {
    const etapes = [];
    await preloadImages(['a.png', 'b.png', 'c.png'], (p) => etapes.push(p), FausseImage);
    expect(etapes).toEqual([33, 67, 100]);
  });

  test('une image en erreur ne bloque pas le chargement', async () => {
    const etapes = [];
    await preloadImages(['a.png', 'casse.png'], (p) => etapes.push(p), FausseImage);
    expect(etapes).toEqual([50, 100]);
  });

  test('les doublons ne sont chargés qu’une fois', async () => {
    const etapes = [];
    await preloadImages(['a.png', 'a.png'], (p) => etapes.push(p), FausseImage);
    expect(etapes).toEqual([100]);
  });

  test('liste vide : 100 % immédiatement', async () => {
    const etapes = [];
    await preloadImages([], (p) => etapes.push(p), FausseImage);
    expect(etapes).toEqual([100]);
  });

  test('fonctionne sans callback de progression', async () => {
    await expect(preloadImages([], undefined, FausseImage)).resolves.toBeUndefined();
  });
});

describe('LoadingScreen', () => {
  test('affiche le pourcentage et remplit la barre', () => {
    render(<LoadingScreen percent={42} />);
    expect(screen.getByText('Loading… 42 %')).toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '42');
    expect(screen.getByTestId('loading-bar')).toHaveStyle({ width: '42%' });
  });
});

describe('AppLoader', () => {
  test('affiche le chargement, puis lance le jeu une fois les images prêtes', async () => {
    render(<AppLoader assets={[]} />);
    await waitFor(() => expect(screen.getByText('JEU LANCÉ')).toBeInTheDocument());
  });

  test('montre l’écran de chargement tant que les images ne sont pas prêtes', () => {
    render(<AppLoader assets={['jamais-chargee.png']} />);
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
    expect(screen.queryByText('JEU LANCÉ')).toBeNull();
  });

  test('la liste des images critiques contient les icônes et les thèmes', () => {
    expect(CRITICAL_ASSETS.length).toBeGreaterThan(10);
    expect(CRITICAL_ASSETS.some((url) => url.includes('themes/'))).toBe(true);
  });
});
