import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import MemoryGame from '../components/skills/games/MemoryGame';
import { buildMemoryDeck, getMemoryConfig } from '../utils/memoryGame';
import { THEME_CONFIG, FRIENDLY_MOBS } from '../constants/gameData';

const sansMelange = () => 0.5;

afterEach(() => vi.useRealTimers());

describe('getMemoryConfig (D-02)', () => {
  it('donne paires et colonnes selon la difficulté', () => {
    expect(getMemoryConfig(1)).toEqual({ pairs: 3, gridCols: 3 });
    expect(getMemoryConfig(7)).toEqual({ pairs: 10, gridCols: 5 });
  });

  it('difficulté inconnue : celle de la difficulté 1', () => {
    expect(getMemoryConfig(99)).toEqual({ pairs: 3, gridCols: 3 });
  });
});

describe('buildMemoryDeck (D-02, hasard injecté D-20)', () => {
  it('crée 2 cartes par paire, avec les images du thème', () => {
    const deck = buildMemoryDeck(3, THEME_CONFIG.minecraft, sansMelange);
    expect(deck).toHaveLength(6);
    const premier = Object.keys(FRIENDLY_MOBS)[0];
    expect(deck.filter((c) => c.color === premier)).toHaveLength(2);
    expect(deck[0].img).toBe(FRIENDLY_MOBS[deck[0].color]);
  });

  it('même hasard = même paquet (reproductible)', () => {
    expect(buildMemoryDeck(4, THEME_CONFIG.minecraft, sansMelange)).toEqual(
      buildMemoryDeck(4, THEME_CONFIG.minecraft, sansMelange),
    );
  });
});

describe('composant MemoryGame (D-02)', () => {
  const jouer = (onWin) =>
    render(
      <MemoryGame
        difficulty={1}
        themeData={THEME_CONFIG.minecraft}
        onWin={onWin}
        random={sansMelange}
      />,
    );

  it('affiche le bon nombre de cartes', () => {
    jouer(vi.fn());
    expect(screen.getAllByTestId('memory-card')).toHaveLength(6);
  });

  it('trouver toutes les paires appelle onWin("WIN")', () => {
    vi.useFakeTimers();
    const onWin = vi.fn();
    jouer(onWin);
    const deck = buildMemoryDeck(3, THEME_CONFIG.minecraft, sansMelange);
    const paires = [...new Set(deck.map((c) => c.color))].map((color) =>
      deck.flatMap((c, i) => (c.color === color ? [i] : [])),
    );
    for (const [a, b] of paires) {
      const cartes = screen.getAllByTestId('memory-grid')[0].children;
      fireEvent.click(cartes[a]);
      fireEvent.click(cartes[b]);
      act(() => vi.advanceTimersByTime(300));
    }
    act(() => vi.advanceTimersByTime(500));
    expect(onWin).toHaveBeenCalledWith('WIN');
  });

  it('deux cartes différentes : elles se retournent, pas de victoire', () => {
    vi.useFakeTimers();
    const onWin = vi.fn();
    jouer(onWin);
    const deck = buildMemoryDeck(3, THEME_CONFIG.minecraft, sansMelange);
    const autre = deck.findIndex((c) => c.color !== deck[0].color);
    const cartes = screen.getAllByTestId('memory-card');
    fireEvent.click(cartes[0]);
    fireEvent.click(cartes[autre]);
    act(() => vi.advanceTimersByTime(800));
    expect(screen.getAllByTestId('memory-card')).toHaveLength(6);
    expect(cartes[0].className).not.toContain('rotate-y-180');
    expect(onWin).not.toHaveBeenCalled();
  });

  it('un clic pendant la vérification est ignoré', () => {
    vi.useFakeTimers();
    jouer(vi.fn());
    const cartes = screen.getAllByTestId('memory-card');
    fireEvent.click(cartes[0]);
    fireEvent.click(cartes[1]);
    fireEvent.click(cartes[2]);
    expect(cartes[2].className).not.toContain('rotate-y-180');
  });
});
