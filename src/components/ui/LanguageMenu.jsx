import React, { useState } from 'react';
import { Languages } from 'lucide-react';
import { useTranslation } from '../../i18n/context';
import { LANGUAGES } from '../../i18n/translate';

// Mission #20 : bouton du menu principal + liste des langues (construite depuis les dictionnaires).
const LanguageMenu = ({ onOpen = () => {} }) => {
  const { t, lang, setLang } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);

  const choose = (code) => {
    setLang(code);
    setIsOpen(false);
  };

  return (
    <div className="absolute z-40" style={{ bottom: '24px', right: '104px' }}>
      {isOpen && (
        <ul
          data-testid="language-list"
          aria-label={t('language.listLabel')}
          className="absolute bottom-full right-0 mb-2 min-w-[160px] bg-stone-900 border-2 border-stone-600 rounded-lg overflow-hidden shadow-xl"
        >
          {LANGUAGES.map(({ code, label }) => (
            <li key={code}>
              <button
                type="button"
                data-testid={`language-${code}`}
                onClick={() => choose(code)}
                className={`w-full text-left px-4 py-2 text-lg ${code === lang ? 'bg-yellow-500/20 text-yellow-300' : 'text-white hover:bg-stone-700'}`}
              >
                {label}
              </button>
            </li>
          ))}
        </ul>
      )}
      <button
        type="button"
        data-testid="language-button"
        aria-label={t('language.button')}
        title={t('language.button')}
        onClick={() => {
          onOpen();
          setIsOpen(!isOpen);
        }}
        className="bg-stone-800/90 text-white p-3 rounded-lg border-2 border-stone-600 hover:bg-stone-700 transition-all shadow-lg"
      >
        <Languages size={48} className="text-sky-300" />
      </button>
    </div>
  );
};

export default LanguageMenu;
