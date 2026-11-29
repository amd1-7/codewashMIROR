import { beforeEach, afterEach, vi } from 'vitest';
import { cleanup } from '@testing-library/react';
import { setRandomSource, setClock } from '../utils/rng';

/* ------------------------------------------------------------------ */
/* 1. jest-dom                                                         */
/* ------------------------------------------------------------------ */

/*
 Ajoute à `expect` des vérifications sur le DOM,
 */
async function installJestDom() {
  await import('@testing-library/jest-dom/vitest');
}

/* ------------------------------------------------------------------ */
/* 2. localStorage                                                     */
/* ------------------------------------------------------------------ */

/**
Vide le localStorage.
 */
function resetLocalStorage() {
  window.localStorage.clear();
}

/* ------------------------------------------------------------------ */
/* 3. Faux Audio                                                       */
/* ------------------------------------------------------------------ */

/**
Remplace `Audio` par une doublure qui ne joue aucun son.
 */
function installFakeAudio() {
  class FakeAudio {
    constructor(src = '') {
      this.src = src;
      this.volume = 1;
      this.loop = false;
      this.paused = true;
      this.currentTime = 0;
      this.play = vi.fn(() => {
        this.paused = false;
        return Promise.resolve();
      });
      this.pause = vi.fn(() => {
        this.paused = true;
      });
      this.load = vi.fn();
      this.addEventListener = vi.fn();
      this.removeEventListener = vi.fn();
    }
  }

  vi.stubGlobal('Audio', FakeAudio);
}

/* ------------------------------------------------------------------ */
/* 4. Faux webkitSpeechRecognition                                     */
/* ------------------------------------------------------------------ */

/**
Remplace la reconnaissance vocale de Chrome par une doublure.
 */
function installFakeSpeechRecognition() {
  class FakeSpeechRecognition {
    constructor() {
      this.lang = '';
      this.continuous = false;
      this.interimResults = false;
      this.maxAlternatives = 1;
      this.onstart = null;
      this.onresult = null;
      this.onerror = null;
      this.onend = null;
      this.start = vi.fn();
      this.stop = vi.fn();
      this.abort = vi.fn();
    }
  }

  vi.stubGlobal('webkitSpeechRecognition', FakeSpeechRecognition);
  vi.stubGlobal('SpeechRecognition', FakeSpeechRecognition);
}

/* ------------------------------------------------------------------ */
/* Mise en place                                                       */
/* ------------------------------------------------------------------ */

await installJestDom();

beforeEach(() => {
  resetLocalStorage();
  installFakeAudio();
  installFakeSpeechRecognition();
});

afterEach(() => {
  setRandomSource();
  setClock();
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
