import { BASE_ASSETS } from '../constants/gameData';
import { getThemeImage } from './themeAssets';

// Level tiers: from level N, the card uses this text color and border.
const LEVEL_TIERS = [
  { level: 160, text: 'text-rainbow', border: 'border-netherite' },
  { level: 140, text: 'text-gray-500', border: 'border-netherite' },
  { level: 120, text: 'text-cyan-300', border: 'border-diamond' },
  { level: 100, text: 'text-emerald-400', border: 'border-emerald' },
  { level: 80, text: 'text-gray-200', border: 'border-iron' },
  { level: 60, text: 'text-yellow-400', border: 'border-gold' },
  { level: 40, text: 'text-stone-400', border: 'border-stone' },
  { level: 20, text: 'text-amber-700', border: 'border-wood' },
];

export const getLevelStyle = (level) => {
  const tier = LEVEL_TIERS.find((t) => level >= t.level);
  return tier
    ? { levelTextColor: tier.text, borderClass: tier.border }
    : { levelTextColor: 'text-white', borderClass: 'border-stone-500' };
};

const GOLD = '#FFD700';

export const getBorderEffect = (isCenter, selectedBorder, borderColor) => {
  if (!isCenter || !selectedBorder) return { effectClass: '', style: {} };
  if (selectedBorder === 'solid' || selectedBorder === 'solid-picker') {
    const color = selectedBorder === 'solid' ? GOLD : borderColor || GOLD;
    return {
      effectClass: '',
      style: { borderColor: color, boxShadow: `0 0 20px ${color}, 0 0 40px ${color}` },
    };
  }
  const usesColor = selectedBorder === 'gradient' || selectedBorder === 'sparkle';
  return {
    effectClass: `border-effect-${selectedBorder}`,
    style: usesColor ? { '--border-color': borderColor || GOLD } : {},
  };
};

const darkenColor = (hex) => {
  const channel = (start) => Math.max(0, parseInt(hex.slice(start, start + 2), 16) - 40);
  return `#${[1, 3, 5].map((s) => channel(s).toString(16).padStart(2, '0')).join('')}`;
};

export const getButtonStyle = (colorStyle) => {
  const colors = colorStyle?.background?.match(/#([a-fA-F0-9]{6})/g);
  if (!colors || colors.length < 2) {
    return {
      background: 'linear-gradient(to bottom, #7e22ce, #581c87)',
      boxShadow: '0 6px 0 #581c87',
      borderColor: '#a855f7',
    };
  }
  const [fromColor, toColor] = colors;
  return {
    background: `linear-gradient(to bottom, ${fromColor}, ${toColor})`,
    boxShadow: `0 6px 0 ${darkenColor(toColor)}`,
    borderColor: fromColor,
  };
};

// Image and name of the enemy shown on the card, with the original fallbacks.
export const getMobDisplay = (skillId, mobName, themeData) => {
  if (skillId === 'memory') return { mobSrc: 'assets/skills/farm_icon.png', name: mobName };
  if (skillId === 'cleaning') {
    const mobSrc =
      getThemeImage(themeData, 'chests', mobName) ||
      getThemeImage(themeData, 'mobs', mobName) ||
      BASE_ASSETS.axolotls.Pink;
    return { mobSrc, name: mobName };
  }
  const mobSrc = getThemeImage(themeData, 'mobs', mobName);
  if (mobSrc) return { mobSrc, name: mobName };
  return {
    mobSrc: getThemeImage(themeData, 'mobs', 'Zombie') || BASE_ASSETS.axolotls.Pink,
    name: 'Zombie',
  };
};
