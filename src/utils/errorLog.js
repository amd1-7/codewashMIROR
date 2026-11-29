// Journal des erreurs du jeu, joint aux rapports de bug (mission #19).
// Garde les 50 dernières erreurs : console.error, erreurs JavaScript et promesses rejetées.
import { now } from './rng';

const MAX_ENTRIES = 50;
let entries = [];
let installed = false;

const toText = (value) => {
  if (value instanceof Error) return `${value.name}: ${value.message}`;
  if (typeof value === 'string') return value;
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
};

export const recordError = (source, ...values) => {
  entries.push({
    at: new Date(now()).toISOString(),
    source,
    message: values.map(toText).join(' ').slice(0, 2000),
  });
  if (entries.length > MAX_ENTRIES) entries = entries.slice(-MAX_ENTRIES);
};

export const getErrorLog = () => [...entries];

export const clearErrorLog = () => {
  entries = [];
};

export const installErrorCapture = (target = window, logger = console) => {
  if (installed) return;
  installed = true;
  const original = logger.error.bind(logger);
  logger.error = (...args) => {
    recordError('console.error', ...args);
    original(...args);
  };
  target.addEventListener('error', (e) => recordError('window.error', e.error || e.message));
  target.addEventListener('unhandledrejection', (e) => recordError('promise', e.reason));
};
