import React, { useState } from 'react';
import { BUG_REPORT_CONFIG } from '../../config/bugReport';
import {
  buildBugReport,
  collectSaveFiles,
  downloadText,
  readFileAsDataUrl,
  sendBugReport,
  validateReport,
} from '../../utils/bugReport';
import { getErrorLog } from '../../utils/errorLog';

const defaultTransport = {
  fetchImpl: (...args) => fetch(...args),
  download: downloadText,
  openUrl: (url) => window.open(url, '_blank'),
};

const tooBig = (file, maxMb) => file.size > maxMb * 1024 * 1024;

// Mission #19 : rapport de bug complet (description, captures, fichiers, sauvegardes, erreurs).
const BugReportModal = ({
  isOpen,
  onClose,
  config = BUG_REPORT_CONFIG,
  transport = defaultTransport,
  context = {},
}) => {
  const [description, setDescription] = useState('');
  const [reporterEmail, setReporterEmail] = useState('');
  const [screenshots, setScreenshots] = useState([]);
  const [attachments, setAttachments] = useState([]);
  const [includeSaves, setIncludeSaves] = useState(true);
  const [includeErrors, setIncludeErrors] = useState(true);
  const [status, setStatus] = useState({ state: 'idle', message: '' });

  if (!isOpen) return null;

  const addFiles = async (event, setter, limit) => {
    const files = [...event.target.files].slice(0, limit);
    const rejected = files.filter((f) => tooBig(f, config.maxFileSizeMb));
    const accepted = await Promise.all(
      files.filter((f) => !tooBig(f, config.maxFileSizeMb)).map(readFileAsDataUrl),
    );
    setter((previous) => [...previous, ...accepted].slice(0, limit));
    if (rejected.length) {
      setStatus({
        state: 'error',
        message: `Fichier trop gros (max ${config.maxFileSizeMb} Mo) : ${rejected.map((f) => f.name).join(', ')}`,
      });
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    const problems = validateReport({ description, reporterEmail });
    if (problems.length) return setStatus({ state: 'error', message: problems.join(' ') });
    setStatus({ state: 'sending', message: 'Envoi en cours…' });
    const report = buildBugReport({
      description,
      reporterEmail,
      screenshots,
      attachments,
      saves: includeSaves ? collectSaveFiles() : {},
      errors: includeErrors ? getErrorLog() : [],
      context,
    });
    try {
      const result = await sendBugReport(report, { config, ...transport });
      setStatus({
        state: 'sent',
        message:
          result.method === 'server'
            ? `Rapport reçu par l'équipe (n° ${result.receiptId}). Merci !`
            : `Rapport ${result.fileName} téléchargé : joins-le à l'e-mail ouvert vers ${result.email}.`,
      });
    } catch (error) {
      setStatus({ state: 'error', message: error.message });
    }
  };

  const fieldClass = 'w-full bg-stone-800 border-2 border-stone-600 rounded p-2 text-white';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose}></div>
      <form
        onSubmit={submit}
        data-testid="bug-report-form"
        className="relative bg-stone-900 border-4 border-stone-600 rounded-2xl p-6 w-full max-w-lg mx-4 shadow-2xl flex flex-col gap-3 text-stone-300 max-h-[90vh] overflow-y-auto"
      >
        <h2 className="text-3xl font-bold text-slate-300 uppercase tracking-wider text-center">
          Discovered a bug?
        </h2>
        <p className="text-sm text-stone-400 text-center">Contact : {config.email}</p>

        <label className="flex flex-col gap-1">
          What happened?
          <textarea
            data-testid="bug-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            className={fieldClass}
            placeholder="Describe what you did and what went wrong"
          />
        </label>

        <label className="flex flex-col gap-1">
          Your e-mail (optional)
          <input
            data-testid="bug-email"
            type="email"
            value={reporterEmail}
            onChange={(e) => setReporterEmail(e.target.value)}
            className={fieldClass}
          />
        </label>

        <label className="flex flex-col gap-1">
          Screenshots ({screenshots.length}/{config.maxScreenshots})
          <input
            data-testid="bug-screenshots"
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => addFiles(e, setScreenshots, config.maxScreenshots)}
          />
        </label>

        <label className="flex flex-col gap-1">
          Other files ({attachments.length})
          <input
            data-testid="bug-attachments"
            type="file"
            multiple
            onChange={(e) => addFiles(e, setAttachments, 10)}
          />
        </label>

        <label className="flex items-center gap-2">
          <input
            data-testid="bug-include-saves"
            type="checkbox"
            checked={includeSaves}
            onChange={(e) => setIncludeSaves(e.target.checked)}
          />
          Include my game save files
        </label>
        <label className="flex items-center gap-2">
          <input
            data-testid="bug-include-errors"
            type="checkbox"
            checked={includeErrors}
            onChange={(e) => setIncludeErrors(e.target.checked)}
          />
          Include the error log ({getErrorLog().length})
        </label>

        {status.message && (
          <p
            data-testid="bug-status"
            className={status.state === 'error' ? 'text-red-400' : 'text-green-400'}
          >
            {status.message}
          </p>
        )}

        <div className="flex gap-3 justify-end">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded bg-stone-700">
            Close
          </button>
          <button
            type="submit"
            disabled={status.state === 'sending'}
            className="px-4 py-2 rounded bg-red-600 text-white font-bold"
          >
            Send report
          </button>
        </div>
      </form>
    </div>
  );
};

export default BugReportModal;
