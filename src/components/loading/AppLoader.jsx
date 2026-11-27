/**
 * Affiche l'écran de chargement, précharge les images du menu,
 * puis lance le jeu (mission Performance #17).
 */
import { useEffect, useState } from 'react';
import App from '../../App.jsx';
import LoadingScreen from './LoadingScreen.jsx';
import { preloadImages } from '../../utils/preloadImages';
import { CRITICAL_ASSETS } from './criticalAssets';

export default function AppLoader({ assets = CRITICAL_ASSETS }) {
  const [percent, setPercent] = useState(0);
  const [pret, setPret] = useState(false);

  useEffect(() => {
    preloadImages(assets, setPercent).then(() => setPret(true));
  }, [assets]);

  return pret ? <App /> : <LoadingScreen percent={percent} />;
}
