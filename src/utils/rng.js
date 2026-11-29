// Single entry point for randomness and time (D-20).
// The game code never calls Math.random() or Date.now() directly: it asks this module.
// Tests (or a replay/debug mode) can plug in a fixed source with setRandomSource / setClock.

const defaultRandom = () => Math.random();
const defaultClock = () => Date.now();

let randomSource = defaultRandom;
let clockSource = defaultClock;

export const random = () => randomSource();

export const setRandomSource = (fn) => {
  randomSource = typeof fn === 'function' ? fn : defaultRandom;
};

export const randomIndex = (length) => Math.floor(random() * length);

export const pickRandom = (list) => list[randomIndex(list.length)];

// Deterministic generator (mulberry32): same seed = same sequence of numbers.
export const seededRandom = (seed) => {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

export const now = () => clockSource();

export const setClock = (fn) => {
  clockSource = typeof fn === 'function' ? fn : defaultClock;
};

export const todayISO = () => new Date(now()).toISOString().split('T')[0];
