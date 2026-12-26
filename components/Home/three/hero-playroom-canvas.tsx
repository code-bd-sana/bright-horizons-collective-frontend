'use client';

import { Float, RoundedBox } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { ThreeCanvas } from '@/components/animations/three-canvas';
import { BHC_PALETTE, disposeObject3D } from '@/lib/animations/three';

function createSemiArchGeometry(
  outerRadius: number,
  innerRadius: number,
  depth: number
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, outerRadius, 0, Math.PI, false);
  shape.lineTo(-innerRadius, 0);
  shape.absarc(0, 0, innerRadius, Math.PI, 0, true);
  shape.closePath();

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.035,
    bevelSegments: 4,
    curveSegments: 36,
  });

  geometry.translate(0, 0, -depth / 2);
  geometry.computeVertexNormals();
  return geometry;
}

const MOTE_COUNT = 42;

function SunMotes() {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const motes = useMemo(
    () =>
      Array.from({ length: MOTE_COUNT }, (_, i) => {
        const seed = (i * 9301 + 49297) % 233280;
        const r1 = seed / 233280;
        const r2 = ((i * 7127 + 18313) % 233280) / 233280;
        const r3 = ((i * 4219 + 37199) % 233280) / 233280;
        return {
          x: (r1 - 0.5) * 14,
          y: (r2 - 0.5) * 7,
          z: -1.5 - r3 * 4,
          speed: 0.14 + r1 * 0.2,
          phase: r2 * Math.PI * 2,
          scale: 0.028 + r3 * 0.045,
        };
      }),
    []
  );

  useFrame(({ clock }) => {
    const mesh = meshRef.current;
    if (!mesh) {
      return;
    }

    const t = clock.getElapsedTime();
    for (let i = 0; i < MOTE_COUNT; i++) {
      const m = motes[i];
      const yOffset = ((m.y + t * m.speed + 3.5) % 7) - 3.5;
      const xOffset = m.x + Math.sin(t * 0.6 + m.phase) * 0.18;
      dummy.position.set(xOffset, yOffset, m.z);
      dummy.scale.setScalar(m.scale * (0.85 + Math.sin(t * 1.4 + m.phase) * 0.15));
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, MOTE_COUNT]}>
      <sphereGeometry args={[1, 10, 10]} />
      <meshBasicMaterial color={BHC_PALETTE.amber} transparent opacity={0.34} depthWrite={false} />
    </instancedMesh>
  );
}

function PlayroomProps() {
  const sceneGroupRef = useRef<THREE.Group>(null);
  const archOuter = useMemo(() => createSemiArchGeometry(1.15, 0.78, 0.34), []);
  const archInner = useMemo(() => createSemiArchGeometry(0.68, 0.38, 0.34), []);
  const archRight = useMemo(() => createSemiArchGeometry(0.95, 0.6, 0.3), []);

  useEffect(() => {
    const group = sceneGroupRef.current;
    return () => {
      archOuter.dispose();
      archInner.dispose();
      archRight.dispose();
      if (group) {
        disposeObject3D(group);
      }
    };
  }, [archOuter, archInner, archRight]);

  useFrame((state, delta) => {
    const group = sceneGroupRef.current;
    if (!group) {
      return;
    }

    const damp = Math.min(1, delta * 3.5);
    const targetX = state.pointer.x * 0.35;
    const targetY = state.pointer.y * 0.2;
    group.position.x = THREE.MathUtils.lerp(group.position.x, targetX, damp);
    group.position.y = THREE.MathUtils.lerp(group.position.y, targetY, damp);
    group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, state.pointer.x * 0.06, damp);
  });

  return (
    <group ref={sceneGroupRef}>
      {/* Left nested Montessori rainbow duo */}
      <Float speed={1.35} rotationIntensity={0.22} floatIntensity={0.45}>
        <group position={[-4.8, 0.95, -1.6]} rotation={[0.18, 0.35, -0.2]}>
          <mesh geometry={archOuter}>
            <meshStandardMaterial color="#F49D6E" roughness={0.78} metalness={0.03} />
          </mesh>
          <mesh geometry={archInner} position={[0, 0.04, 0.02]}>
            <meshStandardMaterial color="#FEEED7" roughness={0.75} metalness={0.02} />
          </mesh>
        </group>
      </Float>

      {/* Left lower sage pebble & block */}
      <Float speed={1.6} rotationIntensity={0.3} floatIntensity={0.4}>
        <RoundedBox
          args={[0.62, 0.62, 0.62]}
          radius={0.14}
          smoothness={4}
          position={[-4.1, -1.65, -1.9]}
          rotation={[0.45, 0.5, 0.22]}
        >
          <meshStandardMaterial color={BHC_PALETTE.tealSoft} roughness={0.7} metalness={0.05} />
        </RoundedBox>
      </Float>

      {/* Right floating teal arch */}
      <Float speed={1.45} rotationIntensity={0.24} floatIntensity={0.5}>
        <mesh geometry={archRight} position={[4.65, 1.15, -1.5]} rotation={[-0.15, -0.45, 0.26]}>
          <meshStandardMaterial color={BHC_PALETTE.tealLight} roughness={0.74} metalness={0.04} />
        </mesh>
      </Float>

      {/* Right glowing wooden ring & warm coral bead */}
      <Float speed={1.7} rotationIntensity={0.35} floatIntensity={0.45}>
        <group position={[4.25, -1.45, -1.8]}>
          <mesh rotation={[0.5, 0.3, 0]}>
            <torusGeometry args={[0.42, 0.13, 20, 42]} />
            <meshStandardMaterial color="#F2B59F" roughness={0.72} metalness={0.04} />
          </mesh>
          <mesh position={[0.58, 0.42, 0.2]}>
            <sphereGeometry args={[0.21, 24, 24]} />
            <meshStandardMaterial color={BHC_PALETTE.sage} roughness={0.68} metalness={0.04} />
          </mesh>
        </group>
      </Float>

      {/* Subtle distant cream sphere accents */}
      <Float speed={1.1} rotationIntensity={0.15} floatIntensity={0.35}>
        <mesh position={[-2.9, 2.35, -3.1]}>
          <sphereGeometry args={[0.24, 24, 24]} />
          <meshStandardMaterial color="#FCE9E3" roughness={0.8} metalness={0.02} />
        </mesh>
      </Float>
      <Float speed={1.25} rotationIntensity={0.15} floatIntensity={0.35}>
        <mesh position={[3.15, 2.15, -3]}>
          <sphereGeometry args={[0.2, 24, 24]} />
          <meshStandardMaterial color="#E9F1EE" roughness={0.8} metalness={0.02} />
        </mesh>
      </Float>

      <SunMotes />
    </group>
  );
}

export function HeroPlayroomCanvas() {
  return (
    <ThreeCanvas
      className="pointer-events-none absolute inset-0 z-0 h-full w-full"
      camera={{ position: [0, 0, 6.2], fov: 42 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      fallback={null}
    >
      <ambientLight intensity={1.25} color="#fffdf8" />
      <directionalLight position={[4, 6, 5]} intensity={1.4} color="#fff4e4" />
      <directionalLight position={[-5, -2, 3]} intensity={0.65} color="#dceeee" />
      <PlayroomProps />
    </ThreeCanvas>
  );
}
