// Pure rules for the typed answers of the Math and Writing challenges.

export const sanitizeAnswer = (mode, raw) =>
  mode === 'math' ? raw.replace(/[^0-9-]/g, '') : raw.toUpperCase().replace(/\s/g, '');

export const expectedAnswer = (mode, answer) =>
  mode === 'math' ? String(answer) : String(answer ?? '').replace(/\s/g, '');

// 'correct' when it matches, 'wrong' when full length but different, otherwise 'pending'.
export const evaluateAnswer = (value, expected) => {
  if (value === expected) return 'correct';
  if (value.length === expected.length) return 'wrong';
  return 'pending';
};

// Slots shown under the input: a gap for each space, otherwise the index of the typed letter.
export const answerSlots = (mode, answer) => {
  const text = String(answer ?? '');
  if (mode === 'math') return text.split('').map((_, i) => ({ key: i, index: i }));
  let index = 0;
  return text
    .split('')
    .map((char, i) => (char === ' ' ? { key: i, space: true } : { key: i, index: index++ }));
};
