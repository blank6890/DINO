import { useRef, useMemo, useEffect } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useOrigamiStore, TRANSITION_MS } from '../store/useOrigamiStore.js';
import { lerpPositions } from '../utils/interpolate.js';
import { easeInOutCubic } from '../utils/easing.js';

/**
 * Resolves source/target position buffers for the active fold transition.
 * Forward step N: lerp steps[N-1] → steps[N]
 * Backward step N: lerp steps[N+1] → steps[N]
 */
function resolveTransitionEndpoints(model, currentStep, direction) {
  if (currentStep === 0) {
    return { from: model.steps[0].positions, to: model.steps[0].positions };
  }

  if (direction === 'backward') {
    return {
      from: model.steps[currentStep + 1].positions,
      to: model.steps[currentStep].positions,
    };
  }

  return {
    from: model.steps[currentStep - 1].positions,
    to: model.steps[currentStep].positions,
  };
}

/**
 * Drives fold animation each frame:
 * - transitioning + playing: auto-advance progress (~800ms ease-in-out)
 * - scrubbing / idle with progress: manual slider control
 * - idle at settled step: mesh locked to target shape
 */
export function useFoldAnimation() {
  const positionsRef = useRef(null);

  const model = useOrigamiStore((s) => s.model);
  const currentStep = useOrigamiStore((s) => s.currentStep);
  const transitionProgress = useOrigamiStore((s) => s.transitionProgress);
  const playbackMode = useOrigamiStore((s) => s.playbackMode);
  const transitionDirection = useOrigamiStore((s) => s.transitionDirection);
  const isPlaying = useOrigamiStore((s) => s.isPlaying);
  const setTransitionProgress = useOrigamiStore((s) => s.setTransitionProgress);

  const { from, to } = useMemo(
    () => resolveTransitionEndpoints(model, currentStep, transitionDirection),
    [model, currentStep, transitionDirection],
  );

  if (!positionsRef.current) {
    positionsRef.current = new Float32Array(model.steps[0].positions);
  }

  // Snap mesh when step changes while idle (e.g. step list jump)
  useEffect(() => {
    if (playbackMode === 'idle' && positionsRef.current) {
      positionsRef.current.set(model.steps[currentStep].positions);
    }
  }, [currentStep, playbackMode, model]);

  useFrame((_state, delta) => {
    const positions = positionsRef.current;

    if (currentStep === 0 && playbackMode === 'idle') {
      positions.set(model.steps[0].positions);
      return;
    }

    let t = transitionProgress;

    if (playbackMode === 'transitioning' && isPlaying) {
      const increment = (delta * 1000) / TRANSITION_MS;
      t = Math.min(1, transitionProgress + increment);
      setTransitionProgress(t);

      if (t >= 1) {
        useOrigamiStore.setState({
          isPlaying: false,
          playbackMode: 'idle',
          transitionDirection: null,
          transitionProgress: 1,
        });
      }
    }

    const eased = easeInOutCubic(t);
    lerpPositions(from, to, eased, positions);
  });

  return { positionsRef };
}

/** Builds a BufferGeometry from shared indices + animated positions. */
export function usePaperGeometry(positionsRef, indices) {
  return useMemo(() => {
    const geometry = new THREE.BufferGeometry();
    geometry.setIndex(indices);
    geometry.setAttribute(
      'position',
      new THREE.BufferAttribute(new Float32Array(positionsRef.current.length), 3),
    );
    geometry.computeVertexNormals();
    return geometry;
  }, [indices, positionsRef]);
}

/** Syncs the mutable position ref into the BufferAttribute each frame. */
export function useSyncPositions(geometry, positionsRef) {
  useFrame(() => {
    if (!geometry) return;
    const attr = geometry.attributes.position;
    attr.array.set(positionsRef.current);
    attr.needsUpdate = true;
    geometry.computeVertexNormals();
  });
}
