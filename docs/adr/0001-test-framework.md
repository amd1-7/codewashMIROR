# ADR 0001 : Vitest comme framework de test

- **Statut :** Accepté
- **Date :** 2026-11-23
- **Dette liée :** D-05

## Contexte

Le projet n'a aucun test (couverture 0 %). Le protocole Code Wash impose des tests de caractérisation avant tout refactoring. Le projet utilise Vite (`rolldown-vite`) et React 19, et le jeu dépend d'API du navigateur : `localStorage`, `Audio`, `webkitSpeechRecognition`.

## Options étudiées

| Option               | Avantages                                                                                                                                | Inconvénients                                                                                                 |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| **Vitest**           | Natif Vite : réutilise `vite.config.js` (plugin React, JSX) ; API compatible Jest ; rapide ; couverture intégrée (`@vitest/coverage-v8`) | Écosystème un peu plus jeune que Jest                                                                         |
| Jest                 | Très répandu, beaucoup de documentation                                                                                                  | Configuration séparée de Vite (Babel pour le JSX, gestion des modules ESM) : double configuration à maintenir |
| Playwright / Cypress | Tests dans un vrai navigateur                                                                                                            | Lents ; adaptés aux tests de bout en bout, pas aux tests de caractérisation rapides                           |

## Décision

**Vitest**, avec :

- `jsdom` comme environnement (faux navigateur) ;
- `@testing-library/react` pour monter les composants et interagir comme un joueur ;
- `@testing-library/jest-dom` pour des vérifications lisibles ;
- `@vitest/coverage-v8` pour la couverture.

Les API absentes de jsdom sont remplacées dans `src/test/setup.js` :

| Doublure                              | Raison                                                                      |
| ------------------------------------- | --------------------------------------------------------------------------- |
| `localStorage` vidé avant chaque test | Chaque test démarre sans sauvegarde : pas de dépendance à l'ordre des tests |
| Faux `Audio`                          | jsdom ne joue pas de son ; le jeu appelle `play().catch(...)`               |
| Faux `webkitSpeechRecognition`        | Absent de jsdom ; sans lui, `App` plante au montage                         |

## Conséquences

- Une seule commande : `npm test` (et `npm run test:coverage`).
- Une seule configuration (`vite.config.js`) pour le build et les tests.
- Les tests ne vérifient pas le rendu réel dans un navigateur : des tests de bout en bout pourront être ajoutés plus tard si besoin.
