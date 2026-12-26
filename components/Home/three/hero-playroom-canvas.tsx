'use client';

import { ContactShadows, Float, RoundedBox } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import * as THREE from 'three';
import { ThreeCanvas } from '@/components/animations/three-canvas';
import { ensureGsapRegistered, gsap } from '@/lib/animations/gsap';
import { BHC_PALETTE, disposeObject3D } from '@/lib/animations/three';

interface HeroPlayroomCanvasProps {
  pulseTrigger: number;
  fallback?: ReactNode;
  className?: string;
}

const RIBBON_ARCHES = [
  { outer: 1.72, inner: 1.48, depth: 0.34, color: '#E27A62', z: -0.18, tilt: -0.06 },
  { outer: 1.42, inner: 1.19, depth: 0.38, color: '#F29F67', z: 0.02, tilt: 0.04 },
  { outer: 1.14, inner: 0.92, depth: 0.42, color: '#F3CB6E', z: 0.16, tilt: -0.03 },
  { outer: 0.87, inner: 0.66, depth: 0.46, color: '#7FB2B2', z: 0.06, tilt: 0.05 },
  { outer: 0.61, inner: 0.36, depth: 0.5, color: '#2F7D7E', z: -0.08, tilt: -0.04 },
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
    bevelThickness: 0.028,
    bevelSize: 0.024,
    bevelSegments: 5,
    curveSegments: 48,
  });

  geometry.translate(0, 0, -depth / 2);
  geometry.computeVertexNormals();
  return geometry;
}

const BREEZE_COUNT = 84;

function AtmosphericSunMotes({
  pointerRef,
}: {
  pointerRef: React.RefObject<{ x: number; y: number }>;
}) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const motes = useMemo(
    () =>
      Array.from({ length: BREEZE_COUNT }, (_, i) => {
        const r1 = ((i * 9301 + 49297) % 233280) / 233280;
        const r2 = ((i * 7127 + 18313) % 233280) / 233280;
        const r3 = ((i * 4219 + 37199) % 233280) / 233280;
        return {
          x: (r1 - 0.5) * 14,
          y: (r2 - 0.5) * 7,
          z: -2.5 + r3 * 3.5,
          speedY: 0.14 + r1 * 0.22,
          driftX: 0.15 + r2 * 0.25,
          phase: r3 * Math.PI * 2,
          scale: 0.018 + r3 * 0.036,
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
    const px = pointerRef.current.x * 0.35;
    const py = pointerRef.current.y * 0.2;

    for (let i = 0; i < BREEZE_COUNT; i++) {
      const m = motes[i];
      const y = ((m.y + t * m.speedY + 3.5) % 7) - 3.5 + py * 0.4;
      const x = m.x + Math.sin(t * 0.45 + m.phase) * m.driftX + px * 0.5;
      dummy.position.set(x, y, m.z);
      dummy.scale.setScalar(m.scale * (0.75 + Math.sin(t * 1.8 + m.phase) * 0.3));
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, BREEZE_COUNT]}>
      <sphereGeometry args={[1, 8, 8]} />
      <meshBasicMaterial color={BHC_PALETTE.amber} transparent opacity={0.42} depthWrite={false} />
    </instancedMesh>
  );
}

function BorderlessPlaySculpture({ pulseTrigger }: { pulseTrigger: number }) {
  const { viewport } = useThree();
  const rootRef = useRef<THREE.Group>(null);
  const clusterRef = useRef<THREE.Group>(null);
  const archesRef = useRef<THREE.Group>(null);
  const haloOneRef = useRef<THREE.Mesh>(null);
  const haloTwoRef = useRef<THREE.Mesh>(null);
  const satelliteGroupRef = useRef<THREE.Group>(null);
  const pointerRef = useRef({ x: 0, y: 0 });

  const isDesktopLayout = viewport.width >= 7.2;

  const archGeometries = useMemo(
    () => RIBBON_ARCHES.map((a) => createSculptedArch(a.outer, a.inner, a.depth)),
    []
  );

  // Track pointer globally so text selection and mobile vertical scroll never get blocked
  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
    };
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    return () => {
      for (const geo of archGeometries) {
        geo.dispose();
      }
      if (root) {
        disposeObject3D(root);
      }
    };
  }, [archGeometries]);

  // Dramatic open-air kinetic assembly on initial load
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
      { x: 0.35, y: 0.35, z: 0.35 },
      { x: 1, y: 1, z: 1, duration: 1.2, ease: 'back.out(1.3)' }
    ).fromTo(
      cluster.rotation,
      { y: -Math.PI * 0.85, x: 0.25 },
      { y: -0.28, x: 0.06, duration: 1.35, ease: 'power3.out' },
      '<'
    );

    arches.children.forEach((child, idx) => {
      tl.from(
        child.position,
        {
          y: '+=1.15',
          duration: 0.85,
          ease: 'elastic.out(1, 0.72)',
        },
        0.12 + idx * 0.07
      );
    });

    return () => {
      tl.kill();
    };
  }, []);

  // Kinetic playful ripple & full 360 turn on user pulse click
  useEffect(() => {
    if (pulseTrigger === 0) {
      return;
    }
    ensureGsapRegistered();

    const cluster = clusterRef.current;
    const arches = archesRef.current;
    if (!cluster || !arches) {
      return;
    }

    const tl = gsap.timeline({ overwrite: 'auto' });
    tl.to(cluster.rotation, {
      y: cluster.rotation.y + Math.PI * 2,
      duration: 1.35,
      ease: 'elastic.out(1, 0.78)',
    });

    arches.children.forEach((child, idx) => {
      tl.to(
        child.position,
        {
          y: 0.24 + idx * 0.045,
          duration: 0.28,
          yoyo: true,
          repeat: 1,
          ease: 'power2.out',
        },
        idx * 0.04
      );
    });

    return () => {
      tl.kill();
    };
  }, [pulseTrigger]);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    const damp = Math.min(1, delta * 3.2);

    const targetPosX = isDesktopLayout ? 1.68 : 0;
    const targetPosY = isDesktopLayout ? 0.05 : -1.72;
    const targetScale = isDesktopLayout ? 0.92 : 0.44;

    if (rootRef.current) {
      rootRef.current.position.x = THREE.MathUtils.lerp(
        rootRef.current.position.x,
        targetPosX,
        damp
      );
      rootRef.current.position.y = THREE.MathUtils.lerp(
        rootRef.current.position.y,
        targetPosY,
        damp
      );
      rootRef.current.scale.setScalar(
        THREE.MathUtils.lerp(rootRef.current.scale.x, targetScale, damp)
      );
    }

    if (clusterRef.current) {
      const targetTiltX = 0.08 - pointerRef.current.y * 0.16;
      const targetTiltY = -0.28 + pointerRef.current.x * 0.24 + Math.sin(t * 0.45) * 0.08;
      clusterRef.current.rotation.x = THREE.MathUtils.lerp(
        clusterRef.current.rotation.x,
        targetTiltX,
        damp
      );
      clusterRef.current.rotation.y = THREE.MathUtils.lerp(
        clusterRef.current.rotation.y,
        targetTiltY,
        damp * 0.65
      );
      clusterRef.current.position.y = Math.sin(t * 0.85) * 0.09;
    }

    if (haloOneRef.current) {
      haloOneRef.current.rotation.z += delta * 0.22;
      haloOneRef.current.rotation.x = 0.75 + Math.sin(t * 0.55) * 0.1;
    }

    if (haloTwoRef.current) {
      haloTwoRef.current.rotation.z -= delta * 0.18;
      haloTwoRef.current.rotation.y = -0.55 + Math.cos(t * 0.5) * 0.12;
    }

    if (satelliteGroupRef.current) {
      satelliteGroupRef.current.rotation.y += delta * 0.24;
    }
  });

  return (
    <>
      <AtmosphericSunMotes pointerRef={pointerRef} />

      <group
        ref={rootRef}
        position={[isDesktopLayout ? 1.68 : 0, isDesktopLayout ? 0.05 : -1.72, 0]}
        scale={isDesktopLayout ? 0.92 : 0.44}
      >
        <group ref={clusterRef}>
          {/* Luminous Floating Sun Core */}
          <Float speed={1.5} rotationIntensity={0.1} floatIntensity={0.25}>
            <mesh position={[0, 0.35, -0.55]}>
              <sphereGeometry args={[0.46, 36, 36]} />
              <meshStandardMaterial
                color="#FFEAD1"
                emissive="#F49D6E"
                emissiveIntensity={0.42}
                roughness={0.32}
              />
            </mesh>
          </Float>

          {/* Sculpted Montessori Ribbon Arches */}
          <group ref={archesRef} position={[0, -0.72, 0]}>
            {RIBBON_ARCHES.map((arch, idx) => (
              <mesh
                key={arch.color}
                geometry={archGeometries[idx]}
                position={[0, 0, arch.z]}
                rotation={[0, arch.tilt, 0]}
                castShadow
                receiveShadow
              >
                <meshStandardMaterial color={arch.color} roughness={0.58} metalness={0.05} />
              </mesh>
            ))}
          </group>

          {/* Fine Metallic & Pastel Orbital Halos */}
          <mesh ref={haloOneRef} position={[0, 0.05, 0]} rotation={[0.75, 0.35, 0]}>
            <torusGeometry args={[2.12, 0.022, 16, 100]} />
            <meshStandardMaterial color="#82B1B2" roughness={0.35} metalness={0.3} />
          </mesh>

          <mesh ref={haloTwoRef} position={[0, 0.05, 0]} rotation={[-0.65, -0.55, 0.35]}>
            <torusGeometry args={[2.46, 0.018, 16, 100]} />
            <meshStandardMaterial color="#E8A87C" roughness={0.35} metalness={0.28} />
          </mesh>

          {/* Orbiting Tactile Cubes, Clay Spheres & Faceted Amber Prisms */}
          <group ref={satelliteGroupRef}>
            <Float speed={1.9} rotationIntensity={0.65} floatIntensity={0.5}>
              <RoundedBox
                args={[0.44, 0.44, 0.44]}
                radius={0.1}
                smoothness={4}
                position={[2.05, 0.95, 0.45]}
                rotation={[0.45, 0.65, 0.25]}
                castShadow
              >
                <meshStandardMaterial color="#F2985E" roughness={0.55} metalness={0.05} />
              </RoundedBox>
            </Float>

            <Float speed={1.6} rotationIntensity={0.6} floatIntensity={0.45}>
              <RoundedBox
                args={[0.38, 0.38, 0.38]}
                radius={0.09}
                smoothness={4}
                position={[-2.0, -0.15, 0.8]}
                rotation={[0.35, -0.5, 0.4]}
                castShadow
              >
                <meshStandardMaterial color={BHC_PALETTE.teal} roughness={0.55} metalness={0.06} />
              </RoundedBox>
            </Float>

            <Float speed={2.1} rotationIntensity={0.75} floatIntensity={0.55}>
              <mesh position={[-1.55, 1.4, -0.55]} rotation={[0.4, 0.5, 0.2]} castShadow>
                <octahedronGeometry args={[0.28, 0]} />
                <meshStandardMaterial
                  color="#F3CA62"
                  emissive="#F3CA62"
                  emissiveIntensity={0.15}
                  roughness={0.38}
                  metalness={0.12}
                />
              </mesh>
            </Float>

            <Float speed={1.75} rotationIntensity={0.5} floatIntensity={0.5}>
              <mesh position={[1.55, -0.75, 1.05]} castShadow>
                <sphereGeometry args={[0.22, 28, 28]} />
                <meshStandardMaterial color={BHC_PALETTE.sage} roughness={0.5} metalness={0.05} />
              </mesh>
            </Float>

            <Float speed={1.85} rotationIntensity={0.65} floatIntensity={0.55}>
              <mesh position={[-1.35, -1.0, -0.95]} rotation={[0.7, 0.3, 0.2]} castShadow>
                <torusGeometry args={[0.26, 0.08, 18, 42]} />
                <meshStandardMaterial color="#FCE9E3" roughness={0.52} metalness={0.05} />
              </mesh>
            </Float>

            <Float speed={1.45} rotationIntensity={0.4} floatIntensity={0.4}>
              <mesh position={[1.35, 1.55, -0.85]} castShadow>
                <sphereGeometry args={[0.17, 24, 24]} />
                <meshStandardMaterial color="#DCEEEE" roughness={0.5} metalness={0.05} />
              </mesh>
            </Float>
          </group>
        </group>

        {/* Grounding Mist Contact Shadow — No visible disc */}
        <ContactShadows
          position={[0, -0.88, 0]}
          opacity={0.22}
          scale={7.2}
          blur={2.8}
          far={3.5}
          color="#174A4D"
        />
      </group>
    </>
  );
}

export function HeroPlayroomCanvas({
  pulseTrigger,
  fallback = null,
  className,
}: HeroPlayroomCanvasProps) {
  return (
    <ThreeCanvas
      className={className}
      shadows
      camera={{ position: [0, 0.45, 6.8], fov: 42 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      fallback={fallback}
    >
      <hemisphereLight args={['#fffdf8', '#f5e8d6', 1.3]} />
      <directionalLight
        position={[5, 7, 5]}
        intensity={1.65}
        color="#fff6e8"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <directionalLight position={[-5, 3, -3]} intensity={0.75} color="#dceeee" />
      <pointLight position={[1.8, 1.6, 3.2]} intensity={0.75} color="#fce9e3" />

      <BorderlessPlaySculpture pulseTrigger={pulseTrigger} />
    </ThreeCanvas>
  );
}
