import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import process from 'node:process';

// D-32 : chaque image ou son cité dans le code du jeu doit exister dans public/.
const fichiersDuJeu = (dossier) =>
  readdirSync(dossier).flatMap((nom) => {
    const chemin = join(dossier, nom);
    if (statSync(chemin).isDirectory()) return nom === 'test' ? [] : fichiersDuJeu(chemin);
    return /\.(js|jsx)$/.test(nom) ? [chemin] : [];
  });

describe('D-32 : aucune ressource manquante', () => {
  it('tous les chemins assets/... du code existent', () => {
    const racine = process.cwd();
    const manquants = new Set();
    for (const f of fichiersDuJeu(join(racine, 'src'))) {
      const contenu = readFileSync(f, 'utf8');
      for (const [chemin] of contenu.matchAll(
        /assets\/[\w./-]+\.(png|gif|webp|jpg|svg|mp3|wav|ogg)/g,
      )) {
        if (!existsSync(join(racine, 'public', chemin))) manquants.add(chemin);
      }
    }
    expect([...manquants]).toEqual([]);
  });
});
