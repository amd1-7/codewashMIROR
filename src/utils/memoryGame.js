import { FRIENDLY_MOBS, DIFFICULTY_CONTENT } from '../constants/gameData';
import { getThemeImage } from './themeAssets';
import { random as rngRandom } from './rng';

export const getMemoryConfig = (difficulty) => {
  const config = DIFFICULTY_CONTENT.memory[difficulty] || DIFFICULTY_CONTENT.memory[1];
  return { pairs: config.pairs || 3, gridCols: config.gridCols || 4 };
};

export const buildMemoryDeck = (pairs, themeData, random = rngRandom) => {
  const shuffledMobs = [...Object.keys(FRIENDLY_MOBS)].sort(() => random() - 0.5);
  // Une paire = une image : deux animaux qui auraient la même image dans un thème ne forment pas
  // deux paires différentes (sinon le joueur verrait 4 cartes identiques qui ne vont pas ensemble).
  const seen = new Set();
  const selected = [];
  for (const mobKey of shuffledMobs) {
    const img = getThemeImage(themeData, 'friendly', mobKey);
    if (seen.has(img)) continue;
    seen.add(img);
    selected.push({ color: mobKey, img });
    if (selected.length === pairs) break;
  }
  const deck = [...selected, ...selected].sort(() => random() - 0.5);
  return deck.map((card, i) => ({ id: i, ...card }));
};
