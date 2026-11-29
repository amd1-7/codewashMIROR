// Petit serveur qui REÇOIT les rapports de bug (mission #19), pour tester l'envoi de bout en bout.
// Lancer : node scripts/bug-report-server.mjs   (port 8787, rapports rangés dans ./bug-reports/)
// Puis dans .env : VITE_BUG_REPORT_ENDPOINT=http://localhost:8787/bug-reports
import http from 'node:http';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import process from 'node:process';

export const createBugReportServer = (folder = 'bug-reports') =>
  http.createServer((req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    if (req.method === 'OPTIONS') return res.writeHead(204).end();
    if (req.method !== 'POST' || req.url !== '/bug-reports') return res.writeHead(404).end();
    let body = '';
    req.on('data', (chunk) => (body += chunk));
    req.on('end', () => {
      try {
        const report = JSON.parse(body);
        if (!report.description) throw new Error('description manquante');
        const id = randomUUID().slice(0, 8);
        mkdirSync(folder, { recursive: true });
        writeFileSync(join(folder, `${id}.json`), JSON.stringify(report, null, 2));
        res.writeHead(201, { 'Content-Type': 'application/json' }).end(JSON.stringify({ id }));
      } catch (error) {
        res
          .writeHead(400, { 'Content-Type': 'application/json' })
          .end(JSON.stringify({ error: error.message }));
      }
    });
  });

if (process.argv[1]?.endsWith('bug-report-server.mjs')) {
  const port = Number(process.env.PORT || 8787);
  createBugReportServer().listen(port, () =>
    console.log(`Réception des rapports sur http://localhost:${port}/bug-reports`),
  );
}
