import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import PatternGame from '../components/skills/games/PatternGame';
import {
  getTempoDelays,
  getPatternConfig,
  nextSequence,
  firstSequence,
  roundDamage,
  MAX_TEMPO_DELAY,
  MIN_TEMPO_DELAY,
} from '../utils/patternGame';

afterEach(() => vi.useRealTimers());

const toujours = (v) => () => v;

describe('logique du jeu Patterns (D-02, hasard injecté D-20)', () => {
  it('tempo : lent au début en difficulté 1, rapide en difficulté 7 (caractérisation)', () => {
    expect(getTempoDelays(0, 1)).toEqual({ onDelay: MAX_TEMPO_DELAY, offDelay: 280 });
    expect(getTempoDelays(0, 7)).toEqual({ onDelay: MIN_TEMPO_DELAY, offDelay: 100 });
    expect(getTempoDelays(20, 1).onDelay).toBe(MIN_TEMPO_DELAY);
  });

  it('nombre d’axolotls selon la difficulté', () => {
    expect(getPatternConfig(1)).toEqual({ colors: ['Pink', 'Cyan'], resetSequence: false });
    expect(getPatternConfig(7).colors).toHaveLength(8);
    expect(getPatternConfig(7).resetSequence).toBe(true);
    expect(getPatternConfig(99).colors).toHaveLength(2);
  });

  it('séquences reproductibles avec un hasard fixé', () => {
    const couleurs = ['Pink', 'Cyan'];
    expect(firstSequence(couleurs, toujours(0))).toEqual(['Pink']);
    expect(nextSequence(['Pink'], couleurs, false, toujours(0.9))).toEqual(['Pink', 'Cyan']);
    expect(nextSequence(['Pink', 'Pink'], couleurs, true, toujours(0.9))).toEqual([
      'Cyan',
      'Cyan',
      'Cyan',
    ]);
  });

  it('dégâts croissants par manche', () => {
    expect([1, 2, 3, 4].map(roundDamage)).toEqual([2, 3, 5, 6]);
  });
});

describe('composant PatternGame (D-02)', () => {
  const jouer = (onHit) => {
    vi.useFakeTimers();
    render(<PatternGame difficulty={1} onHit={onHit} random={toujours(0)} />);
    act(() => vi.advanceTimersByTime(5000));
  };

  it('bonne séquence : manche gagnée et dégâts envoyés', () => {
    const onHit = vi.fn();
    jouer(onHit);
    expect(screen.getByText('Your turn!')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('axolotl-Pink'));
    act(() => vi.advanceTimersByTime(300));
    expect(onHit).toHaveBeenCalledWith('WIN', 2);
    expect(screen.getByText(/Round: 1/)).toBeInTheDocument();
  });

  it('mauvais axolotl : partie perdue, puis Retry relance', () => {
    const onHit = vi.fn();
    jouer(onHit);
    fireEvent.click(screen.getByTestId('axolotl-Pink'));
    act(() => vi.advanceTimersByTime(10000));
    fireEvent.click(screen.getByTestId('axolotl-Cyan'));
    expect(screen.getByText(/Game Over! Rounds: 1/)).toBeInTheDocument();
    fireEvent.click(screen.getByText('Retry'));
    expect(screen.getByText(/Round: 0/)).toBeInTheDocument();
  });

  it('les clics pendant la démonstration sont ignorés', () => {
    vi.useFakeTimers();
    const onHit = vi.fn();
    render(<PatternGame difficulty={1} onHit={onHit} random={toujours(0)} />);
    fireEvent.click(screen.getByTestId('axolotl-Pink'));
    act(() => vi.advanceTimersByTime(300));
    expect(onHit).not.toHaveBeenCalled();
  });
});
