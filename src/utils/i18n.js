import { readText, writeText } from './storage';
const STORAGE_KEY = 'codewash_lang';

export const TRANSLATIONS = {
  fr: {
    langSwitchLabel: 'EN',
    langAriaLabel: 'Changer la langue',
    play: 'Jouer',
    newGame: 'Nouvelle partie',
    settings: 'Paramètres',
    achievements: 'Succès',
  },
  en: {
    langSwitchLabel: 'FR',
    langAriaLabel: 'Switch language',
    play: 'Play',
    newGame: 'New Game',
    settings: 'Settings',
    achievements: 'Achievements',
  },
};

export function getSavedLanguage() {
  try {
    const saved = readText(STORAGE_KEY);
    return saved === 'en' ? 'en' : 'fr';
  } catch {
    return 'fr';
  }
}

export function saveLanguage(lang) {
  try {
    writeText(STORAGE_KEY, lang === 'en' ? 'en' : 'fr');
  } catch {
    // ignore storage errors
  }
}

export function t(lang, key) {
  const dict = TRANSLATIONS[lang] ?? TRANSLATIONS.fr;
  return dict[key] ?? TRANSLATIONS.fr[key] ?? key;
}
