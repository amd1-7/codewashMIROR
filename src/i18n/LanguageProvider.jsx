import React, { useMemo, useState } from 'react';
import { LanguageContext } from './context';
import { DICTIONARIES, loadLanguage, saveLanguage, translate } from './translate';

const LanguageProvider = ({ children, initialLanguage }) => {
  const [lang, setLangState] = useState(() => initialLanguage ?? loadLanguage());
  const value = useMemo(
    () => ({
      lang,
      setLang: (code) => {
        if (!(code in DICTIONARIES)) return;
        saveLanguage(code);
        setLangState(code);
      },
      t: (key, params, fallback) => translate(lang, key, params, fallback),
    }),
    [lang],
  );
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export default LanguageProvider;
