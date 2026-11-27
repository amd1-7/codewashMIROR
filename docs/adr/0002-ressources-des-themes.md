# ADR 0002 — Ressources des thèmes : repli par défaut et images libres de droits

- Statut : accepté
- Date : 2026-11-27
- Mission : Thèmes (#18)

## Contexte

Le jeu propose plusieurs thèmes, mais toutes les images et tous les sons étaient lus
directement dans les listes Minecraft (`HOSTILE_MOBS`, `CHEST_BLOCKS`…). Les thèmes autres que
Minecraft avaient `mobs: {}` et affichaient donc des monstres Minecraft, sans que ce soit voulu.
Les thèmes « K-Pop » et « Pokémon » portent des noms de marques existantes : utiliser leurs
personnages officiels poserait un problème de droits d'auteur.

## Décision

1. Toutes les images passent par `getThemeImage(thème, catégorie, nom)` et tous les sons par
   `getThemeSound(nom)` / `THEME_AUDIO`. Chaque fonction cherche d'abord la ressource du thème,
   puis **retombe sur la ressource Minecraft**. Un thème incomplet reste donc jouable.
2. Les ressources ajoutées viennent **uniquement de packs libres (CC0, ex. Kenney.nl)** ou d'images
   fournies par l'équipe et libres de droits. Le fichier de licence est rangé avec les images.
3. Les thèmes K-Pop et Pokémon sont gardés pour ne pas changer le jeu existant, mais **aucun
   personnage officiel** n'y est ajouté : seulement des images génériques.

## Conséquences

- Ajouter un thème ne demande que des données, pas de code (voir `docs/AJOUTER-UN-THEME.md`).
- Le comportement de Minecraft est inchangé (vérifié par des tests de caractérisation).
- Risque restant : les noms « K-Pop » et « Pokémon » eux-mêmes. À renommer si le jeu est publié.
