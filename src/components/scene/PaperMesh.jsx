import { useRef } from 'react';
import { DoubleSide } from 'three';
import { usePaperGeometry, useSyncPositions, useFoldAnimation } from '../../hooks/useFoldAnimation.js';
import { useOrigamiStore } from '../../store/useOrigamiStore.js';

/** Live paper mesh — vertex positions updated every frame during folds. */
export function PaperMesh() {
  const model = useOrigamiStore((s) => s.model);
  const meshRef = useRef(null);
  const { positionsRef } = useFoldAnimation();
  const geometry = usePaperGeometry(positionsRef, model.indices);

  useSyncPositions(geometry, positionsRef);

  return (
    <mesh ref={meshRef} geometry={geometry} castShadow receiveShadow>
      <meshStandardMaterial
        color="#f5f0e6"
        side={DoubleSide}
        roughness={0.85}
        metalness={0.05}
      />
    </mesh>
  );
}
