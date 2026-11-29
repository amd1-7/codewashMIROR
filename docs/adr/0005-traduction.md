# ADR 0005 — Traduction : dictionnaires par langue, rien en dur

- Statut : accepté
- Date : 2026-11-29
- Mission : Traduction (#20)

## Contexte

Tous les textes du jeu étaient écrits en dur en anglais dans les composants et les données
(compétences, succès, thèmes, effets). Le sujet demande un bouton dans le menu principal, une liste
des langues, une deuxième langue, et des choix qui rendent **triviale** l'ajout des langues suivantes.

## Décision

1. **Un fichier par langue** dans `src/i18n/` (`en.js`, `fr.js`) : un objet `clé → texte`, avec des
   variables `{n}` pour les nombres et les noms.
2. **Une seule fonction** `translate(langue, clé, variables, texteDOrigine)` et un hook
   `useTranslation()` qui donne `t`, `lang` et `setLang`. Plus aucun texte visible n'est écrit en dur
   dans les composants (87 textes remplacés).
3. **Les données du jeu ne sont pas recopiées** : compétences, thèmes, succès et effets passent leur
   texte d'origine en repli (`t('skills.math.actionName', {}, config.actionName)`). L'anglais reste
   donc la source, et une traduction manquante ne casse jamais l'affichage.
4. **La liste du menu est construite depuis les dictionnaires** (`LANGUAGES`) : chaque fichier donne
   son propre nom (`language.name`). Le choix est sauvegardé (`language_v1`) et repris au lancement.
5. Ordre de repli : langue choisie → texte d'origine → anglais → clé.

## Ajouter une langue (3 étapes)

1. Copier `src/i18n/fr.js` en `src/i18n/es.js` et traduire les valeurs (garder les clés et les `{x}`).
2. Dans `src/i18n/translate.js` : `import es from './es';` et ajouter `es` à `DICTIONARIES`.
3. `npm test` : le test `translation.test.jsx` vérifie qu'aucune clé ni variable ne manque.

## Options écartées

- **Bibliothèque (i18next, react-intl)** : plus lourde que le besoin, et une dépendance de plus à
  maintenir pour un jeu à ~300 textes.
- **Dupliquer les données par langue** (`SKILL_DATA_FR`…) : chaque ajout de compétence ou de succès
  devrait être fait dans chaque langue.

## Conséquences

- La traduction précédente (PR #39 : `utils/i18n.js`, `LanguageToggle`) est remplacée : son bouton
  n'était branché nulle part et aucun texte du jeu n'y passait.
- Restent en anglais, volontairement : les noms propres des monstres et le mot `DELETE` à taper pour
  confirmer un effacement (contrôlé par le code).
