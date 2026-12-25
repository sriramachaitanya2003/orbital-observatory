import React, { useMemo, useRef, useEffect } from 'react';
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import type { CelestialId } from '../data/observatoryData';

interface HeroOrbital3DProps {
  hoveredPlanet: CelestialId | null;
  onHoverPlanet: (id: CelestialId | null) => void;
  scrollProgress: React.MutableRefObject<number>;
  /** When true (e.g. infinite-loop Return Twin), planet arrival is scrubbed 1:1 by scrubProgress (0 → 1) and stops immediately when scroll stops */
  isScrollScrubbed?: boolean;
  scrubProgress?: React.MutableRefObject<number>;
}

const CAM_Z = 9.2;

const ATMOS_VERT = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewDir;
  void main() {
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const ATMOS_FRAG = /* glsl */ `
  uniform vec3 uColor;
  uniform float uPower;
  uniform float uIntensity;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  void main() {
    float facing = max(dot(vNormal, -vViewDir), 0.0);
    float glow = pow(facing, uPower);
    gl_FragColor = vec4(uColor, glow * uIntensity);
  }
`;

const CORONA_FRAG = /* glsl */ `
  uniform vec3 uInner;
  uniform vec3 uOuter;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  void main() {
    float facing = max(dot(vNormal, -vViewDir), 0.0);
    float glow = pow(facing, 2.85);
    vec3 col = mix(uOuter, uInner, glow);
    gl_FragColor = vec4(col, glow * 0.88);
  }
`;

const GlowingHalo: React.FC<{
  radius: number;
  color: string;
  power?: number;
  intensity?: number;
}> = ({ radius, color, power = 3.4, intensity = 0.62 }) => {
  const uniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color(color) },
      uPower: { value: power },
      uIntensity: { value: intensity },
    }),
    [color, power, intensity]
  );

  return (
    <mesh>
      <sphereGeometry args={[radius, 40, 40]} />
      <shaderMaterial
        vertexShader={ATMOS_VERT}
        fragmentShader={ATMOS_FRAG}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        side={THREE.BackSide}
      />
    </mesh>
  );
};

const SolarCorona: React.FC<{ scale: number }> = ({ scale }) => {
  const uniforms = useMemo(
    () => ({
      uInner: { value: new THREE.Color('#FFD966') },
      uOuter: { value: new THREE.Color('#FF6A00') },
    }),
    []
  );
  return (
    <mesh scale={scale}>
      <sphereGeometry args={[1, 40, 40]} />
      <shaderMaterial
        vertexShader={ATMOS_VERT}
        fragmentShader={CORONA_FRAG}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        side={THREE.BackSide}
      />
    </mesh>
  );
};

/** Converts horizontal ring strip into crisp radial alpha ring (Cassini Division turns transparent!) */
function useSaturnRingAlpha(src: string) {
  const baseTex = useLoader(THREE.TextureLoader, src);
  return useMemo(() => {
    const img = baseTex.image as HTMLImageElement | undefined;
    if (!img || !img.width) return null;
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 32;
    const ctx = c.getContext('2d')!;
    ctx.drawImage(img, 0, 0, 512, 32);
    const im = ctx.getImageData(0, 0, 512, 32);
    const d = im.data;
    for (let x = 0; x < 512; x++) {
      const u = x / 511;
      const edgeFade = Math.min(1, u / 0.06) * Math.min(1, (1 - u) / 0.07);
      for (let y = 0; y < 32; y++) {
        const i = (y * 512 + x) * 4;
        const lum = (d[i] + d[i + 1] + d[i + 2]) / 3;
        d[i] = Math.max(0, Math.round(d[i] * 0.82));
        d[i + 1] = Math.max(0, Math.round(d[i + 1] * 0.78));
        d[i + 2] = Math.max(0, Math.round(d[i + 2] * 0.72));
        const alpha = lum < 28 ? lum * 0.85 : Math.min(250, 95 + lum * 0.7);
        d[i + 3] = Math.round(alpha * edgeFade);
      }
    }
    ctx.putImageData(im, 0, 0);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, [baseTex]);
}

interface BodyConfig {
  id: CelestialId;
  /** Normalized screen coordinates matching reference: sx 0 (left) → 1 (right), sy 0 (top) → 1 (bottom) */
  sx: number;
  sy: number;
  /** World depth (negative = behind Earth, positive = in front of Earth) */
  z: number;
  /** Radius as a fraction of unitRef = min(viewport.height, viewport.width * 0.56) */
  rFrac: number;
  tilt: [number, number, number];
  spin: number;
  initRotY: number;
  halo: string;
  haloScale: number;
  clearcoat: number;
  roughness: number;
  bumpScale?: number;
  emissive?: string;
  emissiveIntensity?: number;
  scatterX: number;
  scatterY: number;
}

const BODIES: BodyConfig[] = [
  // Left outer framing worlds (clean cream clearance past "A WINDOW")
  { id: 'mercury', sx: 0.374, sy: 0.485, z: -0.5, rFrac: 0.032, tilt: [0.08, 0, 0.06], spin: 0.08, initRotY: 0.5, halo: '#A8B0BD', haloScale: 1.16, clearcoat: 0.3, roughness: 0.68, bumpScale: 0.04, scatterX: -4.2, scatterY: 0.5 },
  { id: 'venus', sx: 0.415, sy: 0.625, z: 0.25, rFrac: 0.056, tilt: [0.1, 0, -0.14], spin: -0.05, initRotY: 0.9, halo: '#F7C970', haloScale: 1.17, clearcoat: 0.6, roughness: 0.36, emissive: '#5E3808', emissiveIntensity: 0.14, scatterX: -4.0, scatterY: -1.6 },
  { id: 'jupiter', sx: 0.46, sy: 0.345, z: -1.25, rFrac: 0.122, tilt: [0.08, 0, 0.08], spin: 0.11, initRotY: -1.15, halo: '#E8B892', haloScale: 1.12, clearcoat: 0.55, roughness: 0.42, emissive: '#3D2212', emissiveIntensity: 0.09, scatterX: -4.8, scatterY: 2.0 },
  // Crescent-balanced Moon foreground left of Earth (zero overlap clipping!)
  { id: 'moon', sx: 0.505, sy: 0.565, z: 1.75, rFrac: 0.092, tilt: [0.08, 0, 0.05], spin: 0.045, initRotY: 0.65, halo: '#D2D7E2', haloScale: 1.14, clearcoat: 0.32, roughness: 0.62, bumpScale: 0.045, scatterX: -3.2, scatterY: -1.1 },
  // Hero centerpiece Earth
  { id: 'earth', sx: 0.648, sy: 0.47, z: -0.35, rFrac: 0.235, tilt: [0.16, 0, 0.12], spin: 0.065, initRotY: -2.55, halo: '#4EA8FF', haloScale: 1.13, clearcoat: 0.72, roughness: 0.28, emissive: '#142C66', emissiveIntensity: 0.24, scatterX: 0.8, scatterY: 0.4 },
  // Radiant Sun high above Earth-Saturn gap
  { id: 'sun', sx: 0.742, sy: 0.23, z: -2.4, rFrac: 0.142, tilt: [0, 0, 0], spin: 0.045, initRotY: 0, halo: '#FF9E2C', haloScale: 1.42, clearcoat: 0, roughness: 1, scatterX: 3.6, scatterY: 2.5 },
  // Mars cleanly in front of Earth's lower-right limb behind telescope barrel
  { id: 'mars', sx: 0.725, sy: 0.59, z: 1.85, rFrac: 0.064, tilt: [0.14, 0, 0.18], spin: 0.085, initRotY: -0.4, halo: '#FF7F50', haloScale: 1.16, clearcoat: 0.55, roughness: 0.42, bumpScale: 0.036, emissive: '#5C200E', emissiveIntensity: 0.16, scatterX: 3.4, scatterY: -1.2 },
  // Right outer Solar System spread wide toward viewport edge
  { id: 'saturn', sx: 0.87, sy: 0.415, z: -1.1, rFrac: 0.098, tilt: [0.44, 0, -0.24], spin: 0.075, initRotY: 0.2, halo: '#F0D9AA', haloScale: 1.14, clearcoat: 0.5, roughness: 0.4, emissive: '#423318', emissiveIntensity: 0.09, scatterX: 4.8, scatterY: 0.8 },
  { id: 'neptune', sx: 0.905, sy: 0.215, z: -0.8, rFrac: 0.048, tilt: [0.18, 0, -0.14], spin: 0.1, initRotY: 0.5, halo: '#4D7FFF', haloScale: 1.18, clearcoat: 0.72, roughness: 0.3, emissive: '#10246B', emissiveIntensity: 0.2, scatterX: 5.0, scatterY: 2.2 },
  { id: 'uranus', sx: 0.892, sy: 0.625, z: -0.1, rFrac: 0.048, tilt: [0.12, 0, 0.95], spin: -0.09, initRotY: 0.2, halo: '#7EF2EC', haloScale: 1.18, clearcoat: 0.72, roughness: 0.3, emissive: '#164A4F', emissiveIntensity: 0.16, scatterX: 4.6, scatterY: -1.8 },
  { id: 'pluto', sx: 0.968, sy: 0.51, z: -0.35, rFrac: 0.028, tilt: [0.22, 0, 0.12], spin: 0.08, initRotY: 0.4, halo: '#E3CFC2', haloScale: 1.18, clearcoat: 0.38, roughness: 0.58, bumpScale: 0.03, scatterX: 5.6, scatterY: 0.2 },
];

/** Bespoke staggered orbital fly-in trajectories so the Solar System sweeps gracefully in and locks into place on load */
const INTRO_CONFIG: Record<
  CelestialId,
  { delay: number; dur: number; dx: number; dy: number; dz: number; s0: number }
> = {
  earth: { delay: 0.05, dur: 2.1, dx: 0.15, dy: -0.95, dz: -2.4, s0: 0.36 },
  sun: { delay: 0.25, dur: 2.3, dx: 0.9, dy: 2.1, dz: -3.2, s0: 0.28 },
  jupiter: { delay: 0.42, dur: 2.2, dx: -3.5, dy: 1.65, dz: -1.6, s0: 0.42 },
  saturn: { delay: 0.5, dur: 2.3, dx: 3.9, dy: 0.75, dz: -1.3, s0: 0.42 },
  moon: { delay: 0.66, dur: 2.0, dx: -2.2, dy: -1.75, dz: 1.2, s0: 0.35 },
  mars: { delay: 0.76, dur: 2.0, dx: 2.35, dy: -1.85, dz: 1.1, s0: 0.35 },
  venus: { delay: 0.88, dur: 2.0, dx: -3.1, dy: -2.05, dz: -0.6, s0: 0.3 },
  mercury: { delay: 0.98, dur: 1.9, dx: -3.2, dy: 0.35, dz: -0.8, s0: 0.28 },
  neptune: { delay: 1.08, dur: 2.05, dx: 2.9, dy: 2.45, dz: -1.1, s0: 0.3 },
  uranus: { delay: 1.18, dur: 2.05, dx: 3.1, dy: -2.15, dz: -0.7, s0: 0.3 },
  pluto: { delay: 1.28, dur: 1.95, dx: 2.8, dy: 0.25, dz: -0.9, s0: 0.25 },
};

const easeOutSlow = (t: number) => 1 - Math.pow(1 - t, 3.2);
const easeOutScrub = (t: number) => 1 - Math.pow(1 - t, 2.0);

const OrbitalPlanetsScene: React.FC<HeroOrbital3DProps> = ({
  hoveredPlanet,
  onHoverPlanet,
  scrollProgress,
  isScrollScrubbed = false,
  scrubProgress,
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const bodyGroupsRef = useRef<Record<string, THREE.Group | null>>({});
  const bodyMeshesRef = useRef<Record<string, THREE.Mesh | null>>({});
  const orbitOuterRef = useRef<THREE.Group>(null);
  const orbitInnerRef = useRef<THREE.Group>(null);
  const outerRingShellRef = useRef<THREE.Group>(null);
  const innerRingShellRef = useRef<THREE.Group>(null);
  const outerRingMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const innerRingMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const introStartRef = useRef<number | null>(null);
  const reducedMotionRef = useRef<boolean>(false);

  const mouseRef = useRef({ x: 0, y: 0 });
  const { viewport } = useThree();
  const isCompact = viewport.width < 6.4;

  useEffect(() => {
    reducedMotionRef.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  // Responsive layout metrics anchored to real visible frustum so desktop matches reference AND mobile stacks cleanly ABOVE the headline!
  const layout = useMemo(() => {
    const unitRef = isCompact ? viewport.width * 0.92 : Math.min(viewport.height, viewport.width * 0.56);
    const items = BODIES.map((b) => {
      const pScale = (CAM_Z - b.z) / CAM_Z;
      // On narrow phones: remap right-side cluster (sx 0.37→0.97) across full width (0.09→0.91) inside upper band (sy 0.14→0.39)
      const sx = isCompact ? 0.08 + ((b.sx - 0.35) / 0.65) * 0.84 : b.sx;
      const sy = isCompact ? 0.14 + ((b.sy - 0.18) / 0.52) * 0.25 : b.sy;
      const radius = b.rFrac * unitRef * pScale * (isCompact ? 0.62 : 1.0);
      const pos: [number, number, number] = [
        (sx - 0.5) * viewport.width * pScale,
        (0.5 - sy) * viewport.height * pScale,
        b.z,
      ];
      return { ...b, pos, radius };
    });
    // Wide sweeping orbit ellipses centered over the Solar System spanning cleanly past Jupiter → Pluto
    const orbitCenter: [number, number, number] = [
      ((isCompact ? 0.5 : 0.675) - 0.5) * viewport.width * ((CAM_Z + 0.8) / CAM_Z),
      (0.5 - (isCompact ? 0.26 : 0.45)) * viewport.height * ((CAM_Z + 0.8) / CAM_Z),
      -0.8,
    ];
    const outerRadius = viewport.width * (isCompact ? 0.46 : 0.335);
    const innerRadius = viewport.width * (isCompact ? 0.35 : 0.26);
    return { items, orbitCenter, outerRadius, innerRadius, unitRef };
  }, [viewport.width, viewport.height, isCompact]);

  const maps = useLoader(THREE.TextureLoader, [
    '/assets/mercury-albedo.webp',
    '/assets/venus-albedo.webp',
    '/assets/jupiter-albedo.webp',
    '/assets/moon-albedo.webp',
    '/assets/earth-albedo.webp',
    '/assets/sun-albedo.webp',
    '/assets/mars-albedo.webp',
    '/assets/saturn-albedo.webp',
    '/assets/neptune-albedo.webp',
    '/assets/uranus-albedo.webp',
    '/assets/pluto-albedo.webp',
  ]);

  const mapById = useMemo(() => {
    const out: Record<string, THREE.Texture> = {};
    BODIES.forEach((b, i) => {
      const t = maps[i];
      t.colorSpace = THREE.SRGBColorSpace;
      t.wrapS = THREE.RepeatWrapping;
      t.anisotropy = 8;
      out[b.id] = t;
    });
    return out;
  }, [maps]);

  const ringTex = useSaturnRingAlpha('/assets/saturn-ring.webp');

  const saturnItem = layout.items.find((b) => b.id === 'saturn')!;
  const saturnRingGeo = useMemo(() => {
    const inner = saturnItem.radius * 1.24;
    const outer = saturnItem.radius * 2.28;
    const g = new THREE.RingGeometry(inner, outer, 96);
    const pos = g.attributes.position;
    const uv = g.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const r = Math.sqrt(x * x + y * y);
      uv.setXY(i, (r - inner) / (outer - inner), 0.5);
    }
    g.rotateX(-Math.PI / 2);
    return g;
  }, [saturnItem.radius]);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      mouseRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouseRef.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  useEffect(() => () => {
    ringTex?.dispose();
    saturnRingGeo.dispose();
  }, [ringTex, saturnRingGeo]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (introStartRef.current === null) introStartRef.current = t;

    // When scroll-scrubbed (Return Twin entering below Page 05): timeline is driven 1:1 by scroll position (0 → 1.75s equivalent).
    // Stop scrolling = planets freeze in place. Scroll back up = planets smoothly glide back outward!
    const scrubVal = isScrollScrubbed && scrubProgress ? Math.min(1, Math.max(0, scrubProgress.current)) : 1;
    const elapsed = reducedMotionRef.current
      ? 10
      : isScrollScrubbed
      ? scrubVal * 3.3
      : t - introStartRef.current;

    const exit = isScrollScrubbed ? 0 : Math.min(1, Math.max(0, scrollProgress.current * 4.5));
    const ease = exit * exit * (3 - 2 * exit);

    if (rootRef.current) {
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        mouseRef.current.x * 0.085,
        Math.min(delta * 3.5, 1)
      );
      rootRef.current.rotation.x = THREE.MathUtils.lerp(
        rootRef.current.rotation.x,
        -mouseRef.current.y * 0.05,
        Math.min(delta * 3.5, 1)
      );
    }

    // Smoothly expand & fade in both sweeping orbital rings as planets lock into place
    const ringRaw = Math.min(1, Math.max(0, (elapsed - 0.35) / 2.75));
    const ringU = isScrollScrubbed ? easeOutScrub(ringRaw) : easeOutSlow(ringRaw);
    if (outerRingShellRef.current) {
      outerRingShellRef.current.scale.setScalar(0.52 + ringU * 0.48);
    }
    if (innerRingShellRef.current) {
      innerRingShellRef.current.scale.setScalar(0.48 + ringU * 0.52);
    }
    if (outerRingMatRef.current) {
      const targetOp = hoveredPlanet ? 0.36 : 0.25;
      outerRingMatRef.current.opacity = targetOp * ringU;
    }
    if (innerRingMatRef.current) {
      const targetOp = hoveredPlanet ? 0.28 : 0.2;
      innerRingMatRef.current.opacity = targetOp * ringU;
    }

    const k = isScrollScrubbed ? 1 : Math.min(delta * 4.8, 1);
    layout.items.forEach((b, idx) => {
      const ic = INTRO_CONFIG[b.id];
      const u = Math.min(1, Math.max(0, (elapsed - ic.delay) / ic.dur));
      const e = isScrollScrubbed ? easeOutScrub(u) : easeOutSlow(u);
      const rem = 1 - e;

      const m = bodyMeshesRef.current[b.id];
      if (m) {
        if (isScrollScrubbed) {
          // Pure scroll-driven rotation on Return Twin so when scrolling stops, rotation freezes cleanly too!
          m.rotation.y = b.initRotY + rem * (idx % 2 === 0 ? 1.85 : -1.65);
        } else {
          // Graceful cosmic entry spin decelerating calmly to steady gentle rotation
          m.rotation.y += delta * b.spin * (1 + rem * 2.1) * (hoveredPlanet === b.id ? 2.4 : 1);
        }
      }

      const g = bodyGroupsRef.current[b.id];
      if (g) {
        const hoverScale = hoveredPlanet === b.id ? 1.1 : hoveredPlanet ? 0.96 : 1.0;
        const introScale = ic.s0 + (1 - ic.s0) * e;
        const targetScale = hoverScale * introScale * (1 - ease * 0.45);
        g.scale.setScalar(
          isScrollScrubbed || (exit === 0 && !hoveredPlanet && e >= 1)
            ? Math.max(0.05, targetScale)
            : THREE.MathUtils.lerp(g.scale.x, Math.max(0.05, targetScale), k)
        );

        // Gentle curved orbital arc sweep on arrival (sin arc settles straight to exact zero!)
        const arc = Math.sin(u * Math.PI) * 0.45 * (idx % 2 === 0 ? 1 : -1);
        const bob = isScrollScrubbed ? 0 : Math.sin(t * 0.62 + idx * 0.8) * 0.032 * e;
        g.position.x = b.pos[0] + rem * ic.dx + ease * b.scatterX;
        g.position.y = b.pos[1] + rem * ic.dy + arc * rem + bob + ease * b.scatterY;
        g.position.z = b.pos[2] + rem * ic.dz;
      }
    });

    if (orbitOuterRef.current) {
      orbitOuterRef.current.rotation.z = isScrollScrubbed ? scrubVal * 1.4 : t * 0.13;
    }
    if (orbitInnerRef.current) {
      orbitInnerRef.current.rotation.z = isScrollScrubbed ? -scrubVal * 1.9 : -t * 0.18;
    }
  });

  const hoverBind = (id: CelestialId) => ({
    onPointerOver: (e: { stopPropagation: () => void; pointerType?: string }) => {
      if (e.pointerType === 'touch') return;
      e.stopPropagation();
      document.body.style.cursor = 'pointer';
      onHoverPlanet(id);
    },
    onPointerOut: (e: { stopPropagation: () => void; pointerType?: string }) => {
      if (e.pointerType === 'touch') return;
      e.stopPropagation();
      document.body.style.cursor = '';
      onHoverPlanet(null);
    },
    onClick: (e: { stopPropagation: () => void }) => {
      e.stopPropagation();
      // Mobile tap (and desktop click) toggles the planet's dark background theme cleanly
      onHoverPlanet(hoveredPlanet === id ? null : id);
    },
  });

  const ballBig = Math.max(0.08, layout.unitRef * 0.017);
  const ballSmall = Math.max(0.06, layout.unitRef * 0.013);

  return (
    <group ref={rootRef}>
      {/* All 11 glowing, shiny, real-texture 3D celestial bodies mapped across the real viewport */}
      {layout.items.map((b) => (
        <group
          key={b.id}
          ref={(el) => {
            bodyGroupsRef.current[b.id] = el;
          }}
          position={b.pos}
          rotation={b.tilt}
          {...hoverBind(b.id)}
        >
          {b.id === 'sun' ? (
            <>
              <SolarCorona scale={b.radius * b.haloScale} />
              <mesh
                ref={(el) => {
                  bodyMeshesRef.current[b.id] = el;
                }}
              >
                <sphereGeometry args={[b.radius, 52, 52]} />
                <meshBasicMaterial map={mapById[b.id]} />
              </mesh>
            </>
          ) : (
            <>
              <GlowingHalo
                radius={b.radius * b.haloScale}
                color={b.halo}
                power={3.4}
                intensity={hoveredPlanet === b.id ? 0.9 : 0.62}
              />
              <mesh
                ref={(el) => {
                  bodyMeshesRef.current[b.id] = el;
                }}
                rotation={[0, b.initRotY, 0]}
              >
                <sphereGeometry args={[b.radius, 56, 56]} />
                <meshPhysicalMaterial
                  map={mapById[b.id]}
                  bumpMap={b.bumpScale ? mapById[b.id] : undefined}
                  bumpScale={b.bumpScale ?? 0}
                  roughness={b.roughness}
                  metalness={0.05}
                  clearcoat={b.clearcoat}
                  clearcoatRoughness={0.28}
                  emissive={b.emissive ?? '#000000'}
                  emissiveIntensity={b.emissiveIntensity ?? 0}
                />
              </mesh>
            </>
          )}

          {/* Invisible generous hover/tap target for small planets (extra forgiving on touch screens) */}
          {(b.rFrac < 0.045 || isCompact) && (
            <mesh>
              <sphereGeometry args={[b.radius * (isCompact ? 1.42 : 1.45), 16, 16]} />
              <meshBasicMaterial transparent opacity={0} depthWrite={false} />
            </mesh>
          )}

          {/* Authentic multi-band concentric 3D rings with see-through Cassini Division on Saturn */}
          {b.id === 'saturn' && ringTex && (
            <mesh geometry={saturnRingGeo}>
              <meshStandardMaterial
                map={ringTex}
                transparent
                opacity={0.95}
                roughness={0.42}
                metalness={0.08}
                side={THREE.DoubleSide}
                depthWrite={false}
              />
            </mesh>
          )}
        </group>
      ))}

      {/* Wide sweeping multi-layered orbital wire rings spanning the entire Solar System — ALL metallic chrome/iron balls */}
      <group ref={outerRingShellRef} rotation={[1.28, -0.14, 0.08]} position={layout.orbitCenter} scale={0.55}>
        <mesh>
          <torusGeometry args={[layout.outerRadius, 0.011, 10, 200]} />
          <meshBasicMaterial
            ref={outerRingMatRef}
            color={hoveredPlanet ? '#FFFFFF' : '#181A1F'}
            transparent
            opacity={0}
          />
        </mesh>
        <group ref={orbitOuterRef}>
          {[0.38, Math.PI * 0.62, Math.PI * 1.16, Math.PI * 1.66].map((a, i) => (
            <mesh key={i} position={[Math.cos(a) * layout.outerRadius, Math.sin(a) * layout.outerRadius, 0]}>
              <sphereGeometry args={[i % 2 === 0 ? ballBig : ballSmall, 24, 24]} />
              <meshStandardMaterial color="#C8CFD9" metalness={0.96} roughness={0.14} />
            </mesh>
          ))}
        </group>
      </group>

      <group
        ref={innerRingShellRef}
        rotation={[1.24, 0.14, -0.16]}
        position={[layout.orbitCenter[0] - 0.15, layout.orbitCenter[1] - 0.1, -0.55]}
        scale={0.5}
      >
        <mesh>
          <torusGeometry args={[layout.innerRadius, 0.009, 10, 180]} />
          <meshBasicMaterial
            ref={innerRingMatRef}
            color={hoveredPlanet ? '#FFFFFF' : '#181A1F'}
            transparent
            opacity={0}
          />
        </mesh>
        <group ref={orbitInnerRef}>
          {[0.8, 2.95, 4.95].map((a, i) => (
            <mesh key={i} position={[Math.cos(a) * layout.innerRadius, Math.sin(a) * layout.innerRadius, 0]}>
              <sphereGeometry args={[ballSmall, 20, 20]} />
              <meshStandardMaterial color="#BCC3D0" metalness={0.96} roughness={0.15} />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  );
};

export const HeroOrbital3D: React.FC<HeroOrbital3DProps> = (props) => {
  return (
    <div className="absolute inset-0 z-10 pointer-events-auto" aria-hidden="true">
      <Canvas
        camera={{ position: [0, 0, CAM_Z], fov: 36, near: 0.1, far: 80 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        onPointerMissed={() => props.onHoverPlanet(null)}
      >
        <ambientLight intensity={1.05} />
        <directionalLight position={[6, 8, 9]} intensity={1.55} color="#FFFDF8" />
        <directionalLight position={[-6, -3, 5]} intensity={0.85} color="#B8D8FF" />
        <pointLight position={[2.8, 2.2, 2.6]} intensity={1.15} color="#FFCF70" />
        <Environment resolution={128} frames={1}>
          <Lightformer form="rect" intensity={1.8} position={[0, 6, 4]} rotation={[Math.PI / 2.5, 0, 0]} scale={[16, 6, 1]} />
          <Lightformer form="circle" intensity={1.2} color="#FFF0D4" position={[8, 3, 2]} scale={5} />
          <Lightformer form="circle" intensity={1.2} color="#C4DCFF" position={[-8, 1, 3]} scale={5} />
        </Environment>
        <OrbitalPlanetsScene {...props} />
      </Canvas>
    </div>
  );
};
