import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import AnswerInput from '../components/skills/games/AnswerInput';
import { sanitizeAnswer, expectedAnswer, evaluateAnswer, answerSlots } from '../utils/answerInput';
import {
  getLevelStyle,
  getBorderEffect,
  getButtonStyle,
  getMobDisplay,
} from '../utils/skillCardStyle';
import { THEME_CONFIG, HOSTILE_MOBS, CHEST_BLOCKS } from '../constants/gameData';

afterEach(() => vi.useRealTimers());

describe('règles de saisie Math / Writing (D-02)', () => {
  it('nettoie la saisie selon le mode', () => {
    expect(sanitizeAnswer('math', '1a2-')).toBe('12-');
    expect(sanitizeAnswer('writing', 'ice cream')).toBe('ICECREAM');
  });

  it('réponse attendue sans espaces en Writing', () => {
    expect(expectedAnswer('math', 12)).toBe('12');
    expect(expectedAnswer('writing', 'ENDER CHEST')).toBe('ENDERCHEST');
    expect(expectedAnswer('writing', undefined)).toBe('');
  });

  it('juste / faux / en cours', () => {
    expect(evaluateAnswer('12', '12')).toBe('correct');
    expect(evaluateAnswer('13', '12')).toBe('wrong');
    expect(evaluateAnswer('1', '12')).toBe('pending');
  });

  it('cases sous la saisie : un trou pour chaque espace', () => {
    expect(answerSlots('writing', 'A B')).toEqual([
      { key: 0, index: 0 },
      { key: 1, space: true },
      { key: 2, index: 1 },
    ]);
    expect(answerSlots('math', 42)).toEqual([
      { key: 0, index: 0 },
      { key: 1, index: 1 },
    ]);
  });
});

describe('composant AnswerInput (D-02)', () => {
  it('Math : bonne réponse envoyée', () => {
    const onSubmit = vi.fn();
    render(<AnswerInput mode="math" answer="12" onSubmit={onSubmit} />);
    fireEvent.change(screen.getByTestId('math-input'), { target: { value: '12' } });
    expect(onSubmit).toHaveBeenCalledWith('12');
  });

  it('Math : mauvaise réponse = WRONG, puis la saisie se vide', () => {
    vi.useFakeTimers();
    const onSubmit = vi.fn();
    render(<AnswerInput mode="math" answer="12" onSubmit={onSubmit} />);
    const input = screen.getByTestId('math-input');
    fireEvent.change(input, { target: { value: '13' } });
    expect(onSubmit).toHaveBeenCalledWith('WRONG');
    expect(input).toBeDisabled();
    act(() => vi.advanceTimersByTime(600));
    expect(input).not.toBeDisabled();
    expect(input.value).toBe('');
  });

  it('Writing : mauvaise réponse n’envoie rien (comportement d’origine)', () => {
    vi.useFakeTimers();
    const onSubmit = vi.fn();
    render(<AnswerInput mode="writing" answer="ENDER CHEST" onSubmit={onSubmit} />);
    fireEvent.change(screen.getByTestId('writing-input'), { target: { value: 'enderchesx' } });
    expect(onSubmit).not.toHaveBeenCalled();
    fireEvent.change(screen.getByTestId('writing-input'), { target: { value: 'ender' } });
    act(() => vi.advanceTimersByTime(600));
    fireEvent.change(screen.getByTestId('writing-input'), {
      target: { value: 'ender chest' },
    });
    expect(onSubmit).toHaveBeenCalledWith('ENDERCHEST');
  });
});

describe('style de la carte (D-02)', () => {
  it('couleur et bordure par palier de niveau (caractérisation)', () => {
    expect(getLevelStyle(1)).toEqual({
      levelTextColor: 'text-white',
      borderClass: 'border-stone-500',
    });
    expect(getLevelStyle(20)).toEqual({
      levelTextColor: 'text-amber-700',
      borderClass: 'border-wood',
    });
    expect(getLevelStyle(159).borderClass).toBe('border-netherite');
    expect(getLevelStyle(200)).toEqual({
      levelTextColor: 'text-rainbow',
      borderClass: 'border-netherite',
    });
  });

  it('effet de bordure', () => {
    expect(getBorderEffect(false, 'fire', '#fff')).toEqual({ effectClass: '', style: {} });
    expect(getBorderEffect(true, 'solid', '#123456').style.borderColor).toBe('#FFD700');
    expect(getBorderEffect(true, 'solid-picker', '#123456').style.borderColor).toBe('#123456');
    expect(getBorderEffect(true, 'solid-picker', '').style.borderColor).toBe('#FFD700');
    expect(getBorderEffect(true, 'sparkle', '#123456')).toEqual({
      effectClass: 'border-effect-sparkle',
      style: { '--border-color': '#123456' },
    });
    expect(getBorderEffect(true, 'fire', '#123456')).toEqual({
      effectClass: 'border-effect-fire',
      style: {},
    });
  });

  it('bouton : dégradé de la carte, ombre assombrie', () => {
    expect(getButtonStyle({ background: 'linear-gradient(to bottom, #7e22ce, #3730a3)' })).toEqual({
      background: 'linear-gradient(to bottom, #7e22ce, #3730a3)',
      boxShadow: '0 6px 0 #0f087b',
      borderColor: '#7e22ce',
    });
    expect(getButtonStyle(undefined).borderColor).toBe('#a855f7');
  });

  it('image du mob avec ses replis', () => {
    const mc = THEME_CONFIG.minecraft;
    expect(getMobDisplay('memory', 'Cat', mc).mobSrc).toBe('assets/skills/farm_icon.png');
    expect(getMobDisplay('cleaning', 'Barrel', mc).mobSrc).toBe(CHEST_BLOCKS.Barrel);
    expect(getMobDisplay('cleaning', 'Inconnu', mc).mobSrc).toContain('axolotl');
    expect(getMobDisplay('math', 'Creeper', mc)).toEqual({
      mobSrc: HOSTILE_MOBS.Creeper,
      name: 'Creeper',
    });
    expect(getMobDisplay('math', 'Inconnu', mc)).toEqual({
      mobSrc: HOSTILE_MOBS.Zombie,
      name: 'Zombie',
    });
  });
});
