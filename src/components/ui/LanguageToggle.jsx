import { getSavedLanguage, saveLanguage, t } from "../../utils/i18n";

export default function LanguageToggle({ lang, onChangeLang }) {
  const currentLang = lang ?? getSavedLanguage();
  const nextLang = currentLang === "fr" ? "en" : "fr";

  const handleClick = () => {
    saveLanguage(nextLang);
    if (typeof onChangeLang === "function") {
      onChangeLang(nextLang);
    }
  };

  return (
    <button
      type="button"
      aria-label={t(currentLang, "langAriaLabel")}
      onClick={handleClick}
    >
      <span>{t(currentLang, "langSwitchLabel")}</span>
      <span>{t(currentLang, "settings")}</span>
    </button>
  );
}
