import React, { useMemo, useRef, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/** Soft warm cosmic dust motes drifting across the twilight horizon (removed ugly torus ring & shapeless rock blobs!) */
const FloatingMotes: React.FC = () => {
  const ref = useRef<THREE.Points>(null);
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const n = 280;
    const p = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      p[i * 3] = Math.sin(i * 17.3) * 9.5;
      p[i * 3 + 1] = Math.cos(i * 29.1) * 5.2;
      p[i * 3 + 2] = -1 + Math.sin(i * 7.4) * 3.5;
    }
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    return g;
  }, []);
  useEffect(() => () => geo.dispose(), [geo]);
  useFrame((state) => {
    if (!ref.current) return;
    ref.current.position.y = Math.sin(state.clock.elapsedTime * 0.22) * 0.2;
    ref.current.rotation.y = state.clock.elapsedTime * 0.014;
  });
  return (
    <points ref={ref} geometry={geo}>
      <pointsMaterial color="#FFF6D6" size={0.045} transparent opacity={0.55} depthWrite={false} />
    </points>
  );
};

export const Page05Atmosphere3D: React.FC = () => {
  return (
    <div className="absolute inset-0 pointer-events-none z-10" aria-hidden="true">
      <Canvas
        camera={{ position: [0, 0, 7.2], fov: 44, near: 0.1, far: 60 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <FloatingMotes />
      </Canvas>
    </div>
  );
};
