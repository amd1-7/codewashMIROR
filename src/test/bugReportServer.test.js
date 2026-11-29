import { describe, it, expect, afterAll, beforeAll } from 'vitest';
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createBugReportServer } from '../../scripts/bug-report-server.mjs';
import { buildBugReport, sendBugReport } from '../utils/bugReport';

// Réponse à « comment tester que le rapport est bien reçu ? » : envoi réel vers le serveur
// de réception, puis vérification du fichier écrit côté équipe.
let serveur;
let dossier;
let endpoint;

beforeAll(async () => {
  dossier = mkdtempSync(join(tmpdir(), 'bug-reports-'));
  serveur = createBugReportServer(dossier);
  await new Promise((ok) => serveur.listen(0, ok));
  endpoint = `http://127.0.0.1:${serveur.address().port}/bug-reports`;
});

afterAll(() => {
  serveur.close();
  rmSync(dossier, { recursive: true, force: true });
});

describe('réception de bout en bout (#19)', () => {
  it('le rapport envoyé est reçu et enregistré à l’identique', async () => {
    const rapport = buildBugReport({
      description: 'Bug de bout en bout',
      screenshots: [{ name: 'a.png', data: 'data:image/png;base64,AAAA' }],
      saves: { heroSkills_v23_p1: '{}' },
      errors: [{ message: 'boom' }],
    });
    const res = await sendBugReport(rapport, { config: { endpoint }, fetchImpl: fetch });
    expect(res.method).toBe('server');
    const recu = JSON.parse(readFileSync(join(dossier, `${res.receiptId}.json`), 'utf8'));
    expect(recu).toEqual(rapport);
  });

  it('rapport invalide refusé (400), mauvaise adresse (404), pré-vol CORS (204)', async () => {
    const invalide = await fetch(endpoint, { method: 'POST', body: '{}' });
    expect(invalide.status).toBe(400);
    const pasJson = await fetch(endpoint, { method: 'POST', body: 'pas du json' });
    expect(pasJson.status).toBe(400);
    expect((await fetch(endpoint.replace('/bug-reports', '/autre'))).status).toBe(404);
    expect((await fetch(endpoint, { method: 'OPTIONS' })).status).toBe(204);
    expect(readdirSync(dossier)).toHaveLength(1);
  });
});
