import React, { useState } from 'react';
import SafeImage from '../../ui/SafeImage';
import { BASE_ASSETS } from '../../../constants/gameData';
import { getMemoryConfig, buildMemoryDeck } from '../../../utils/memoryGame';
import { playClick, getSfxVolume } from '../../../utils/soundManager';
import { random as rngRandom } from '../../../utils/rng';

const playSound = (path) => {
  const audio = new Audio(path);
  audio.volume = getSfxVolume();
  audio.play().catch(() => {});
};

const MemoryGame = ({ difficulty, themeData, onWin, random = rngRandom }) => {
  const { pairs, gridCols } = getMemoryConfig(difficulty);
  const [cards] = useState(() => buildMemoryDeck(pairs, themeData, random));
  const [flippedIndices, setFlippedIndices] = useState([]);
  const [matchedPairs, setMatchedPairs] = useState([]);
  const [isProcessingMatch, setIsProcessingMatch] = useState(false);
  const [mismatchShake, setMismatchShake] = useState(false);

  const resolvePair = (first, second) => {
    if (cards[first].color === cards[second].color) {
      playSound(BASE_ASSETS.audio.match);
      const newMatched = [...matchedPairs, cards[first].color];
      setMatchedPairs(newMatched);
      setFlippedIndices([]);
      setIsProcessingMatch(false);
      if (newMatched.length === pairs) setTimeout(() => onWin('WIN'), 500);
      return;
    }
    playSound(BASE_ASSETS.audio.mismatch);
    setMismatchShake(true);
    setTimeout(() => {
      setMismatchShake(false);
      setFlippedIndices([]);
      setIsProcessingMatch(false);
    }, 500);
  };

  const handleCardClick = (index) => {
    if (
      isProcessingMatch ||
      flippedIndices.includes(index) ||
      matchedPairs.includes(cards[index].color)
    )
      return;
    const newFlipped = [...flippedIndices, index];
    setFlippedIndices(newFlipped);
    playClick();
    if (newFlipped.length === 2) {
      setIsProcessingMatch(true);
      setTimeout(() => resolvePair(newFlipped[0], newFlipped[1]), 300);
    }
  };

  return (
    <div
      data-testid="memory-grid"
      className={`flex-1 grid gap-2 bg-black/20 p-2 rounded items-center`}
      style={{ gridTemplateColumns: `repeat(${gridCols}, 1fr)` }}
    >
      {cards.map((card, index) => {
        const isFlipped = flippedIndices.includes(index);
        const isMatched = matchedPairs.includes(card.color);
        if (isMatched) return <div key={card.id} className="w-full aspect-[2/3]"></div>;
        return (
          <div
            key={card.id}
            data-testid="memory-card"
            onClick={() => handleCardClick(index)}
            className={`w-full aspect-[2/3] cursor-pointer transition-all duration-300 perspective-1000 relative transform-style-3d ${isFlipped ? 'rotate-y-180' : ''} ${mismatchShake && isFlipped ? 'animate-shake-flipped border-red-500' : ''}`}
          >
            <div
              className="absolute inset-0 backface-hidden w-full h-full"
              style={{ backfaceVisibility: 'hidden' }}
            >
              <SafeImage
                src={themeData.assets.cardBack}
                className="w-full h-full object-cover rounded border border-stone-600"
              />
            </div>
            <div
              className="absolute inset-0 backface-hidden w-full h-full rotate-y-180 bg-slate-800 rounded border border-white/20 flex items-center justify-center"
              style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
            >
              <SafeImage src={card.img} className="theme-img p-1" />
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default MemoryGame;
