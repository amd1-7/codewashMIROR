Runbook — Level Up RPG

Guide opérationnel de passation permettant à n'importe quel membre de l'équipe (ou à une équipe suivante) d'installer, lancer, tester, publier et dépanner Level Up RPG.

1. Prérequis et installation

Prérequis techniques

Node.js : version 22.12+ (requise par Vitest et alignée avec la CI).

npm : installé avec Node.js.

Système : Windows recommandé pour la génération de l'exécutable portable .exe via Electron Builder.

Installation des dépendances

Depuis la racine du dépôt :

npm ci


(En cas d'ajout ou mise à jour volontaire de dépendance uniquement, utiliser npm install.)

2. Lancement de l'application

Mode web (développement avec Vite) :

npm run dev


Ouvrir l'URL locale affichée dans le terminal (par défaut http://localhost:5173).

Mode desktop Electron (développement) :

npm run electron:dev


Build de production (web) :

npm run build


Génération de l'exécutable portable Windows :

npm run electron:build


L'artefact est généré dans le dossier release/ (ex. release/LevelUpRPG-Portable.exe).

3. Tests, qualité et couverture

Avant tout commit, push ou ouverture de Pull Request, exécuter les vérifications locales suivantes :

npm test
npm run test:coverage
npm run lint
npm run format:check


Règles de qualité à respecter

Tests : tous les tests unitaires et de caractérisation (F-01 à F-04) doivent passer sans erreur ni bruit dans la console.

Couverture de code : 100 % sur le nouveau code ajouté et au moins 80 % sur les lignes modifiées.

Règle de refactoring : ne jamais fusionner (merge) une branche de refactoring tant que la CI complète n'est pas en place et verte.

4. Procédure de publication d'une release

Vérifier l'état local : s'assurer que npm test, npm run lint, npm run format:check et npm run build passent tous sans erreur sur une branche main à jour.

Contrôler le workflow CI/CD : le fichier .github/workflows/build-exe.yml exécute le job test avant la construction de l'exécutable (needs: test, correctif D-27) afin d'empêcher toute publication d'un artefact cassé.

Vérifier l'artefact : tester manuellement l'exécutable généré (release/LevelUpRPG-Portable.exe) au démarrage et sur un flux de jeu complet avant diffusion.

Mettre à jour la documentation : consigner les changements notables dans CHANGELOG.md et l'état des dettes dans docs/DEBT.md.

5. Que faire si la CI est rouge

Identifier l'étape en échec :

Ouvrir l'onglet Actions du dépôt GitHub, sélectionner le workflow en échec et lire les logs du job concerné (lint, format, test, coverage ou build).

Reproduire localement :

Se placer sur la branche concernée et relancer exactement la commande qui a échoué en CI (npm run lint, npm run format:check, npm test, npm run test:coverage ou npm run build).

Corriger selon le type d'erreur :

Échec Lint / Format : corriger les avertissements/erreurs ESLint (y compris la complexité cyclomatique) ou formater les fichiers avec Prettier (npx prettier --write .).

Échec Tests / Couverture : analyser la régression sur les flux existants ou ajouter les tests manquants pour atteindre les seuils requis.

Échec Build / Electron : vérifier les imports, les chemins de ressources (images/sons) et la présence des dépendances dans package.json.

Échec d'infrastructure (quotas GitHub Actions, facturation, runner indisponible) : vérifier l'état des quotas du compte/organisation et documenter le blocage dans l'issue ou la PR en attendant le déblocage.

Valider le retour au vert :

Pousser le correctif sur la branche et vérifier que l'ensemble des vérifications CI repassent au vert avant de fusionner.
