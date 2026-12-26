'use client';

import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import * as THREE from 'three';
import { ThreeCanvas } from '@/components/animations/three-canvas';
import { BHC_PALETTE, disposeObject3D } from '@/lib/animations/three';

const PARTICLE_COUNT = 46;

function createPortalArchGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, 2.35, 0, Math.PI, false);
  shape.lineTo(-2.0, 0);
  shape.absarc(0, 0, 2.0, Math.PI, 0, true);
  shape.closePath();

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.24,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 4,
    curveSegments: 48,
  });

  geometry.translate(0, 0, -0.12);
  geometry.computeVertexNormals();
  return geometry;
}

function SunriseScene() {
  const groupRef = useRef<THREE.Group>(null);
  const sunRef = useRef<THREE.Mesh>(null);
  const particlesRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const archGeometry = useMemo(() => createPortalArchGeometry(), []);

  const particles = useMemo(
    () =>
      Array.from({ length: PARTICLE_COUNT }, (_, i) => {
        const r1 = ((i * 8191 + 13107) % 100000) / 100000;
        const r2 = ((i * 5242 + 65537) % 100000) / 100000;
        const r3 = ((i * 3571 + 29117) % 100000) / 100000;
        return {
          x: (r1 - 0.5) * 9.5,
          y: (r2 - 0.5) * 4.5,
          z: -1.5 - r3 * 2.5,
          speed: 0.14 + r1 * 0.18,
          phase: r2 * Math.PI * 2,
          scale: 0.024 + r3 * 0.04,
        };
      }),
    []
  );

  useEffect(() => {
    const group = groupRef.current;
    return () => {
      archGeometry.dispose();
      if (group) {
        disposeObject3D(group);
      }
    };
  }, [archGeometry]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    if (sunRef.current) {
      const pulse = 1 + Math.sin(t * 0.9) * 0.045;
      sunRef.current.scale.setScalar(pulse);
      sunRef.current.position.y = -0.35 + Math.sin(t * 0.65) * 0.08;
    }

    if (groupRef.current) {
      groupRef.current.rotation.z = Math.sin(t * 0.45) * 0.025;
    }

    const mesh = particlesRef.current;
    if (mesh) {
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const p = particles[i];
        const yPos = ((p.y + t * p.speed + 2.25) % 4.5) - 2.25;
        const xPos = p.x + Math.sin(t * 0.55 + p.phase) * 0.14;
        dummy.position.set(xPos, yPos, p.z);
        dummy.scale.setScalar(p.scale);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Warm Breathing Sun Orb */}
      <mesh ref={sunRef} position={[0, -0.35, -2.4]}>
        <sphereGeometry args={[1.1, 36, 36]} />
        <meshStandardMaterial
          color="#F7C9AA"
          emissive="#F2985E"
          emissiveIntensity={0.28}
          roughness={0.82}
          transparent
          opacity={0.42}
        />
      </mesh>

      {/* Soft Translucent Horizon Arch */}
      <mesh geometry={archGeometry} position={[0, -0.65, -2.9]} rotation={[0.12, 0, 0]}>
        <meshStandardMaterial
          color={BHC_PALETTE.tealSoft}
          roughness={0.78}
          metalness={0.02}
          transparent
          opacity={0.48}
        />
      </mesh>

      {/* Upward Warm Sparkles */}
      <instancedMesh ref={particlesRef} args={[undefined, undefined, PARTICLE_COUNT]}>
        <sphereGeometry args={[1, 8, 8]} />
        <meshBasicMaterial
          color={BHC_PALETTE.amber}
          transparent
          opacity={0.32}
          depthWrite={false}
        />
      </instancedMesh>
    </group>
  );
}

export function HorizonPortalCanvas({
  fallback = null,
  className,
}: {
  fallback?: ReactNode;
  className?: string;
}) {
  return (
    <ThreeCanvas
      className={className}
      camera={{ position: [0, 0, 5], fov: 44 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      fallback={fallback}
    >
      <ambientLight intensity={1.3} color="#fffdf8" />
      <directionalLight position={[3, 4, 4]} intensity={1.1} color="#fff2df" />
      <SunriseScene />
    </ThreeCanvas>
  );
}
