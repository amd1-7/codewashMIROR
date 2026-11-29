import { createContext, useContext } from 'react';
import { DEFAULT_LANGUAGE, translate } from './translate';

// Valeur par défaut : anglais. Un composant affiché hors du fournisseur (tests) reste traduit.
export const LanguageContext = createContext({
  lang: DEFAULT_LANGUAGE,
  setLang: () => {},
  t: (key, params, fallback) => translate(DEFAULT_LANGUAGE, key, params, fallback),
});

export const useTranslation = () => useContext(LanguageContext);
