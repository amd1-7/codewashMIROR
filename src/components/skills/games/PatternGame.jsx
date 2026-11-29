import React, { useState, useEffect, useCallback, useMemo } from 'react';
import SafeImage from '../../ui/SafeImage';
import { BASE_ASSETS } from '../../../constants/gameData';
import { playClick, getSfxVolume } from '../../../utils/soundManager';
import {
  AXOLOTL_NOTE_MAP,
  getTempoDelays,
  getPatternConfig,
  nextSequence,
  firstSequence,
  roundDamage,
} from '../../../utils/patternGame';
import { random as rngRandom } from '../../../utils/rng';
import { useTranslation } from '../../../i18n/context';

const playSound = (path, onError) => {
  const audio = new Audio(path);
  audio.volume = getSfxVolume();
  audio.play().catch(onError || (() => {}));
};

const playAxolotlNote = (color) => {
  const noteName = AXOLOTL_NOTE_MAP[color];
  if (!noteName) return playClick();
  playSound(`assets/sounds/axolotl/${noteName}.wav`, () => playClick());
};

const axolotlPosition = (index, total) => {
  const angle = ((index * 360) / total - 90) * (Math.PI / 180);
  const radius = 85;
  return { left: 120 + radius * Math.cos(angle) - 40, top: 120 + radius * Math.sin(angle) - 40 };
};

const PatternGame = ({ difficulty, onHit, random = rngRandom }) => {
  const { t } = useTranslation();
  const { colors, resetSequence } = useMemo(() => getPatternConfig(difficulty), [difficulty]);
  const [sequence, setSequence] = useState([]);
  const [playerIndex, setPlayerIndex] = useState(0);
  const [isShowingSequence, setIsShowingSequence] = useState(false);
  const [completedRounds, setCompletedRounds] = useState(0);
  const [litAxolotl, setLitAxolotl] = useState(null);
  const [gameActive, setGameActive] = useState(false);

  const playSequence = useCallback(
    (seq, rounds) => {
      setIsShowingSequence(true);
      setPlayerIndex(0);
      const { onDelay, offDelay } = getTempoDelays(rounds, difficulty);
      let i = 0;
      const playNext = () => {
        if (i >= seq.length) return setIsShowingSequence(false);
        setLitAxolotl(seq[i]);
        playAxolotlNote(seq[i]);
        setTimeout(() => {
          setLitAxolotl(null);
          i++;
          setTimeout(playNext, offDelay);
        }, onDelay);
      };
      setTimeout(playNext, 500);
    },
    [difficulty],
  );

  const startGame = useCallback(() => {
    const seq = firstSequence(colors, random);
    setSequence(seq);
    setCompletedRounds(0);
    setGameActive(true);
    playSequence(seq, 0);
  }, [colors, random, playSequence]);

  useEffect(() => {
    startGame();
    // Start once when the game appears, like the original battle start.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const completeRound = () => {
    playSound(BASE_ASSETS.audio.match);
    const rounds = completedRounds + 1;
    setCompletedRounds(rounds);
    setTimeout(() => onHit('WIN', roundDamage(rounds)), 300);
    const seq = nextSequence(sequence, colors, resetSequence, random);
    setSequence(seq);
    setPlayerIndex(0);
    setTimeout(() => playSequence(seq, rounds), 800);
  };

  const handleAxolotlClick = (color) => {
    if (isShowingSequence || !gameActive) return;
    playAxolotlNote(color);
    if (color !== sequence[playerIndex]) {
      playSound(BASE_ASSETS.audio.mismatch);
      return setGameActive(false);
    }
    if (playerIndex === sequence.length - 1) return completeRound();
    setPlayerIndex(playerIndex + 1);
  };

  return (
    <div className="w-full flex flex-col items-center gap-1">
      <div className="text-white text-lg font-bold py-1">
        {t('patterns.round')} {completedRounds}{' '}
        {isShowingSequence && (
          <span className="text-yellow-400 animate-pulse">{t('patterns.watch')}</span>
        )}
        {!isShowingSequence && gameActive && (
          <span className="text-green-400">{t('patterns.yourTurn')}</span>
        )}
      </div>
      <div className="relative w-[240px] h-[240px]">
        {colors.map((color, index) => (
          <div
            key={color}
            data-testid={`axolotl-${color}`}
            onClick={() => handleAxolotlClick(color)}
            className={`absolute w-[80px] h-[80px] cursor-pointer transition-all duration-200 rounded-full p-1 ${litAxolotl === color ? 'scale-125 ring-4 ring-yellow-400 brightness-150 z-10' : 'hover:scale-110'} ${isShowingSequence ? 'pointer-events-none' : ''}`}
            style={axolotlPosition(index, colors.length)}
          >
            <SafeImage
              src={BASE_ASSETS.axolotls[color]}
              alt={color}
              className="w-full h-full object-contain drop-shadow-lg"
            />
            <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 text-[10px] text-white bg-black/60 px-1 rounded">
              {color}
            </span>
          </div>
        ))}
      </div>
      {!gameActive && completedRounds > 0 && (
        <div className="flex flex-col items-center gap-3">
          <div className="text-red-400 text-lg font-bold animate-pulse">
            {t('patterns.gameOverRounds')} {completedRounds}
          </div>
          <button
            onClick={startGame}
            className="bg-blue-600 hover:bg-blue-500 text-white text-xl font-bold py-3 px-6 rounded shadow-[0_4px_0_#1e40af] active:shadow-none active:translate-y-[4px] transition-all"
          >
            {t('patterns.retry')}
          </button>
        </div>
      )}
    </div>
  );
};

export default PatternGame;
