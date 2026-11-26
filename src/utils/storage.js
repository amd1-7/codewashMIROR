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
