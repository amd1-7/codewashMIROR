# ADR 0003 — Hasard et horloge injectables

- Statut : accepté
- Date : 2026-11-29
- Dette : D-20 (et D-02 pour les mini-jeux)

## Contexte

Le jeu tire au sort les monstres, les mots, les calculs, les auras, les paquets du Memory et les
séquences du Patterns. Il lit aussi l'heure (apparition du Phantom, jours de connexion). Ces appels
`Math.random()` et `Date.now()` étaient répartis dans 10 fichiers (une trentaine d'appels).

Conséquence : un test ne pouvait pas savoir quel monstre ou quel calcul allait sortir. Les tests de
caractérisation devaient remplacer `Math.random` globalement, ce qui est fragile et touche tout le
programme à la fois. Le sujet pose la question : « comment écrire un test fiable pour du code qui lit
l'horloge et tire des nombres au hasard ? ».

## Décision

1. Un seul module, `src/utils/rng.js`, fournit le hasard (`random`, `randomIndex`, `pickRandom`) et
   le temps (`now`, `todayISO`). **Plus aucun fichier du jeu n'appelle `Math.random()` ou
   `Date.now()` directement** (vérifiable avec `rg "Math.random|Date.now" src --glob '!**/rng.js'`).
2. La source est remplaçable : `setRandomSource(fn)` et `setClock(fn)`. Sans argument, on revient à
   `Math.random` et `Date.now`.
3. Les mini-jeux extraits (`MemoryGame`, `PatternGame`) reçoivent en plus le hasard **en paramètre**
   (`random`), ce qui permet de les tester sans état global.
4. `seededRandom(graine)` donne une suite de nombres reproductible : même graine = même partie.
5. Le fichier `src/test/setup.js` remet les sources par défaut après chaque test.

## Options écartées

- **Tout passer en paramètre partout** : trop de changements dans `App.jsx` (1 600 lignes) d'un coup,
  donc trop risqué sans découpage préalable. On le fait progressivement, composant par composant.
- **Garder `vi.spyOn(Math, 'random')` dans les tests** : fonctionne, mais remplace le hasard de tout
  le programme et des bibliothèques, et ne règle pas le problème de l'horloge.

## Conséquences

- Les tests choisissent exactement ce qui sort (`setRandomSource(() => 0)`) ou rejouent une partie
  (`seededRandom`). Les anciens tests qui espionnent `Math.random` continuent de marcher, car la
  source par défaut appelle `Math.random()` au moment du tirage.
- Le comportement du jeu est inchangé : par défaut, c'est toujours `Math.random` et `Date.now`.
- Dette restante : le module est un point d'accès global. Quand `App.jsx` sera découpé (D-01), les
  composants recevront le hasard et l'horloge par paramètre ou par contexte React.
