'use client';

import { ContactShadows, OrbitControls } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import * as THREE from 'three';
import { ThreeCanvas } from '@/components/animations/three-canvas';
import { ensureGsapRegistered, gsap } from '@/lib/animations/gsap';
import { disposeObject3D } from '@/lib/animations/three';

export type StackerMode = 'nested' | 'bridge';

interface RainbowStackerCanvasProps {
  mode: StackerMode;
  fallback?: ReactNode;
  className?: string;
}

interface ArchSpec {
  color: string;
  outerRadius: number;
  innerRadius: number;
  nestedPos: [number, number, number];
  nestedRot: [number, number, number];
  bridgePos: [number, number, number];
  bridgeRot: [number, number, number];
}

const ARCH_COLORS = [
  '#C84B47', // 1 - Outermost crimson
  '#DC6651', // 2 - Coral red
  '#EB844C', // 3 - Terracotta orange
  '#F1AB57', // 4 - Warm amber
  '#F3CA62', // 5 - Sunny gold
  '#A8C967', // 6 - Meadow lime
  '#5BA375', // 7 - Forest moss
  '#2F7D7E', // 8 - Horizon teal
  '#27657A', // 9 - Deep lagoon
  '#4A7FB3', // 10 - Sky cobalt
  '#6C66A5', // 11 - Dusk indigo
  '#8E5D8B', // 12 - Innermost plum
] as const;

const ARCH_SPECS: ArchSpec[] = ARCH_COLORS.map((color, index) => {
  const outerRadius = 2.08 - index * 0.145;
  const innerRadius = Math.max(0.05, outerRadius - 0.132);

  // Sculptural Balance Bridge layout arranged for visual poise and depth separation
  const bridgePositions: [number, number, number][] = [
    [-0.1, 0.92, -0.04], // 0 - Inverted cradle arch perched wide
    [-1.22, -0.78, 0.08], // 1 - Left upright foundation
    [1.18, -0.78, -0.06], // 2 - Right upright foundation
    [0.02, -0.22, 0.1], // 3 - Center upside-down hammock
    [-0.78, 0.25, -0.1], // 4 - Left upper step
    [0.82, 0.22, 0.12], // 5 - Right upper step
    [0.0, -0.78, 0.0], // 6 - Center base bridge
    [-1.65, 0.05, 0.16], // 7 - Far left accent
    [1.62, 0.02, -0.14], // 8 - Far right accent
    [-0.36, 0.88, 0.14], // 9 - Left crown rocker
    [0.42, 0.84, -0.12], // 10 - Right crown rocker
    [0.04, 1.32, 0.02], // 11 - Center core topper
  ];

  const bridgeRotations: [number, number, number][] = [
    [0, 0.06, Math.PI],
    [0, -0.08, 0.12],
    [0, 0.1, -0.14],
    [0, 0.04, Math.PI - 0.05],
    [0, -0.07, 0.24],
    [0, 0.09, -0.22],
    [0, 0, 0],
    [0, 0.14, Math.PI * 0.72],
    [0, -0.12, -Math.PI * 0.72],
    [0, 0.05, -0.25],
    [0, -0.06, 0.25],
    [0, 0.08, 0],
  ];

  return {
    color,
    outerRadius,
    innerRadius,
    nestedPos: [0, -0.78, 0],
    nestedRot: [0, 0, 0],
    bridgePos: bridgePositions[index],
    bridgeRot: bridgeRotations[index],
  };
});

function createWoodenArchGeometry(
  outerRadius: number,
  innerRadius: number,
  depth = 0.84
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, outerRadius, 0, Math.PI, false);
  shape.lineTo(-innerRadius, 0);
  shape.absarc(0, 0, innerRadius, Math.PI, 0, true);
  shape.closePath();

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.018,
    bevelSegments: 3,
    curveSegments: 40,
  });

  geometry.translate(0, 0, -depth / 2);
  geometry.computeVertexNormals();
  return geometry;
}

function RainbowToy({ mode }: { mode: StackerMode }) {
  const rootRef = useRef<THREE.Group>(null);
  const archRefs = useRef<(THREE.Mesh | null)[]>([]);
  const hoveredRef = useRef<number | null>(null);

  const geometries = useMemo(
    () => ARCH_SPECS.map((spec) => createWoodenArchGeometry(spec.outerRadius, spec.innerRadius)),
    []
  );

  useEffect(() => {
    const root = rootRef.current;
    return () => {
      for (const geometry of geometries) {
        geometry.dispose();
      }
      if (root) {
        disposeObject3D(root);
      }
    };
  }, [geometries]);

  // Animate all 12 wooden arches via GSAP when switching between Nested and Bridge modes
  useEffect(() => {
    ensureGsapRegistered();

    const tl = gsap.timeline({ overwrite: 'auto' });

    ARCH_SPECS.forEach((spec, index) => {
      const mesh = archRefs.current[index];
      if (!mesh) {
        return;
      }

      const targetPos = mode === 'nested' ? spec.nestedPos : spec.bridgePos;
      const targetRot = mode === 'nested' ? spec.nestedRot : spec.bridgeRot;
      const delay = index * 0.03;

      tl.to(
        mesh.position,
        {
          x: targetPos[0],
          y: targetPos[1],
          z: targetPos[2],
          duration: 0.85,
          ease: 'back.out(1.25)',
        },
        delay
      ).to(
        mesh.rotation,
        {
          x: targetRot[0],
          y: targetRot[1],
          z: targetRot[2],
          duration: 0.85,
          ease: 'power3.out',
        },
        delay
      );
    });

    return () => {
      tl.kill();
    };
  }, [mode]);

  useFrame(({ clock }) => {
    const root = rootRef.current;
    if (!root) {
      return;
    }

    const t = clock.getElapsedTime();
    root.position.y = Math.sin(t * 0.9) * 0.04;
  });

  const handleArchEnter = (index: number) => {
    hoveredRef.current = index;
    const mesh = archRefs.current[index];
    if (!mesh) {
      return;
    }

    const base = mode === 'nested' ? ARCH_SPECS[index].nestedPos : ARCH_SPECS[index].bridgePos;
    gsap.to(mesh.position, {
      y: base[1] + 0.16,
      duration: 0.3,
      ease: 'back.out(2)',
      overwrite: 'auto',
    });
  };

  const handleArchLeave = (index: number) => {
    if (hoveredRef.current === index) {
      hoveredRef.current = null;
    }
    const mesh = archRefs.current[index];
    if (!mesh) {
      return;
    }

    const base = mode === 'nested' ? ARCH_SPECS[index].nestedPos : ARCH_SPECS[index].bridgePos;
    gsap.to(mesh.position, {
      y: base[1],
      duration: 0.4,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  };

  return (
    <group ref={rootRef}>
      {/* Soft linen playmat disc under the wooden toy */}
      <mesh position={[0, -0.82, 0]} receiveShadow>
        <cylinderGeometry args={[2.55, 2.62, 0.07, 64]} />
        <meshStandardMaterial color="#F7F1E7" roughness={0.92} metalness={0.02} />
      </mesh>

      {ARCH_SPECS.map((spec, index) => (
        <mesh
          key={spec.color}
          ref={(el) => {
            archRefs.current[index] = el;
          }}
          geometry={geometries[index]}
          position={spec.nestedPos}
          rotation={spec.nestedRot}
          castShadow
          receiveShadow
          onPointerOver={(event) => {
            event.stopPropagation();
            handleArchEnter(index);
          }}
          onPointerOut={(event) => {
            event.stopPropagation();
            handleArchLeave(index);
          }}
        >
          <meshStandardMaterial color={spec.color} roughness={0.68} metalness={0.04} />
        </mesh>
      ))}
    </group>
  );
}

export function RainbowStackerCanvas({
  mode,
  fallback = null,
  className,
}: RainbowStackerCanvasProps) {
  return (
    <ThreeCanvas
      className={className}
      shadows
      camera={{ position: [2.2, 1.35, 5.2], fov: 38 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      fallback={fallback}
    >
      <hemisphereLight args={['#fffdf8', '#f0e2d0', 1.15]} />
      <directionalLight
        position={[4.5, 6.5, 5]}
        intensity={1.55}
        color="#fff8ee"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <directionalLight position={[-4.5, 3, -3]} intensity={0.65} color="#dceeee" />
      <pointLight position={[0, 2.8, 3.5]} intensity={0.55} color="#fce9e3" />

      <RainbowToy mode={mode} />

      <ContactShadows
        position={[0, -0.77, 0]}
        opacity={0.32}
        scale={6.4}
        blur={2.2}
        far={3}
        color="#174A4D"
      />

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        enableDamping
        dampingFactor={0.07}
        minPolarAngle={Math.PI / 5}
        maxPolarAngle={Math.PI / 2.04}
        autoRotate
        autoRotateSpeed={0.55}
      />
    </ThreeCanvas>
  );
}
