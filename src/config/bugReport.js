// Mission #19 : à qui envoyer les rapports de bug.
// À configurer sans toucher au code, dans un fichier .env à la racine du projet :
//   VITE_BUG_REPORT_EMAIL=equipe@exemple.com
//   VITE_BUG_REPORT_ENDPOINT=https://mon-serveur/bug-reports
// Sans adresse de serveur, le rapport est téléchargé et un e-mail prérempli s'ouvre vers le contact.
const env = import.meta.env ?? {};

export const BUG_REPORT_CONFIG = {
  email: env.VITE_BUG_REPORT_EMAIL || 'codewash.bugs@example.com',
  endpoint: env.VITE_BUG_REPORT_ENDPOINT || '',
  maxScreenshots: 5,
  maxFileSizeMb: 5,
};
