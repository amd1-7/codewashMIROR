import { describe, it, expect } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';
import LanguageMenu from '../components/ui/LanguageMenu';
import LanguageProvider from '../i18n/LanguageProvider';
import {
  DICTIONARIES,
  LANGUAGES,
  DEFAULT_LANGUAGE,
  LANGUAGE_STORAGE_KEY,
  translate,
  loadLanguage,
  saveLanguage,
} from '../i18n/translate';
import { SKILL_DATA, THEME_CONFIG, THEMES_LIST } from '../constants/gameData';
import { ACHIEVEMENTS, TIER_NAMES } from '../constants/achievements';
import en from '../i18n/en';
import { useTranslation as useTranslationForTest } from '../i18n/context';
import fr from '../i18n/fr';

describe('dictionnaires (#20)', () => {
  it('la liste des langues vient des dictionnaires (rien en dur)', () => {
    expect(LANGUAGES).toEqual([
      { code: 'en', label: 'English' },
      { code: 'fr', label: 'Français' },
    ]);
    expect(LANGUAGES).toHaveLength(Object.keys(DICTIONARIES).length);
  });

  it('chaque texte de l’interface existe en français, sans valeur vide', () => {
    expect(Object.keys(en).filter((k) => !(k in fr))).toEqual([]);
    for (const dict of Object.values(DICTIONARIES)) {
      expect(Object.values(dict).filter((v) => !String(v).trim())).toEqual([]);
    }
  });

  it('les variables {x} sont les mêmes dans chaque langue', () => {
    const vars = (s) => [...String(s).matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
    for (const key of Object.keys(en)) expect(vars(fr[key]), key).toEqual(vars(en[key]));
  });

  it('toutes les données du jeu sont traduites en français', () => {
    const attendues = [
      ...SKILL_DATA.flatMap((s) =>
        ['name', 'fantasyName', 'actionName', 'taskDescription'].map((c) => `skills.${s.id}.${c}`),
      ),
      ...Object.values(THEME_CONFIG).flatMap((th) =>
        Object.keys(th.skills).map((k) => `themes.${th.name}.${k}`),
      ),
      ...THEMES_LIST.map((th) => `themes.${th.id}.name`),
      ...Object.values(ACHIEVEMENTS).flatMap((a) => [
        `achievements.${a.id}.name`,
        `achievements.${a.id}.description`,
        ...(a.tiers || []).map((_, i) => `achievements.${a.id}.tier${i}`),
      ]),
      ...TIER_NAMES.map((_, i) => `tiers.${i}`),
    ];
    expect(attendues.filter((k) => !(k in fr))).toEqual([]);
  });
});

describe('fonction de traduction (#20)', () => {
  it('traduit, remplace les variables et garde les variables inconnues', () => {
    expect(translate('fr', 'settings.settings')).toBe('Paramètres');
    expect(translate('en', 'bugReport.contact', { email: 'a@b.fr' })).toBe('Contact: a@b.fr');
    expect(translate('fr', 'bugReport.contact')).toBe('Contact : {email}');
  });

  it('repli : texte d’origine fourni, puis anglais, puis la clé', () => {
    expect(translate('en', 'skills.math.fantasyName', {}, 'Circuits')).toBe('Circuits');
    expect(translate('fr', 'skills.math.fantasyName', {}, 'Circuits')).toBe('Circuits');
    expect(translate('de', 'settings.settings')).toBe('Settings');
    expect(translate('fr', 'cle.inconnue')).toBe('cle.inconnue');
  });

  it('langue sauvegardée, avec repli sur l’anglais', () => {
    expect(loadLanguage()).toBe(DEFAULT_LANGUAGE);
    saveLanguage('fr');
    expect(localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('fr');
    expect(loadLanguage()).toBe('fr');
    saveLanguage('xx');
    expect(loadLanguage()).toBe('fr');
    localStorage.setItem(LANGUAGE_STORAGE_KEY, 'klingon');
    expect(loadLanguage()).toBe('en');
  });
});

describe('changer de langue dans le jeu (#20)', () => {
  const jeu = () =>
    render(
      <LanguageProvider>
        <App />
      </LanguageProvider>,
    );

  it('par défaut en anglais, puis le bouton du menu passe tout le jeu en français', async () => {
    jeu();
    expect(screen.getAllByText('Settings').length).toBeGreaterThan(0);
    await userEvent.click(screen.getByTestId('language-button'));
    const liste = screen.getByTestId('language-list');
    expect(within(liste).getByText('English')).toBeInTheDocument();
    await userEvent.click(within(liste).getByText('Français'));
    await waitFor(() => expect(screen.getAllByText('Paramètres').length).toBeGreaterThan(0));
    expect(screen.getAllByText('Calcule !').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Choix du thème').length).toBeGreaterThan(0);
    expect(screen.queryByText('Settings')).toBeNull();
    expect(screen.queryByTestId('language-list')).toBeNull();
    expect(localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('fr');
  });

  it('la langue choisie est reprise au lancement suivant', () => {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, 'fr');
    jeu();
    expect(screen.getAllByText('Paramètres').length).toBeGreaterThan(0);
  });

  it('une langue inconnue est ignorée', async () => {
    const Bouton = () => {
      const { setLang, lang } = useTranslationForTest();
      return <button onClick={() => setLang('xx')}>{lang}</button>;
    };
    render(
      <LanguageProvider initialLanguage="en">
        <Bouton />
      </LanguageProvider>,
    );
    await userEvent.click(screen.getByText('en'));
    expect(screen.getByText('en')).toBeInTheDocument();
    expect(localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBeNull();
  });

  it('sans fournisseur : anglais par défaut et choix sans effet', async () => {
    render(<LanguageMenu />);
    await userEvent.click(screen.getByTestId('language-button'));
    await userEvent.click(screen.getByTestId('language-fr'));
    expect(screen.getByLabelText('Language')).toBeInTheDocument();
  });
});
