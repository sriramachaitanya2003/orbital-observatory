import React, { useMemo, useRef, useEffect } from 'react';
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { SCIENCE_STEPS } from '../data/observatoryData';

interface Page03Discs3DProps {
  activeDisc: number;
  onSelectDisc: (idx: number) => void;
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
}

const DISC_RADIUS = 1.98;
const DISC_THICK = 0.055;

const DiscPlate: React.FC<{
  index: number;
  image: string;
  active: boolean;
  anyHovered: boolean;
  onSelect: () => void;
}> = ({ index, image, active, anyHovered, onSelect }) => {
  const groupRef = useRef<THREE.Group>(null);
  const tex = useLoader(THREE.TextureLoader, image);

  useMemo(() => {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
  }, [tex]);

  useFrame((state, delta) => {
    const g = groupRef.current;
    if (!g) return;
    const t = state.clock.elapsedTime;

    // Tight architectural fanned lens spacing matching reference
    const spacing = 1.46;
    const baseX = (index - 1.5) * spacing;
    // Slight diagonal stepped descent (left disc highest/closest, receding right)
    const baseY = (1.5 - index) * 0.14;
    const baseZ = (1.5 - index) * 0.52;

    const lift = active ? 0.16 : 0;
    const zPop = active ? 0.35 : 0;
    // Steep iconic 3/4 '/' diagonal cascade perspective matching reference; gently opens when focused
    const targetRotY = active ? -0.56 : -0.78;
    const targetRotX = active ? 0.08 : 0.14;
    const targetRotZ = active ? -0.26 : -0.38;
    const targetScale = active ? 1.05 : anyHovered ? 0.96 : 1.0;

    const k = Math.min(delta * 5.8, 1);
    g.rotation.order = 'ZYX';
    g.position.x = THREE.MathUtils.lerp(g.position.x, baseX, k);
    g.position.y = THREE.MathUtils.lerp(
      g.position.y,
      baseY + lift + Math.sin(t * 0.9 + index * 1.1) * 0.045,
      k
    );
    g.position.z = THREE.MathUtils.lerp(g.position.z, baseZ + zPop, k);
    g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, targetRotY, k);
    g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, targetRotX, k);
    g.rotation.z = THREE.MathUtils.lerp(g.rotation.z, targetRotZ, k);
    g.scale.setScalar(THREE.MathUtils.lerp(g.scale.x, targetScale, k));
  });

  return (
    <group
      ref={groupRef}
      position={[(index - 1.5) * 1.46, (1.5 - index) * 0.14, (1.5 - index) * 0.52]}
      rotation={[0.14, -0.78, -0.38]}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
        onSelect();
      }}
      onPointerOut={() => {
        document.body.style.cursor = '';
      }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
    >
      {/* Sleek razor-thin porcelain-white machined plate body */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[DISC_RADIUS, DISC_RADIUS, DISC_THICK, 80]} />
        <meshStandardMaterial
          color="#F7F7F5"
          metalness={0.22}
          roughness={0.32}
        />
      </mesh>

      {/* Ultra-crisp fine outer rim highlight (no chunky neon donut!) */}
      <mesh position={[0, 0, DISC_THICK * 0.5]}>
        <torusGeometry args={[DISC_RADIUS - 0.008, 0.018, 16, 84]} />
        <meshStandardMaterial
          color={active ? '#EFFF7A' : '#FFFFFF'}
          metalness={0.2}
          roughness={0.25}
          emissive={active ? '#C9F000' : '#FFFFFF'}
          emissiveIntensity={active ? 0.35 : 0.08}
        />
      </mesh>

      {/* Front velvety high-contrast cosmic plate artwork (zero plastic white glare blob) */}
      <mesh position={[0, 0, DISC_THICK * 0.5 + 0.003]}>
        <circleGeometry args={[DISC_RADIUS - 0.028, 80]} />
        <meshPhysicalMaterial
          map={tex}
          roughness={0.58}
          metalness={0.04}
          clearcoat={0.22}
          clearcoatRoughness={0.45}
        />
      </mesh>

      {/* Clean back plate so edges remain sealed during parallax */}
      <mesh position={[0, 0, -DISC_THICK * 0.5 - 0.002]} rotation={[0, Math.PI, 0]}>
        <circleGeometry args={[DISC_RADIUS - 0.028, 80]} />
        <meshStandardMaterial map={tex} roughness={0.65} color="#B8B8C0" />
      </mesh>
    </group>
  );
};

/** Sweeping fine wire orbit wrapping smoothly across & behind the 4 slanted discs with two lime beacon orbs */
const OrbitalTrackAndBeacons: React.FC = () => {
  const orbGroupRef = useRef<THREE.Group>(null);
  const rx = 4.32;
  const ry = 1.25;

  const { tubeGeo, curve } = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 140; i++) {
      const a = (i / 140) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * rx, Math.sin(a) * ry, Math.sin(a) * 1.4));
    }
    const c = new THREE.CatmullRomCurve3(pts, true);
    return {
      curve: c,
      tubeGeo: new THREE.TubeGeometry(c, 140, 0.011, 8, true),
    };
  }, []);

  useEffect(() => () => tubeGeo.dispose(), [tubeGeo]);

  const b1 = useRef<THREE.Mesh>(null);
  const b2 = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime * 0.055;
    // Position both lime beacons cleanly outside left upper-arc & right lower-arc matching reference!
    if (b1.current) b1.current.position.copy(curve.getPointAt((0.46 + t) % 1));
    if (b2.current) b2.current.position.copy(curve.getPointAt((0.97 + t) % 1));
  });

  return (
    <group ref={orbGroupRef} position={[-0.08, 0.02, 0.15]} rotation={[0.08, 0, -0.14]}>
      <mesh geometry={tubeGeo}>
        <meshBasicMaterial color="#1A1C22" transparent opacity={0.42} />
      </mesh>
      <mesh ref={b1}>
        <sphereGeometry args={[0.13, 24, 24]} />
        <meshStandardMaterial color="#C8CFD9" metalness={0.96} roughness={0.14} />
      </mesh>
      <mesh ref={b2}>
        <sphereGeometry args={[0.12, 24, 24]} />
        <meshStandardMaterial color="#BCC3D0" metalness={0.96} roughness={0.15} />
      </mesh>
    </group>
  );
};

const DiscStage: React.FC<Page03Discs3DProps> = ({ activeDisc, onSelectDisc, mouseRef }) => {
  const stageRef = useRef<THREE.Group>(null);
  const { viewport } = useThree();
  // Fit comfortably inside both width AND height with generous top/bottom headroom for hover lift
  const responsiveScale = Math.min(0.95, Math.max(0.64, Math.min(viewport.width / 8.35, viewport.height / 5.35)));

  useFrame((_, delta) => {
    if (!stageRef.current) return;
    const tx = mouseRef.current.x * 0.16;
    const ty = -mouseRef.current.y * 0.08;
    stageRef.current.rotation.y = THREE.MathUtils.lerp(stageRef.current.rotation.y, tx, Math.min(delta * 4, 1));
    stageRef.current.rotation.x = THREE.MathUtils.lerp(stageRef.current.rotation.x, ty, Math.min(delta * 4, 1));
  });

  return (
    <group ref={stageRef} scale={responsiveScale}>
      <OrbitalTrackAndBeacons />
      {SCIENCE_STEPS.map((step, idx) => (
        <DiscPlate
          key={step.number}
          index={idx}
          image={step.discImage}
          active={idx === activeDisc}
          anyHovered={activeDisc >= 0}
          onSelect={() => onSelectDisc(idx)}
        />
      ))}
    </group>
  );
};

export const Page03Discs3D: React.FC<Page03Discs3DProps> = (props) => {
  return (
    <div className="w-full h-[290px] sm:h-[490px] lg:h-[600px] lg:-my-8 relative">
      {/* Grounded elliptical studio contact shadow directly beneath the fanned disc stack */}
      <div
        className="pointer-events-none absolute left-[10%] right-[8%] bottom-[6%] sm:bottom-[8%] h-[32px] sm:h-[42px] rounded-full"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(12,13,16,0.22) 0%, rgba(12,13,16,0.08) 42%, rgba(12,13,16,0) 76%)',
        }}
        aria-hidden="true"
      />
      <Canvas
        camera={{ position: [0, 0.05, 9.2], fov: 38, near: 0.1, far: 60 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <ambientLight intensity={1.15} />
        <directionalLight position={[4, 7, 8]} intensity={1.15} color="#FFFFFF" />
        <directionalLight position={[-6, 2, 5]} intensity={0.65} color="#E4EEFF" />
        <Environment resolution={128} frames={1}>
          <Lightformer form="rect" intensity={1.1} position={[0, 7, 4]} rotation={[Math.PI / 2.5, 0, 0]} scale={[14, 5, 1]} />
          <Lightformer form="circle" intensity={0.75} color="#F2F7FF" position={[8, 2, 3]} scale={5} />
        </Environment>
        <DiscStage {...props} />
      </Canvas>
    </div>
  );
};
