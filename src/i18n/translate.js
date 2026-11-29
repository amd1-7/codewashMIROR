// Mission #20 : traduction du jeu.
// Ajouter une langue = ajouter un fichier dans src/i18n/ (copie de en.js traduite) et une ligne dans
// DICTIONARIES. Rien d'autre : la liste du menu, la sauvegarde du choix et le repli sur l'anglais
// sont automatiques.
import en from './en';
import fr from './fr';
import { readText, writeText } from '../utils/storage';

export const DICTIONARIES = { en, fr };
export const DEFAULT_LANGUAGE = 'en';
export const LANGUAGE_STORAGE_KEY = 'language_v1';

// Liste affichée dans le menu : construite à partir des dictionnaires, jamais écrite en dur.
export const LANGUAGES = Object.entries(DICTIONARIES).map(([code, dict]) => ({
  code,
  label: dict['language.name'],
}));

const interpolate = (text, params) =>
  text.replace(/\{(\w+)\}/g, (match, name) => (name in params ? String(params[name]) : match));

// Ordre de recherche : langue choisie → texte d'origine fourni (données du jeu) → anglais → clé.
export const translate = (lang, key, params = {}, fallback) => {
  const text = DICTIONARIES[lang]?.[key] ?? fallback ?? DICTIONARIES[DEFAULT_LANGUAGE][key] ?? key;
  return interpolate(String(text), params);
};

export const loadLanguage = () => {
  const saved = readText(LANGUAGE_STORAGE_KEY);
  return saved in DICTIONARIES ? saved : DEFAULT_LANGUAGE;
};

export const saveLanguage = (code) => {
  if (code in DICTIONARIES) writeText(LANGUAGE_STORAGE_KEY, code);
};
