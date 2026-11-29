/**
 * Lecture sécurisée du localStorage (D-08).
 *
 * Une sauvegarde corrompue ne doit jamais faire planter le jeu :
 * en cas de problème, on renvoie la valeur par défaut.
 */

/**
 * Lit une valeur JSON dans le localStorage.
 * Renvoie `valeurParDefaut` si la clé est absente ou si le JSON est invalide.
 */
export function readJSON(cle, valeurParDefaut) {
  const brut = localStorage.getItem(cle);
  if (brut === null) return valeurParDefaut;
  try {
    return JSON.parse(brut);
  } catch {
    console.warn(`Sauvegarde corrompue ignorée : ${cle}`);
    return valeurParDefaut;
  }
}

/**
 * Lit le numéro du profil actif (1, 2 ou 3).
 * Toute autre valeur (absente, texte, 0, 7...) renvoie le profil 1.
 */
export function readProfileId(cle) {
  const profil = Number(localStorage.getItem(cle));
  return [1, 2, 3].includes(profil) ? profil : 1;
}

/*
 * D-06 : point d'accès unique à la sauvegarde.
 * Les composants ne touchent plus localStorage directement : ils passent par ces fonctions.
 * Les noms de clés sont inchangés (contrat public : les anciennes sauvegardes restent lisibles).
 */

export const SAVE_KEYS = {
  legacySave: 'heroSkills_v23',
  currentProfile: 'currentProfile_v1',
  profileNames: 'heroProfileNames_v1',
  parentStatus: 'heroParentStatus_v1',
  profileSave: (profileId) => `heroSkills_v23_p${profileId}`,
  border: (profileId) => `borderEffect_p${profileId}`,
  borderColor: (profileId) => `borderColor_p${profileId}`,
};

export const DEFAULT_PROFILE_NAMES = { 1: 'Player 1', 2: 'Player 2', 3: 'Player 3' };
export const DEFAULT_PARENT_STATUS = { 1: false, 2: false, 3: false };

export const readText = (cle) => localStorage.getItem(cle);
export const writeText = (cle, valeur) => localStorage.setItem(cle, String(valeur));
export const writeJSON = (cle, valeur) => localStorage.setItem(cle, JSON.stringify(valeur));
export const removeKey = (cle) => localStorage.removeItem(cle);

/** Sauvegarde brute d'un profil ; le profil 1 retombe sur l'ancienne clé (migration). */
export const readProfileSave = (profileId) =>
  readText(SAVE_KEYS.profileSave(profileId)) ||
  (profileId === 1 ? readText(SAVE_KEYS.legacySave) : null);

/** Enregistre la partie du profil et l'état partagé entre profils. */
export const writeGame = ({ profileId, skills, theme, stats, profileNames, parentStatus }) => {
  writeJSON(SAVE_KEYS.profileSave(profileId), { skills, theme, stats });
  writeText(SAVE_KEYS.currentProfile, profileId);
  writeJSON(SAVE_KEYS.profileNames, profileNames);
  writeJSON(SAVE_KEYS.parentStatus, parentStatus);
};

/** Efface la progression d'un profil et remet son nom et son statut parent par défaut. */
export const resetProfile = (profileId) => {
  removeKey(SAVE_KEYS.profileSave(profileId));
  if (profileId === 1) removeKey(SAVE_KEYS.legacySave);
  const parentStatus = readJSON(SAVE_KEYS.parentStatus, { ...DEFAULT_PARENT_STATUS });
  parentStatus[profileId] = false;
  writeJSON(SAVE_KEYS.parentStatus, parentStatus);
  const profileNames = readJSON(SAVE_KEYS.profileNames, { ...DEFAULT_PROFILE_NAMES });
  profileNames[profileId] = `Player ${profileId}`;
  writeJSON(SAVE_KEYS.profileNames, profileNames);
};
