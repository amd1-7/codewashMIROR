import React, { useRef, useState } from 'react';
import { BASE_ASSETS } from '../../../constants/gameData';
import { getSfxVolume } from '../../../utils/soundManager';
import {
  sanitizeAnswer,
  expectedAnswer,
  evaluateAnswer,
  answerSlots,
} from '../../../utils/answerInput';

const playMismatch = () => {
  const audio = new Audio(BASE_ASSETS.audio.mismatch);
  audio.volume = getSfxVolume();
  audio.play().catch(() => {});
};

const slotClass = (mode, isLong, isWrong, filled) => {
  const size = mode === 'writing' && isLong ? 'w-7 h-9 text-lg' : 'w-10 h-12 text-2xl';
  const state = isWrong
    ? 'border-red-500 bg-red-900/30'
    : filled
      ? 'border-green-500'
      : 'border-gray-600';
  return `${size} border-b-4 flex items-center justify-center font-mono font-bold text-white bg-black/20 rounded-t ${state}`;
};

// Hidden input + visible letter boxes, shared by the Math and Writing challenges.
const AnswerInput = ({ mode, answer, onSubmit }) => {
  const [value, setValue] = useState('');
  const [isWrong, setIsWrong] = useState(false);
  const inputRef = useRef(null);
  const expected = expectedAnswer(mode, answer);
  const isLong = expected.length > 6;

  const handleChange = (e) => {
    const val = sanitizeAnswer(mode, e.target.value);
    setValue(val);
    const result = evaluateAnswer(val, expected);
    if (result === 'correct') {
      onSubmit(val);
      setValue('');
    } else if (result === 'wrong') {
      setIsWrong(true);
      playMismatch();
      if (mode === 'math') onSubmit('WRONG');
      setTimeout(() => {
        setIsWrong(false);
        setValue('');
        setTimeout(() => inputRef.current?.focus(), 10);
      }, 500);
    }
  };

  return (
    <div className="relative w-full flex justify-center">
      <input
        ref={inputRef}
        type="text"
        data-testid={`${mode}-input`}
        {...(mode === 'math' ? { inputMode: 'numeric', pattern: '[0-9]*' } : {})}
        value={value}
        onChange={handleChange}
        className="absolute inset-0 opacity-0 cursor-pointer"
        autoFocus
        maxLength={expected.length}
        disabled={isWrong}
      />
      <div
        className={`flex ${mode === 'math' ? 'gap-2' : 'gap-1 flex-wrap justify-center'} ${isWrong ? 'animate-shake' : ''}`}
      >
        {answerSlots(mode, answer).map((slot) =>
          slot.space ? (
            <div key={slot.key} className={isLong ? 'w-7' : 'w-10'}></div>
          ) : (
            <div
              key={slot.key}
              className={slotClass(mode, isLong, isWrong, slot.index < value.length)}
            >
              {value[slot.index] || ''}
            </div>
          ),
        )}
      </div>
    </div>
  );
};

export default AnswerInput;
