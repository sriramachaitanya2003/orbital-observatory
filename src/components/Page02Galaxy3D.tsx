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
    vTwinkle = 0.52 + 0.48 * sin(uTime * 1.9 + aPhase);
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPos;
    gl_PointSize = aSize * (0.78 + 0.34 * vTwinkle) * uPixelRatio * (18.0 / max(-mvPos.z, 2.0));
  }
`;

const STAR_FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vTwinkle;
  void main() {
    vec2 uv = 2.0 * gl_PointCoord - 1.0;
    float r = dot(uv, uv);
    if (r > 1.0) discard;
    float core = pow(1.0 - r, 2.2);
    float halo = pow(1.0 - r, 5.5) * 0.65;
    gl_FragColor = vec4(vColor, (core * 0.72 + halo) * vTwinkle);
  }
`;

/** Multi-plane twinkling 3D starfield giving unmistakable parallax depth over the deep-space vista */
const ParallaxStarfield: React.FC = () => {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const groupRef = useRef<THREE.Group>(null);
  const count = 2200;

  const { geometry, uniforms } = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const phases = new Float32Array(count);

    const palette = [
      new THREE.Color('#FFFFFF'),
      new THREE.Color('#C6DEFF'),
      new THREE.Color('#FFE4B8'),
      new THREE.Color('#9BB8FF'),
      new THREE.Color('#D9FF00'),
    ];

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const r1 = Math.abs(Math.sin(i * 12.9898 + 0.1) * 43758.5453) % 1;
      const r2 = Math.abs(Math.sin(i * 78.233 + 1.3) * 24634.6345) % 1;
      const r3 = Math.abs(Math.sin(i * 39.425 + 4.1) * 19531.1234) % 1;
      const r4 = Math.abs(Math.sin(i * 93.989 + 2.7) * 15731.7432) % 1;

      pos[i3] = (r1 - 0.5) * 24;
      pos[i3 + 1] = (r2 - 0.5) * 13;
      // Wide Z spread from foreground (+2.4) to distant (-8.5) for rich 3D parallax
      pos[i3 + 2] = -8.5 + r3 * 10.9;

      // Concentrate sparse bright lime & gold stars slightly above Earth's limb
      const c =
        i % 130 === 0
          ? palette[4]
          : i % 5 === 0
          ? palette[2]
          : i % 3 === 0
          ? palette[1]
          : i % 7 === 0
          ? palette[3]
          : palette[0];

      col[i3] = c.r;
      col[i3 + 1] = c.g;
      col[i3 + 2] = c.b;

      sizes[i] = r4 > 0.94 ? 2.4 + r1 * 1.4 : 0.75 + r4 * 1.25;
      phases[i] = r2 * Math.PI * 2;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

    return {
      geometry: geo,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
      },
    };
  }, []);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((state, delta) => {
    if (matRef.current) matRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    if (groupRef.current) {
      groupRef.current.rotation.z += delta * 0.008;
    }
  });

  return (
    <group ref={groupRef}>
      <points geometry={geometry}>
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

/** Subtle rotating golden/cyan stardust swirl layered over the galaxy core so the nebula breathes alive */
const GalaxyShimmerDust: React.FC = () => {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const groupRef = useRef<THREE.Group>(null);
  const count = 420;

  const { geometry, uniforms } = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const phases = new Float32Array(count);

    const cGold = new THREE.Color('#FFD98A');
    const cBlue = new THREE.Color('#6BA8FF');
    const cViolet = new THREE.Color('#C492FF');

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const r1 = Math.abs(Math.sin(i * 19.31 + 0.4) * 43758.54) % 1;
      const r2 = Math.abs(Math.sin(i * 53.71 + 1.9) * 24634.63) % 1;
      const radius = 0.25 + Math.pow(r1, 1.15) * 2.9;
      const arm = ((i % 2) * Math.PI) + radius * 1.4 + (r2 - 0.5) * 0.9;

      pos[i3] = Math.cos(arm) * radius;
      pos[i3 + 1] = (r2 - 0.5) * 0.35;
      pos[i3 + 2] = Math.sin(arm) * radius;

      const t = radius / 3.15;
      const c = cGold.clone().lerp(t < 0.5 ? cViolet : cBlue, Math.min(1, t * 1.1));
      col[i3] = c.r;
      col[i3 + 1] = c.g;
      col[i3 + 2] = c.b;
      sizes[i] = 1.1 + r2 * 1.9;
      phases[i] = i * 0.37;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

    return {
      geometry: geo,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
      },
    };
  }, []);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((state, delta) => {
    if (matRef.current) matRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    if (groupRef.current) groupRef.current.rotation.y += delta * 0.09;
  });

  // Aligned directly with the golden spiral galaxy core inside page02-galaxy.png
  return (
    <group ref={groupRef} position={[2.15, 0.95, -0.5]} rotation={[0.78, -0.35, -0.58]}>
      <points geometry={geometry}>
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

const CameraParallaxRig: React.FC<{ mouseRef: React.MutableRefObject<{ x: number; y: number }> }> = ({
  mouseRef,
}) => {
  useFrame(({ camera }, delta) => {
    const tx = mouseRef.current.x * 0.72;
    const ty = -mouseRef.current.y * 0.42;
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, tx, Math.min(delta * 3.8, 1));
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, ty, Math.min(delta * 3.8, 1));
    camera.lookAt(0.35, 0.05, -2.2);
  });
  return null;
};

export const Page02Galaxy3D: React.FC<{
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
}> = ({ mouseRef }) => {
  return (
    <div className="absolute inset-0 pointer-events-none z-10" aria-hidden="true">
      <Canvas
        camera={{ position: [0, 0, 6.8], fov: 44, near: 0.1, far: 60 }}
        dpr={[1, 1.75]}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <CameraParallaxRig mouseRef={mouseRef} />
        <ParallaxStarfield />
        <GalaxyShimmerDust />
      </Canvas>
    </div>
  );
};
