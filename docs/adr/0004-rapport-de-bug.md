# ADR 0004 — Rapport de bug : contenu, envoi et preuve de réception

- Statut : accepté
- Date : 2026-11-29
- Mission : Bug report (#19)

## Contexte

Le bouton « bug » du jeu ouvrait une fenêtre sans aucune action. Le sujet demande : un contact
configurable, un rapport complet (captures d'écran, fichiers du jeu, journal d'erreurs), et répondre à
deux questions : **comment envoyer ces informations ?** et **comment tester qu'elles sont reçues ?**

Contraintes : le jeu n'a pas de serveur, tourne dans un navigateur ou dans Electron, et peut être
utilisé hors ligne ; les joueurs sont des enfants (pas de compte, pas de formulaire compliqué).

## Décision

1. **Un rapport = un seul fichier JSON autonome** (`utils/bugReport.js`) : description, e-mail
   facultatif du joueur, contexte (navigateur, thème, profil), captures et fichiers joints (encodés
   en base64), sauvegardes du jeu (clés `localStorage` du jeu uniquement), et les 50 dernières
   erreurs (`utils/errorLog.js`, branché dans `main.jsx` sur `console.error`, `window.error` et les
   promesses rejetées). Le joueur peut décocher sauvegardes et erreurs.
2. **Contact configurable sans toucher au code** : variables `VITE_BUG_REPORT_EMAIL` et
   `VITE_BUG_REPORT_ENDPOINT` dans un fichier `.env` (`src/config/bugReport.js`).
3. **Deux façons d'envoyer**, choisies automatiquement :
   - **serveur configuré** : `POST` JSON vers l'adresse ; le serveur répond par un **identifiant de
     réception**, affiché au joueur (« Rapport reçu n° … »). C'est l'accusé de réception ;
   - **pas de serveur** (cas par défaut, marche hors ligne) : le rapport complet est **téléchargé**
     et un **e-mail prérempli** s'ouvre vers le contact, avec le résumé et la consigne de joindre le
     fichier.
4. **Serveur de réception fourni** : `scripts/bug-report-server.mjs` (Node, sans dépendance) range
   chaque rapport dans `bug-reports/<id>.json` et renvoie l'identifiant.
5. Les transports (`fetch`, téléchargement, ouverture du lien) sont **injectés** : la fenêtre se teste
   sans réseau.

## Comment on teste que le rapport est reçu

- `src/test/bugReportServer.test.js` démarre le **vrai serveur de réception**, envoie un rapport avec
  le vrai `fetch`, puis relit le fichier écrit côté équipe et vérifie qu'il est **identique** au
  rapport envoyé. Il vérifie aussi les refus (400, 404).
- `src/test/bugReportModal.test.jsx` remplit la fenêtre comme un joueur (texte, e-mail, capture,
  fichier) et vérifie le contenu exact transmis, l'accusé de réception et les messages d'erreur.
- Le test automatique du jeu (`tester-le-jeu.sh`) ouvre la fenêtre depuis le vrai bouton et envoie un
  rapport.

## Options écartées

- **Service tiers (Sentry, formulaire en ligne)** : compte et clé à gérer, données d'enfants envoyées
  à un tiers, ne marche pas hors ligne.
- **Pièces jointes directement dans l'e-mail** : impossible avec un lien `mailto:` ; d'où le fichier
  téléchargé à joindre.

## Conséquences

- Aucun rapport n'est perdu : sans réseau, le joueur garde le fichier.
- Pour une vraie mise en production, il faut héberger le serveur de réception (ou un équivalent) et
  renseigner `VITE_BUG_REPORT_ENDPOINT`.
