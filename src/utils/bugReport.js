// Mission #19 : construction et envoi d'un rapport de bug complet.
// Logique pure + transports injectables (fetch, téléchargement, e-mail) pour être testée.
import { now } from './rng';

const BUG_REPORT_VERSION = 1;
export const MIN_DESCRIPTION_LENGTH = 10;

// Toutes les clés de sauvegarde du jeu (profils, noms, cosmétiques, langue, phantom...).
const SAVE_KEY_PATTERN =
  /^(heroSkills|currentProfile|heroProfileNames|heroParentStatus|borderEffect|borderColor|phantom|language|lang)/i;

export const collectSaveFiles = (storage = localStorage) => {
  const saves = {};
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (SAVE_KEY_PATTERN.test(key)) saves[key] = storage.getItem(key);
  }
  return saves;
};

// Renvoie la liste des problèmes ('description', 'email') ; le texte est traduit par l'interface.
export const validateReport = ({ description, reporterEmail }) => {
  const errors = [];
  if (!description || description.trim().length < MIN_DESCRIPTION_LENGTH) {
    errors.push('description');
  }
  if (reporterEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(reporterEmail)) {
    errors.push('email');
  }
  return errors;
};

export const buildBugReport = ({
  description,
  reporterEmail = '',
  screenshots = [],
  attachments = [],
  saves = {},
  errors = [],
  context = {},
}) => ({
  version: BUG_REPORT_VERSION,
  createdAt: new Date(now()).toISOString(),
  description: description.trim(),
  reporterEmail,
  context: {
    userAgent: typeof navigator === 'undefined' ? 'inconnu' : navigator.userAgent,
    url: typeof location === 'undefined' ? '' : location.href,
    ...context,
  },
  screenshots,
  attachments,
  saves,
  errors,
});

export const reportFileName = (report) =>
  `bug-report-${report.createdAt.replace(/[:.]/g, '-')}.json`;

export const mailtoLink = (email, report) => {
  const subject = `[CodeWash] Bug : ${report.description.slice(0, 60)}`;
  const body = [
    report.description,
    '',
    `Date : ${report.createdAt}`,
    `Navigateur : ${report.context.userAgent}`,
    `Captures : ${report.screenshots.length} | Fichiers : ${report.attachments.length} | Sauvegardes : ${Object.keys(report.saves).length} | Erreurs : ${report.errors.length}`,
    '',
    `Le rapport complet (${reportFileName(report)}) vient d'être téléchargé : merci de le joindre à cet e-mail.`,
  ].join('\n');
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
};

// Envoi : au serveur s'il est configuré (accusé de réception = identifiant renvoyé),
// sinon téléchargement du rapport complet + e-mail prérempli vers le contact.
export const sendBugReport = async (report, { config, fetchImpl, download, openUrl }) => {
  if (config.endpoint) {
    const response = await fetchImpl(config.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(report),
    });
    if (!response.ok)
      throw Object.assign(new Error(`HTTP ${response.status}`), { code: 'refused' });
    const receipt = await response.json();
    if (!receipt?.id) throw Object.assign(new Error('no receipt'), { code: 'noReceipt' });
    return { method: 'server', receiptId: receipt.id };
  }
  const fileName = reportFileName(report);
  download(fileName, JSON.stringify(report, null, 2));
  openUrl(mailtoLink(config.email, report));
  return { method: 'email', fileName, email: config.email };
};

// Lecture des fichiers choisis par le joueur (captures d'écran, fichiers du jeu).
export const readFileAsDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () =>
      resolve({ name: file.name, type: file.type, size: file.size, data: reader.result });
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });

export const downloadText = (fileName, text) => {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
};
