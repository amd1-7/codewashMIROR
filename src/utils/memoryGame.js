import { FRIENDLY_MOBS, DIFFICULTY_CONTENT } from '../constants/gameData';
import { getThemeImage } from './themeAssets';
import { random as rngRandom } from './rng';

export const getMemoryConfig = (difficulty) => {
  const config = DIFFICULTY_CONTENT.memory[difficulty] || DIFFICULTY_CONTENT.memory[1];
  return { pairs: config.pairs || 3, gridCols: config.gridCols || 4 };
};

export const buildMemoryDeck = (pairs, themeData, random = rngRandom) => {
  const shuffledMobs = [...Object.keys(FRIENDLY_MOBS)].sort(() => random() - 0.5);
  const selectedMobs = shuffledMobs.slice(0, pairs);
  const deck = [...selectedMobs, ...selectedMobs].sort(() => random() - 0.5);
  return deck.map((mobKey, i) => ({
    id: i,
    color: mobKey,
    img: getThemeImage(themeData, 'friendly', mobKey),
  }));
};
