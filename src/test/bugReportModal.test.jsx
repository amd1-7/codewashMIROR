import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import BugReportModal from '../components/modals/BugReportModal';
import { recordError, clearErrorLog } from '../utils/errorLog';

const ouvrir = (props = {}) => {
  const transport = { fetchImpl: vi.fn(), download: vi.fn(), openUrl: vi.fn() };
  const config = { email: 'equipe@ex.fr', endpoint: '', maxScreenshots: 2, maxFileSizeMb: 1 };
  render(
    <BugReportModal isOpen onClose={vi.fn()} config={config} transport={transport} {...props} />,
  );
  return { transport, config };
};

describe('fenêtre de rapport de bug (#19)', () => {
  it('fermée : rien n’est affiché', () => {
    render(<BugReportModal isOpen={false} onClose={vi.fn()} />);
    expect(screen.queryByTestId('bug-report-form')).toBeNull();
  });

  it('affiche le contact configuré', () => {
    ouvrir();
    expect(screen.getByText('Contact : equipe@ex.fr')).toBeInTheDocument();
  });

  it('description trop courte : message d’erreur, rien n’est envoyé', async () => {
    const { transport } = ouvrir();
    await userEvent.type(screen.getByTestId('bug-description'), 'court');
    await userEvent.click(screen.getByText('Send report'));
    expect(screen.getByTestId('bug-status').textContent).toContain('au moins');
    expect(transport.download).not.toHaveBeenCalled();
  });

  it('rapport complet : captures, fichiers, sauvegardes et erreurs joints puis envoyés', async () => {
    clearErrorLog();
    recordError('test', 'erreur de test');
    localStorage.setItem('heroSkills_v23_p1', '{"x":1}');
    const { transport } = ouvrir({ context: { theme: 'spy' } });
    await userEvent.type(screen.getByTestId('bug-description'), 'Le Memory ne se termine pas');
    await userEvent.type(screen.getByTestId('bug-email'), 'joueur@mail.fr');
    await userEvent.upload(
      screen.getByTestId('bug-screenshots'),
      new File(['img'], 'ecran.png', { type: 'image/png' }),
    );
    await userEvent.upload(
      screen.getByTestId('bug-attachments'),
      new File(['log'], 'jeu.log', { type: 'text/plain' }),
    );
    await waitFor(() => expect(screen.getByText('Screenshots (1/2)')).toBeInTheDocument());
    await userEvent.click(screen.getByText('Send report'));
    await waitFor(() => expect(transport.download).toHaveBeenCalled());
    const envoye = JSON.parse(transport.download.mock.calls[0][1]);
    expect(envoye.screenshots[0].name).toBe('ecran.png');
    expect(envoye.attachments[0].name).toBe('jeu.log');
    expect(envoye.saves.heroSkills_v23_p1).toBe('{"x":1}');
    expect(envoye.errors[0].message).toBe('erreur de test');
    expect(envoye.reporterEmail).toBe('joueur@mail.fr');
    expect(envoye.context.theme).toBe('spy');
    expect(transport.openUrl.mock.calls[0][0]).toMatch(/^mailto:equipe@ex\.fr/);
    expect(screen.getByTestId('bug-status').textContent).toContain('téléchargé');
  });

  it('le joueur peut exclure sauvegardes et erreurs', async () => {
    recordError('test', 'x');
    localStorage.setItem('heroSkills_v23_p1', '{}');
    const { transport } = ouvrir();
    await userEvent.type(screen.getByTestId('bug-description'), 'Un bug assez long');
    await userEvent.click(screen.getByTestId('bug-include-saves'));
    await userEvent.click(screen.getByTestId('bug-include-errors'));
    await userEvent.click(screen.getByText('Send report'));
    await waitFor(() => expect(transport.download).toHaveBeenCalled());
    const envoye = JSON.parse(transport.download.mock.calls[0][1]);
    expect(envoye.saves).toEqual({});
    expect(envoye.errors).toEqual([]);
  });

  it('fichier trop gros refusé avec un message', async () => {
    ouvrir();
    const gros = new File(['x'], 'enorme.png', { type: 'image/png' });
    Object.defineProperty(gros, 'size', { value: 2 * 1024 * 1024 });
    fireEvent.change(screen.getByTestId('bug-screenshots'), { target: { files: [gros] } });
    await waitFor(() =>
      expect(screen.getByTestId('bug-status').textContent).toContain('trop gros'),
    );
  });

  it('serveur configuré : affiche le numéro d’accusé de réception', async () => {
    const transport = {
      fetchImpl: vi.fn().mockResolvedValue({ ok: true, json: async () => ({ id: 'R42' }) }),
      download: vi.fn(),
      openUrl: vi.fn(),
    };
    render(
      <BugReportModal
        isOpen
        onClose={vi.fn()}
        transport={transport}
        config={{
          email: 'e@x.fr',
          endpoint: 'http://srv/bug-reports',
          maxScreenshots: 5,
          maxFileSizeMb: 5,
        }}
      />,
    );
    await userEvent.type(screen.getByTestId('bug-description'), 'Un bug assez long');
    await userEvent.click(screen.getByText('Send report'));
    await waitFor(() => expect(screen.getByTestId('bug-status').textContent).toContain('n° R42'));
  });

  it('échec du serveur : message d’erreur affiché', async () => {
    const transport = {
      fetchImpl: vi.fn().mockResolvedValue({ ok: false, status: 503 }),
      download: vi.fn(),
      openUrl: vi.fn(),
    };
    render(
      <BugReportModal
        isOpen
        onClose={vi.fn()}
        transport={transport}
        config={{
          email: 'e@x.fr',
          endpoint: 'http://srv/bug-reports',
          maxScreenshots: 5,
          maxFileSizeMb: 5,
        }}
      />,
    );
    await userEvent.type(screen.getByTestId('bug-description'), 'Un bug assez long');
    await userEvent.click(screen.getByText('Send report'));
    await waitFor(() => expect(screen.getByTestId('bug-status').textContent).toContain('HTTP 503'));
  });

  it('transport par défaut : téléchargement + e-mail ; fetch réel si serveur', async () => {
    URL.createObjectURL = vi.fn(() => 'blob:1');
    URL.revokeObjectURL = vi.fn();
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    const ouvrirFenetre = vi.spyOn(window, 'open').mockImplementation(() => null);
    const { unmount } = render(
      <BugReportModal
        isOpen
        onClose={vi.fn()}
        config={{ email: 'e@x.fr', endpoint: '', maxScreenshots: 5, maxFileSizeMb: 5 }}
      />,
    );
    await userEvent.type(screen.getByTestId('bug-description'), 'Un bug assez long');
    await userEvent.click(screen.getByText('Send report'));
    await waitFor(() =>
      expect(ouvrirFenetre).toHaveBeenCalledWith(
        expect.stringMatching(/^mailto:e@x\.fr/),
        '_blank',
      ),
    );
    unmount();
    const faux = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue({ ok: true, json: async () => ({ id: 'F1' }) });
    render(
      <BugReportModal
        isOpen
        onClose={vi.fn()}
        config={{ email: 'e@x.fr', endpoint: 'http://srv/b', maxScreenshots: 5, maxFileSizeMb: 5 }}
      />,
    );
    await userEvent.type(screen.getByTestId('bug-description'), 'Un bug assez long');
    await userEvent.click(screen.getByText('Send report'));
    await waitFor(() => expect(screen.getByTestId('bug-status').textContent).toContain('F1'));
    expect(faux).toHaveBeenCalled();
  });

  it('boutons de fermeture', async () => {
    const onClose = vi.fn();
    render(<BugReportModal isOpen onClose={onClose} />);
    await userEvent.click(screen.getByText('Close'));
    expect(onClose).toHaveBeenCalled();
  });
});
