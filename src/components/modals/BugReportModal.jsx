import React, { useState } from 'react';
import { BUG_REPORT_CONFIG } from '../../config/bugReport';
import {
  buildBugReport,
  collectSaveFiles,
  downloadText,
  readFileAsDataUrl,
  sendBugReport,
  validateReport,
  MIN_DESCRIPTION_LENGTH,
} from '../../utils/bugReport';
import { getErrorLog } from '../../utils/errorLog';
import { useTranslation } from '../../i18n/context';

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
  const { t } = useTranslation();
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
        message: t('bugReport.errorTooBig', {
          max: config.maxFileSizeMb,
          files: rejected.map((f) => f.name).join(', '),
        }),
      });
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    const problems = validateReport({ description, reporterEmail });
    if (problems.length) {
      const messages = problems.map((p) =>
        t(p === 'email' ? 'bugReport.errorEmail' : 'bugReport.errorDescription', {
          min: MIN_DESCRIPTION_LENGTH,
        }),
      );
      return setStatus({ state: 'error', message: messages.join(' ') });
    }
    setStatus({ state: 'sending', message: t('bugReport.sending') });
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
            ? t('bugReport.received', { id: result.receiptId })
            : t('bugReport.downloaded', { file: result.fileName, email: result.email }),
      });
    } catch (error) {
      setStatus({
        state: 'error',
        message:
          error.code === 'noReceipt'
            ? t('bugReport.errorNoReceipt')
            : t('bugReport.errorRefused', { detail: error.message }),
      });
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
          {t('bugReport.discoveredABug')}
        </h2>
        <p className="text-sm text-stone-400 text-center">
          {t('bugReport.contact', { email: config.email })}
        </p>

        <label className="flex flex-col gap-1">
          {t('bugReport.whatHappened')}
          <textarea
            data-testid="bug-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            className={fieldClass}
            placeholder={t('bugReport.describeWhatYouDid')}
          />
        </label>

        <label className="flex flex-col gap-1">
          {t('bugReport.yourEMailOptional')}
          <input
            data-testid="bug-email"
            type="email"
            value={reporterEmail}
            onChange={(e) => setReporterEmail(e.target.value)}
            className={fieldClass}
          />
        </label>

        <label className="flex flex-col gap-1">
          {t('bugReport.screenshots', { n: screenshots.length, max: config.maxScreenshots })}
          <input
            data-testid="bug-screenshots"
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => addFiles(e, setScreenshots, config.maxScreenshots)}
          />
        </label>

        <label className="flex flex-col gap-1">
          {t('bugReport.otherFiles', { n: attachments.length })}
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
          {t('bugReport.includeMyGameSave')}
        </label>
        <label className="flex items-center gap-2">
          <input
            data-testid="bug-include-errors"
            type="checkbox"
            checked={includeErrors}
            onChange={(e) => setIncludeErrors(e.target.checked)}
          />
          {t('bugReport.includeTheErrorLog', { n: getErrorLog().length })}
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
            {t('bugReport.close')}
          </button>
          <button
            type="submit"
            disabled={status.state === 'sending'}
            className="px-4 py-2 rounded bg-red-600 text-white font-bold"
          >
            {t('bugReport.sendReport')}
          </button>
        </div>
      </form>
    </div>
  );
};

export default BugReportModal;
