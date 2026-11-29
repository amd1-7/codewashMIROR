import { DIFFICULTY_CONTENT, BASE_ASSETS } from '../constants/gameData';
import { random as rngRandom } from './rng';

export const MAX_TEMPO_DELAY = 800;
export const MIN_TEMPO_DELAY = 200;

export const AXOLOTL_NOTE_MAP = {
  Pink: 'c4',
  Cyan: 'd4',
  Gold: 'e4',
  Brown: 'f4',
  Blue: 'g4',
  Red: 'a4',
  Green: 'b4',
  Black: 'g5',
};

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const lerp = (start, end, t) => start + (end - start) * clamp(t, 0, 1);

// Tempo of the sequence: faster with difficulty and with each completed round.
export const getTempoDelays = (completedRounds, difficulty) => {
  const round = completedRounds + 1;
  const startingDelay = lerp(MAX_TEMPO_DELAY, MIN_TEMPO_DELAY, (difficulty - 1) / 6);
  const maxRunwayRounds = lerp(10, 1, (difficulty - 1) / 6);
  const runwayProgress = maxRunwayRounds > 1 ? (round - 1) / (maxRunwayRounds - 1) : 1;
  const rawOnDelay = lerp(startingDelay, MIN_TEMPO_DELAY, runwayProgress);
  const onDelay = clamp(rawOnDelay, MIN_TEMPO_DELAY, MAX_TEMPO_DELAY);
  const offDelay = Math.max(100, Math.round(onDelay * 0.35));
  return { onDelay, offDelay };
};

export const getPatternConfig = (difficulty) => {
  const config = DIFFICULTY_CONTENT.patterns[difficulty] || DIFFICULTY_CONTENT.patterns[1];
  const allColors = Object.keys(BASE_ASSETS.axolotls);
  const count = Math.min(config.axolotlCount || 2, allColors.length);
  return { colors: allColors.slice(0, count), resetSequence: config.resetSequence || false };
};

const pickColor = (colors, random) => colors[Math.floor(random() * colors.length)];

// Next sequence after a completed round: one more color, or a brand new sequence (difficulty 7).
export const nextSequence = (sequence, colors, resetSequence, random = rngRandom) => {
  if (resetSequence) {
    return Array.from({ length: sequence.length + 1 }, () => pickColor(colors, random));
  }
  return [...sequence, pickColor(colors, random)];
};

export const firstSequence = (colors, random = rngRandom) => [pickColor(colors, random)];

// Damage grows with each completed round.
export const roundDamage = (rounds) => Math.round(rounds * 1.5);
