/**
 * Préchargement des images (mission Performance #17).
 *
 * Charge une liste d'images et signale l'avancement en pourcentage.
 * Une image en erreur compte quand même comme « traitée » :
 * une image manquante ne doit jamais bloquer le démarrage du jeu.
 */

/**
 * @param {string[]} urls          Images à charger (les doublons sont ignorés)
 * @param {(pourcentage: number) => void} onProgress  Appelée à chaque image traitée (0 à 100)
 * @param {typeof Image} ImageCtor  Constructeur d'image (remplaçable dans les tests)
 * @returns {Promise<void>} Résolue quand toutes les images sont traitées
 */
export function preloadImages(urls, onProgress = () => {}, ImageCtor = Image) {
  const uniques = [...new Set(urls)];
  if (uniques.length === 0) {
    onProgress(100);
    return Promise.resolve();
  }

  let traitees = 0;
  return new Promise((resolve) => {
    const uneDePlus = () => {
      traitees += 1;
      onProgress(Math.round((traitees / uniques.length) * 100));
      if (traitees === uniques.length) resolve();
    };

    uniques.forEach((url) => {
      const image = new ImageCtor();
      image.onload = uneDePlus;
      image.onerror = uneDePlus;
      image.src = url;
    });
  });
}
