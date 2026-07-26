import { useMemo, useRef } from 'react';
import { DoubleSide } from 'three';
import * as THREE from 'three';
import { useOrigamiStore } from '../../store/useOrigamiStore.js';

/**
 * Ghost overlay — shows the TARGET fold shape at low opacity.
 * Visible during an in-progress transition so users see where the fold is heading.
 */
export function GhostMesh() {
  const model = useOrigamiStore((s) => s.model);
  const currentStep = useOrigamiStore((s) => s.currentStep);
  const transitionProgress = useOrigamiStore((s) => s.transitionProgress);
  const playbackMode = useOrigamiStore((s) => s.playbackMode);

  const meshRef = useRef(null);

  const visible =
    currentStep > 0 &&
    transitionProgress > 0 &&
    transitionProgress < 1 &&
    playbackMode !== 'idle';

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setIndex(model.indices);
    geo.setAttribute(
      'position',
      new THREE.BufferAttribute(new Float32Array(model.steps[currentStep].positions), 3),
    );
    geo.computeVertexNormals();
    return geo;
  }, [model, currentStep]);

  if (!visible) return null;

  return (
    <mesh ref={meshRef} geometry={geometry}>
      <meshStandardMaterial
        color="#D4AF37"
        transparent
        opacity={0.25}
        side={DoubleSide}
        depthWrite={false}
      />
    </mesh>
  );
}
