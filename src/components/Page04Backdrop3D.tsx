import React, { useMemo, useRef, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const STAR_VERT = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  attribute vec3 aColor;
  uniform float uTime;
  uniform float uPixelRatio;
  varying vec3 vColor;
  varying float vTwinkle;
  void main() {
    vColor = aColor;
    vTwinkle = 0.55 + 0.45 * sin(uTime * 1.6 + aPhase);
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPos;
    gl_PointSize = aSize * (0.8 + 0.3 * vTwinkle) * uPixelRatio * (16.0 / max(-mvPos.z, 2.0));
  }
`;

const STAR_FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vTwinkle;
  void main() {
    vec2 uv = 2.0 * gl_PointCoord - 1.0;
    float r = dot(uv, uv);
    if (r > 1.0) discard;
    float core = pow(1.0 - r, 2.4);
    gl_FragColor = vec4(vColor, core * 0.78 * vTwinkle);
  }
`;

/** Clean, moody deep-space twinkling starfield (zero distracting wireframe ball behind the cards!) */
const DeepSpaceStars: React.FC = () => {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const groupRef = useRef<THREE.Group>(null);
  const count = 1800;

  const { geo, uniforms } = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const phases = new Float32Array(count);

    const palette = [
      new THREE.Color('#FFFFFF'),
      new THREE.Color('#C4DAFF'),
      new THREE.Color('#FFE4B8'),
      new THREE.Color('#D4B8FF'),
    ];

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const r1 = Math.abs(Math.sin(i * 12.9898 + 0.3) * 43758.5453) % 1;
      const r2 = Math.abs(Math.sin(i * 78.233 + 1.1) * 24634.6345) % 1;
      const r3 = Math.abs(Math.sin(i * 39.425 + 2.9) * 19531.1234) % 1;

      pos[i3] = (r1 - 0.5) * 24;
      pos[i3 + 1] = (r2 - 0.5) * 13;
      pos[i3 + 2] = -2 - r3 * 12;

      const c = palette[i % palette.length];
      col[i3] = c.r;
      col[i3 + 1] = c.g;
      col[i3 + 2] = c.b;
      sizes[i] = r3 > 0.92 ? 2.2 : 0.75 + r2 * 1.1;
      phases[i] = r1 * Math.PI * 2;
    }

    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
    g.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    g.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

    return {
      geo: g,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
      },
    };
  }, []);

  useEffect(() => () => geo.dispose(), [geo]);

  useFrame((state, delta) => {
    if (matRef.current) matRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    if (groupRef.current) groupRef.current.rotation.z += delta * 0.008;
  });

  return (
    <group ref={groupRef}>
      <points geometry={geo}>
        <shaderMaterial
          ref={matRef}
          vertexShader={STAR_VERT}
          fragmentShader={STAR_FRAG}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
};

export const Page04Backdrop3D: React.FC<{ activeIdx: number }> = () => {
  return (
    <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
      <Canvas
        camera={{ position: [0, 0, 8], fov: 44, near: 0.1, far: 60 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <DeepSpaceStars />
      </Canvas>
    </div>
  );
};
