'use client';

import { ContactShadows, Float, OrbitControls, RoundedBox } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import * as THREE from 'three';
import { ThreeCanvas } from '@/components/animations/three-canvas';
import { ensureGsapRegistered, gsap } from '@/lib/animations/gsap';
import { BHC_PALETTE, disposeObject3D } from '@/lib/animations/three';

interface HeroPlayroomCanvasProps {
  fallback?: ReactNode;
  className?: string;
}

const RIBBON_ARCHES = [
  { outer: 1.72, inner: 1.48, depth: 0.34, color: '#E27A62', z: -0.14 },
  { outer: 1.42, inner: 1.19, depth: 0.38, color: '#F29F67', z: 0.02 },
  { outer: 1.14, inner: 0.92, depth: 0.42, color: '#F3CB6E', z: 0.14 },
  { outer: 0.87, inner: 0.66, depth: 0.46, color: '#7FB2B2', z: 0.04 },
  { outer: 0.61, inner: 0.36, depth: 0.5, color: '#2F7D7E', z: -0.06 },
] as const;

function createSculptedArch(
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
    bevelThickness: 0.024,
    bevelSize: 0.02,
    bevelSegments: 2,
    curveSegments: 28,
  });

  geometry.translate(0, 0, -depth / 2);
  geometry.computeVertexNormals();
  return geometry;
}

const SPARK_COUNT = 32;

function AmbientSunMotes() {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const motes = useMemo(() => {
    const hash = (n: number) => {
      const s = Math.sin(n) * 43758.5453123;
      return s - Math.floor(s);
    };

    return Array.from({ length: SPARK_COUNT }, (_, i) => {
      const r1 = hash(i * 12.9898 + 1.7);
      const r2 = hash(i * 78.233 + 4.3);
      const r3 = hash(i * 39.425 + 9.1);
      return {
        x: (r1 - 0.5) * 6.5,
        y: (r2 - 0.5) * 4.5,
        z: -1.8 + r3 * 2.4,
        speedY: 0.12 + r1 * 0.16,
        phase: r3 * Math.PI * 2,
        scale: 0.02 + r3 * 0.03,
      };
    });
  }, []);

  useFrame(({ clock }) => {
    const mesh = meshRef.current;
    if (!mesh) {
      return;
    }

    const t = clock.getElapsedTime();
    for (let i = 0; i < SPARK_COUNT; i++) {
      const m = motes[i];
      const y = ((m.y + t * m.speedY + 2.25) % 4.5) - 2.25;
      const x = m.x + Math.sin(t * 0.45 + m.phase) * 0.14;
      dummy.position.set(x, y, m.z);
      dummy.scale.setScalar(m.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, SPARK_COUNT]}>
      <sphereGeometry args={[1, 6, 6]} />
      <meshBasicMaterial color={BHC_PALETTE.amber} transparent opacity={0.38} depthWrite={false} />
    </instancedMesh>
  );
}

function KineticSculpture() {
  const clusterRef = useRef<THREE.Group>(null);
  const archesRef = useRef<THREE.Group>(null);
  const haloOneRef = useRef<THREE.Mesh>(null);
  const haloTwoRef = useRef<THREE.Mesh>(null);

  const archGeometries = useMemo(
    () => RIBBON_ARCHES.map((a) => createSculptedArch(a.outer, a.inner, a.depth)),
    []
  );

  useEffect(() => {
    const cluster = clusterRef.current;
    return () => {
      for (const geo of archGeometries) {
        geo.dispose();
      }
      if (cluster) {
        disposeObject3D(cluster);
      }
    };
  }, [archGeometries]);

  // Smooth GSAP assembly entrance on mount (never alters user-controlled OrbitControls orientation afterward)
  useEffect(() => {
    ensureGsapRegistered();
    const cluster = clusterRef.current;
    const arches = archesRef.current;
    if (!cluster || !arches) {
      return;
    }

    const tl = gsap.timeline();
    tl.fromTo(
      cluster.scale,
      { x: 0.5, y: 0.5, z: 0.5 },
      { x: 1, y: 1, z: 1, duration: 1.0, ease: 'back.out(1.3)' }
    );

    arches.children.forEach((child, idx) => {
      tl.from(
        child.position,
        {
          y: '+=0.8',
          duration: 0.75,
          ease: 'elastic.out(1, 0.75)',
        },
        0.1 + idx * 0.06
      );
    });

    return () => {
      tl.kill();
    };
  }, []);

  // Only animate subtle ring rotation & floating accent objects — zero interference with OrbitControls
  useFrame((_, delta) => {
    if (haloOneRef.current) {
      haloOneRef.current.rotation.z += delta * 0.25;
    }
    if (haloTwoRef.current) {
      haloTwoRef.current.rotation.z -= delta * 0.18;
    }
  });

  return (
    <group ref={clusterRef} position={[0, -0.1, 0]}>
      <AmbientSunMotes />

      {/* Warm Glowing Sun Core */}
      <mesh position={[0, 0.35, -0.5]}>
        <sphereGeometry args={[0.42, 24, 24]} />
        <meshStandardMaterial
          color="#FFEAD1"
          emissive="#F49D6E"
          emissiveIntensity={0.42}
          roughness={0.35}
        />
      </mesh>

      {/* Concentric Montessori Wood Arches */}
      <group ref={archesRef} position={[0, -0.7, 0]}>
        {RIBBON_ARCHES.map((arch, idx) => (
          <mesh key={arch.color} geometry={archGeometries[idx]} position={[0, 0, arch.z]}>
            <meshStandardMaterial color={arch.color} roughness={0.6} metalness={0.04} />
          </mesh>
        ))}
      </group>

      {/* Slender Metallic Halos */}
      <mesh ref={haloOneRef} position={[0, 0.05, 0]} rotation={[0.7, 0.32, 0]}>
        <torusGeometry args={[2.05, 0.022, 12, 72]} />
        <meshStandardMaterial color="#82B1B2" roughness={0.35} metalness={0.28} />
      </mesh>

      <mesh ref={haloTwoRef} position={[0, 0.05, 0]} rotation={[-0.65, -0.5, 0.35]}>
        <torusGeometry args={[2.35, 0.018, 12, 72]} />
        <meshStandardMaterial color="#E8A87C" roughness={0.35} metalness={0.26} />
      </mesh>

      {/* Lightweight Floating Accents */}
      <Float speed={1.5} rotationIntensity={0.45} floatIntensity={0.4}>
        <RoundedBox
          args={[0.4, 0.4, 0.4]}
          radius={0.09}
          smoothness={2}
          position={[1.95, 0.9, 0.4]}
          rotation={[0.4, 0.6, 0.2]}
        >
          <meshStandardMaterial color="#F2985E" roughness={0.58} metalness={0.04} />
        </RoundedBox>
      </Float>

      <Float speed={1.35} rotationIntensity={0.4} floatIntensity={0.35}>
        <RoundedBox
          args={[0.36, 0.36, 0.36]}
          radius={0.08}
          smoothness={2}
          position={[-1.9, -0.1, 0.72]}
          rotation={[0.3, -0.5, 0.4]}
        >
          <meshStandardMaterial color={BHC_PALETTE.teal} roughness={0.58} metalness={0.05} />
        </RoundedBox>
      </Float>

      <Float speed={1.7} rotationIntensity={0.55} floatIntensity={0.45}>
        <mesh position={[-1.45, 1.32, -0.48]} rotation={[0.4, 0.5, 0.2]}>
          <octahedronGeometry args={[0.26, 0]} />
          <meshStandardMaterial
            color="#F3CA62"
            emissive="#F3CA62"
            emissiveIntensity={0.14}
            roughness={0.4}
            metalness={0.1}
          />
        </mesh>
      </Float>

      <Float speed={1.45} rotationIntensity={0.35} floatIntensity={0.4}>
        <mesh position={[1.45, -0.72, 0.95]}>
          <sphereGeometry args={[0.2, 20, 20]} />
          <meshStandardMaterial color={BHC_PALETTE.sage} roughness={0.52} metalness={0.04} />
        </mesh>
      </Float>

      <Float speed={1.6} rotationIntensity={0.5} floatIntensity={0.4}>
        <mesh position={[-1.25, -0.95, -0.85]} rotation={[0.7, 0.3, 0.2]}>
          <torusGeometry args={[0.24, 0.075, 12, 32]} />
          <meshStandardMaterial color="#FCE9E3" roughness={0.52} metalness={0.05} />
        </mesh>
      </Float>
    </group>
  );
}

export function HeroPlayroomCanvas({ fallback = null, className }: HeroPlayroomCanvasProps) {
  return (
    <ThreeCanvas
      className={className}
      dpr={[1, 1.5]}
      camera={{ position: [0.85, 0.55, 6.7], fov: 40 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      fallback={fallback}
    >
      <hemisphereLight args={['#fffdf8', '#f3e5d2', 1.35]} />
      <directionalLight position={[5, 7, 5]} intensity={1.5} color="#fff6e8" />
      <directionalLight position={[-5, 3, -3]} intensity={0.75} color="#dceeee" />
      <pointLight position={[1.5, 1.5, 3]} intensity={0.6} color="#fce9e3" />

      <KineticSculpture />

      {/* Baked once on mount (frames={1}) for zero per-frame GPU shadow cost */}
      <ContactShadows
        frames={1}
        resolution={256}
        position={[0, -0.92, 0]}
        opacity={0.22}
        scale={6.8}
        blur={2.4}
        far={3}
        color="#174A4D"
      />

      {/* Responsive 1:1 mouse drag rotation without autoRotate fighting */}
      <OrbitControls
        makeDefault
        enableZoom={false}
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
        rotateSpeed={0.75}
        minPolarAngle={Math.PI / 5}
        maxPolarAngle={Math.PI / 1.85}
      />
    </ThreeCanvas>
  );
}
