import { describe, it, expect, vi, afterEach } from 'vitest';
import {
  buildBugReport,
  collectSaveFiles,
  validateReport,
  reportFileName,
  mailtoLink,
  sendBugReport,
  readFileAsDataUrl,
  downloadText,
  MIN_DESCRIPTION_LENGTH,
} from '../utils/bugReport';
import { setClock } from '../utils/rng';

afterEach(() => setClock());

const rapport = (extra = {}) => {
  setClock(() => Date.UTC(2026, 10, 29, 20, 0, 0));
  return buildBugReport({ description: '  Le jeu plante au niveau 10  ', ...extra });
};

describe('rapport de bug (#19)', () => {
  it('validation : description trop courte et e-mail invalide', () => {
    expect(validateReport({ description: 'court' })).toEqual(['description']);
    expect(MIN_DESCRIPTION_LENGTH).toBe(10);
    expect(
      validateReport({ description: 'assez long pour passer', reporterEmail: 'pas-un-mail' }),
    ).toEqual(['email']);
    expect(
      validateReport({ description: 'assez long pour passer', reporterEmail: 'a@b.fr' }),
    ).toEqual([]);
    expect(validateReport({ description: undefined })).toHaveLength(1);
  });

  it('contient toutes les parties : description, contexte, captures, fichiers, sauvegardes, erreurs', () => {
    const r = rapport({
      reporterEmail: 'joueur@mail.fr',
      screenshots: [{ name: 'a.png' }],
      attachments: [{ name: 'x.log' }],
      saves: { heroSkills_v23_p1: '{}' },
      errors: [{ message: 'boom' }],
      context: { theme: 'spy' },
    });
    expect(r).toMatchObject({
      version: 1,
      createdAt: '2026-11-29T20:00:00.000Z',
      description: 'Le jeu plante au niveau 10',
      reporterEmail: 'joueur@mail.fr',
      screenshots: [{ name: 'a.png' }],
      attachments: [{ name: 'x.log' }],
      saves: { heroSkills_v23_p1: '{}' },
      errors: [{ message: 'boom' }],
    });
    expect(r.context.theme).toBe('spy');
    expect(r.context.userAgent).toBeTruthy();
  });

  it('valeurs par défaut quand rien n’est joint', () => {
    const r = rapport();
    expect([r.screenshots, r.attachments, r.errors, r.saves, r.reporterEmail]).toEqual([
      [],
      [],
      [],
      {},
      '',
    ]);
  });

  it('collecte seulement les sauvegardes du jeu', () => {
    localStorage.setItem('heroSkills_v23_p1', '{"a":1}');
    localStorage.setItem('currentProfile_v1', '1');
    localStorage.setItem('borderColor_p1', '#fff');
    localStorage.setItem('autre_site', 'secret');
    expect(collectSaveFiles()).toEqual({
      heroSkills_v23_p1: '{"a":1}',
      currentProfile_v1: '1',
      borderColor_p1: '#fff',
    });
  });

  it('nom de fichier et e-mail prérempli', () => {
    const r = rapport({ screenshots: [{}], errors: [{}, {}] });
    expect(reportFileName(r)).toBe('bug-report-2026-11-29T20-00-00-000Z.json');
    const lien = decodeURIComponent(mailtoLink('equipe@ex.fr', r));
    expect(lien).toMatch(/^mailto:equipe@ex\.fr\?subject=\[CodeWash\] Bug : Le jeu plante/);
    expect(lien).toContain('Captures : 1');
    expect(lien).toContain('Erreurs : 2');
  });
});

describe('envoi du rapport (#19)', () => {
  const transport = () => ({ fetchImpl: vi.fn(), download: vi.fn(), openUrl: vi.fn() });

  it('sans serveur : téléchargement du rapport complet + e-mail vers le contact', async () => {
    const t = transport();
    const r = rapport();
    const res = await sendBugReport(r, { config: { email: 'equipe@ex.fr', endpoint: '' }, ...t });
    expect(res).toEqual({ method: 'email', fileName: reportFileName(r), email: 'equipe@ex.fr' });
    expect(JSON.parse(t.download.mock.calls[0][1])).toEqual(r);
    expect(t.openUrl.mock.calls[0][0]).toMatch(/^mailto:equipe@ex\.fr/);
    expect(t.fetchImpl).not.toHaveBeenCalled();
  });

  it('avec serveur : envoi JSON et accusé de réception', async () => {
    const t = transport();
    t.fetchImpl.mockResolvedValue({ ok: true, json: async () => ({ id: 'abc123' }) });
    const r = rapport();
    const res = await sendBugReport(r, { config: { endpoint: 'https://srv/bug-reports' }, ...t });
    expect(res).toEqual({ method: 'server', receiptId: 'abc123' });
    const [url, options] = t.fetchImpl.mock.calls[0];
    expect(url).toBe('https://srv/bug-reports');
    expect(options.method).toBe('POST');
    expect(JSON.parse(options.body)).toEqual(r);
  });

  it('serveur en erreur ou sans accusé : le joueur est prévenu', async () => {
    const t = transport();
    const config = { endpoint: 'https://srv/bug-reports' };
    t.fetchImpl.mockResolvedValueOnce({ ok: false, status: 500 });
    await expect(sendBugReport(rapport(), { config, ...t })).rejects.toThrow('HTTP 500');
    t.fetchImpl.mockResolvedValueOnce({ ok: true, json: async () => ({}) });
    await expect(sendBugReport(rapport(), { config, ...t })).rejects.toMatchObject({
      code: 'noReceipt',
    });
  });
});

describe('fichiers joints (#19)', () => {
  it('lit un fichier en data URL', async () => {
    const file = new File(['bonjour'], 'note.txt', { type: 'text/plain' });
    const lu = await readFileAsDataUrl(file);
    expect(lu).toMatchObject({ name: 'note.txt', type: 'text/plain', size: 7 });
    expect(lu.data).toMatch(/^data:text\/plain/);
  });

  it('erreur de lecture : promesse rejetée', async () => {
    const original = globalThis.FileReader;
    globalThis.FileReader = class {
      readAsDataURL() {
        this.error = new Error('illisible');
        this.onerror();
      }
    };
    await expect(readFileAsDataUrl(new File(['x'], 'x'))).rejects.toThrow('illisible');
    globalThis.FileReader = original;
  });

  it('téléchargement : crée un lien et le clique', () => {
    URL.createObjectURL = vi.fn(() => 'blob:1');
    URL.revokeObjectURL = vi.fn();
    const clic = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    downloadText('r.json', '{}');
    expect(clic).toHaveBeenCalled();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:1');
  });
});
