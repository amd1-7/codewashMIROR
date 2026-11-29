import { describe, it, expect, afterEach } from 'vitest';
import {
  THEME_AUDIO,
  getThemeSound,
  getThemeTracks,
  setSoundTheme,
  getBGMManager,
} from '../utils/soundManager';

afterEach(() => {
  delete THEME_AUDIO.essai;
  setSoundTheme('minecraft');
});

describe('sons par thème (#18)', () => {
  it('Minecraft garde ses sons actuels (caractérisation)', () => {
    expect(getThemeSound('click')).toBe('assets/sounds/ui/ui/click.wav');
    expect(getThemeTracks('minecraft')).toHaveLength(6);
  });

  it('un thème avec ses sons les utilise, et retombe sur Minecraft pour le reste', () => {
    THEME_AUDIO.essai = { bgm: ['assets/themes/essai/bgm.mp3'], ui: { click: 'essai-click.wav' } };
    setSoundTheme('essai');
    expect(getThemeSound('click')).toBe('essai-click.wav');
    expect(getThemeSound('fail')).toBe('assets/sounds/ui/ui/fail.wav');
    expect(getBGMManager().tracks).toEqual(['assets/themes/essai/bgm.mp3']);
  });

  it('un thème inconnu ou sans sons utilise les sons par défaut', () => {
    setSoundTheme('inconnu');
    expect(getThemeSound('click')).toBe('assets/sounds/ui/ui/click.wav');
    expect(getBGMManager().tracks).toHaveLength(6);
  });

  it('un son inexistant renvoie null', () => {
    expect(getThemeSound('rien')).toBeNull();
  });
});
