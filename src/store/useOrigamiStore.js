import { create } from 'zustand';
import { craneModel } from '../data/craneModel.js';

/** Duration of a single fold transition in milliseconds. */
export const TRANSITION_MS = 800;

/** @typedef {import('../types/origami.js').PlaybackMode} PlaybackMode */

/**
 * @typedef {Object} OrigamiStore
 * @property {import('../types/origami.js').OrigamiModel} model
 * @property {number} currentStep
 * @property {number} transitionProgress - 0..1 within current transition
 * @property {PlaybackMode} playbackMode
 * @property {'forward' | 'backward' | null} transitionDirection
 * @property {boolean} isPlaying
 * @property {number} maxVisitedStep
 * @property {(step: number) => void} goToStep
 * @property {() => void} nextStep
 * @property {() => void} previousStep
 * @property {(t: number) => void} setTransitionProgress
 * @property {() => void} togglePlay
 * @property {() => void} startScrub
 * @property {() => void} endScrub
 */

/** @type {import('zustand').UseBoundStore<import('zustand').StoreApi<OrigamiStore>>} */
export const useOrigamiStore = create((set, get) => ({
  model: craneModel,
  currentStep: 0,
  transitionProgress: 0,
  playbackMode: 'idle',
  transitionDirection: null,
  isPlaying: false,
  maxVisitedStep: 0,

  goToStep: (targetStep) => {
    const { model, currentStep, maxVisitedStep } = get();
    const clamped = Math.max(0, Math.min(targetStep, model.steps.length - 1));

    if (clamped > maxVisitedStep) return;

    if (clamped === currentStep) {
      set({
        transitionProgress: clamped === 0 ? 0 : 1,
        playbackMode: 'idle',
        transitionDirection: null,
        isPlaying: false,
      });
      return;
    }

    set({
      currentStep: clamped,
      transitionProgress: clamped === 0 ? 0 : 1,
      playbackMode: 'idle',
      transitionDirection: null,
      isPlaying: false,
    });
  },

  nextStep: () => {
    const { model, currentStep, maxVisitedStep } = get();
    if (currentStep >= model.steps.length - 1) return;

    const next = currentStep + 1;
    set({
      currentStep: next,
      transitionProgress: 0,
      playbackMode: 'transitioning',
      transitionDirection: 'forward',
      isPlaying: true,
      maxVisitedStep: Math.max(maxVisitedStep, next),
    });
  },

  previousStep: () => {
    const { currentStep } = get();
    if (currentStep <= 0) return;

    set({
      currentStep: currentStep - 1,
      transitionProgress: 0,
      playbackMode: 'transitioning',
      transitionDirection: 'backward',
      isPlaying: true,
    });
  },

  setTransitionProgress: (t) => {
    set({
      transitionProgress: Math.max(0, Math.min(1, t)),
    });
  },

  togglePlay: () => {
    const { isPlaying, currentStep, model } = get();

    if (currentStep === 0) return;

    if (isPlaying) {
      set({ isPlaying: false, playbackMode: 'idle' });
      return;
    }

    // Replay the current step's fold transition from the start
    set({
      isPlaying: true,
      playbackMode: 'transitioning',
      transitionDirection: 'forward',
      transitionProgress: 0,
    });
  },

  startScrub: () => {
    const { currentStep } = get();
    if (currentStep === 0) return;
    set({
      playbackMode: 'scrubbing',
      isPlaying: false,
      transitionDirection: 'forward',
    });
  },

  endScrub: () => {
    set({ playbackMode: 'idle' });
  },
}));
