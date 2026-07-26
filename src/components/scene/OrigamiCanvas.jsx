import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment } from '@react-three/drei';
import { PaperMesh } from './PaperMesh.jsx';
import { GhostMesh } from './GhostMesh.jsx';

/** Full 3D viewport with orbit controls, lighting, and paper meshes. */
export function OrigamiCanvas() {
  return (
    <Canvas
      camera={{ position: [2.5, 2.5, 2.5], fov: 45, near: 0.1, far: 100 }}
      shadows
      className="h-full w-full"
      gl={{ antialias: true, alpha: true }}
    >
      <color attach="background" args={['#1E2430']} />

      <ambientLight intensity={0.45} />
      <directionalLight
        position={[4, 6, 3]}
        intensity={1.4}
        color="#FFE8C2"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <directionalLight position={[-3, 2, -2]} intensity={0.35} color="#8FB4D9" />

      <Environment preset="apartment" />

      <PaperMesh />
      <GhostMesh />

      <OrbitControls
        enablePan={false}
        minDistance={2}
        maxDistance={8}
        maxPolarAngle={Math.PI / 1.8}
      />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
        <planeGeometry args={[6, 6]} />
        <meshStandardMaterial color="#262E3D" roughness={1} />
      </mesh>
    </Canvas>
  );
}
