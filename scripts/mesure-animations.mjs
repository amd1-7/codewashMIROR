/**
 * Mesure de la fluidité des animations (mission Performance #17).
 *
 * Usage (avec `npm run preview` lancé dans un autre terminal) :
 *   node scripts/mesure-animations.mjs avant
 *   node scripts/mesure-animations.mjs apres
 *
 * Ce que fait le script, 3 fois de suite :
 *   1. ouvre le jeu dans Brave (sans fenêtre), CPU ralenti x4 comme un PC d'école ;
 *   2. équipe la bordure animée « fire » sur les cartes du menu ;
 *   3. attend la fin de l'écran de chargement ;
 *   4. enregistre 5 secondes sans rien toucher et mesure :
 *      - les FPS (images par seconde) et les images lentes (> 33 ms),
 *      - le temps passé à repeindre (Paint) et à recalculer les styles.
 * Les résultats (médiane des 3 essais) sont écrits dans docs/perf/animations-<nom>.json
 */
import fs from 'node:fs';
import puppeteer from 'puppeteer-core';

const NOM = process.argv[2] || 'mesure';
const URL = 'http://localhost:4173';
const DUREE_MS = 5000;
const ESSAIS = 3;
const NAVIGATEUR =
  process.env.CHROME_PATH || '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser';

/** Médiane d'une liste de nombres. */
function mediane(valeurs) {
  const triees = [...valeurs].sort((a, b) => a - b);
  return triees[Math.floor(triees.length / 2)];
}

/** Un essai complet : renvoie les mesures de 5 secondes. */
async function unEssai(navigateur) {
  const page = await navigateur.newPage();
  await page.setViewport({ width: 1280, height: 800 });

  // Bordure animée équipée avant le chargement du jeu
  await page.evaluateOnNewDocument(() => {
    localStorage.setItem('borderEffect_p1', 'fire');
  });

  // CPU ralenti x4 : les différences deviennent visibles même sur un Mac rapide
  const cdp = await page.createCDPSession();
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });

  await page.goto(URL, { waitUntil: 'load' });
  await page.waitForFunction(() => !document.querySelector('[role="progressbar"]'), {
    timeout: 60000,
  });
  await new Promise((r) => setTimeout(r, 2000)); // le menu se stabilise

  // Enregistrement : trace du navigateur + compteur d'images
  await page.tracing.start({ categories: ['devtools.timeline'] });
  const images = await page.evaluate(
    (duree) =>
      new Promise((resolve) => {
        const temps = [];
        let precedent = performance.now();
        const fin = precedent + duree;
        function boucle(maintenant) {
          temps.push(maintenant - precedent);
          precedent = maintenant;
          if (maintenant < fin) requestAnimationFrame(boucle);
          else resolve(temps);
        }
        requestAnimationFrame(boucle);
      }),
    DUREE_MS,
  );
  const trace = JSON.parse(Buffer.from(await page.tracing.stop()).toString('utf8'));
  await page.close();

  // Temps total (en ms) des événements de la trace portant ces noms
  const somme = (noms) =>
    trace.traceEvents
      .filter((e) => noms.includes(e.name) && typeof e.dur === 'number')
      .reduce((total, e) => total + e.dur / 1000, 0);

  return {
    fps: images.length / (DUREE_MS / 1000),
    imagesLentes: images.filter((t) => t > 33).length,
    paintMs: somme(['Paint', 'PrePaint']),
    stylesMs: somme(['UpdateLayoutTree', 'RecalculateStyles']),
  };
}

const navigateur = await puppeteer.launch({ executablePath: NAVIGATEUR, headless: true });
const essais = [];
for (let i = 1; i <= ESSAIS; i++) {
  const resultat = await unEssai(navigateur);
  essais.push(resultat);
  console.log(
    `Essai ${i} | FPS ${resultat.fps.toFixed(1)} | images lentes ${resultat.imagesLentes}` +
      ` | Paint ${resultat.paintMs.toFixed(0)} ms | Styles ${resultat.stylesMs.toFixed(0)} ms`,
  );
}
await navigateur.close();

const bilan = {
  nom: NOM,
  date: new Date().toISOString(),
  conditions: 'menu principal, bordure « fire », CPU x4, 5 s, médiane de 3 essais',
  fps: Number(mediane(essais.map((e) => e.fps)).toFixed(1)),
  imagesLentes: mediane(essais.map((e) => e.imagesLentes)),
  paintMs: Math.round(mediane(essais.map((e) => e.paintMs))),
  stylesMs: Math.round(mediane(essais.map((e) => e.stylesMs))),
  essais,
};
fs.mkdirSync('docs/perf', { recursive: true });
fs.writeFileSync(`docs/perf/animations-${NOM}.json`, JSON.stringify(bilan, null, 2));
console.log(
  `\nMÉDIANE ${NOM} | FPS ${bilan.fps} | images lentes ${bilan.imagesLentes}` +
    ` | Paint ${bilan.paintMs} ms | Styles ${bilan.stylesMs} ms`,
);
console.log(`Résultat écrit dans docs/perf/animations-${NOM}.json`);
