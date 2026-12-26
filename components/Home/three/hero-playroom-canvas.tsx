'use client';

import { ContactShadows, Float, RoundedBox } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import * as THREE from 'three';
import { ThreeCanvas } from '@/components/animations/three-canvas';
import { ensureGsapRegistered, gsap } from '@/lib/animations/gsap';
import { BHC_PALETTE, disposeObject3D } from '@/lib/animations/three';

export interface DragState {
  isDragging: boolean;
  targetRotX: number;
  targetRotY: number;
  velX: number;
  velY: number;
}

interface HeroPlayroomCanvasProps {
  dragStateRef: React.RefObject<DragState>;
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

function createFlowingRibbonGeometry(
  points: [number, number, number][],
  radius: number
): THREE.TubeGeometry {
  const vectors = points.map(([x, y, z]) => new THREE.Vector3(x, y, z));
  const curve = new THREE.CatmullRomCurve3(vectors, false, 'catmullrom', 0.5);
  return new THREE.TubeGeometry(curve, 96, radius, 16, false);
}

const PEARL_COUNT = 18;

/**
 * Minimal architectural 3D background atmosphere:
 * Two sweeping satin silk ribbons + softly drifting depth pearls with subtle pointer parallax.
 */
function DeepBackgroundAtmosphere() {
  const bgGroupRef = useRef<THREE.Group>(null);
  const ribbonWarmRef = useRef<THREE.Mesh>(null);
  const ribbonTealRef = useRef<THREE.Mesh>(null);
  const pearlsRef = useRef<THREE.InstancedMesh>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const warmRibbonGeo = useMemo(
    () =>
      createFlowingRibbonGeometry(
        [
          [-8.5, -1.6, -4.4],
          [-4.2, 0.85, -3.4],
          [0.0, -0.55, -4.6],
          [4.2, 1.35, -3.8],
          [8.8, -0.2, -5.0],
        ],
        0.065
      ),
    []
  );

  const tealRibbonGeo = useMemo(
    () =>
      createFlowingRibbonGeometry(
        [
          [-8.2, 1.55, -5.0],
          [-3.8, -0.95, -3.9],
          [0.8, 1.15, -4.8],
          [5.0, -1.25, -3.7],
          [8.6, 0.75, -5.2],
        ],
        0.048
      ),
    []
  );

  const pearls = useMemo(() => {
    const hash = (n: number) => {
      const s = Math.sin(n) * 43758.5453123;
      return s - Math.floor(s);
    };

    return Array.from({ length: PEARL_COUNT }, (_, i) => {
      const r1 = hash(i * 19.31 + 2.1);
      const r2 = hash(i * 47.17 + 5.7);
      const r3 = hash(i * 83.43 + 8.3);
      return {
        x: (r1 - 0.5) * 12.5,
        y: (r2 - 0.5) * 5.2,
        z: -2.2 - r3 * 3.4,
        speed: 0.1 + r1 * 0.12,
        phase: r2 * Math.PI * 2,
        scale: 0.08 + r3 * 0.14,
      };
    });
  }, []);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  useEffect(() => {
    const group = bgGroupRef.current;
    return () => {
      warmRibbonGeo.dispose();
      tealRibbonGeo.dispose();
      if (group) {
        disposeObject3D(group);
      }
    };
  }, [warmRibbonGeo, tealRibbonGeo]);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    const damp = Math.min(1, delta * 2.5);

    if (bgGroupRef.current) {
      bgGroupRef.current.position.x = THREE.MathUtils.lerp(
        bgGroupRef.current.position.x,
        -pointerRef.current.x * 0.28,
        damp
      );
      bgGroupRef.current.position.y = THREE.MathUtils.lerp(
        bgGroupRef.current.position.y,
        -pointerRef.current.y * 0.18,
        damp
      );
    }

    if (ribbonWarmRef.current) {
      ribbonWarmRef.current.rotation.x = Math.sin(t * 0.35) * 0.08;
      ribbonWarmRef.current.position.y = Math.sin(t * 0.45) * 0.12;
    }

    if (ribbonTealRef.current) {
      ribbonTealRef.current.rotation.x = Math.cos(t * 0.3) * 0.08;
      ribbonTealRef.current.position.y = Math.cos(t * 0.4) * 0.14;
    }

    const mesh = pearlsRef.current;
    if (mesh) {
      for (let i = 0; i < PEARL_COUNT; i++) {
        const p = pearls[i];
        const y = p.y + Math.sin(t * p.speed * 3 + p.phase) * 0.32;
        const x = p.x + Math.cos(t * p.speed * 2 + p.phase) * 0.18;
        dummy.position.set(x, y, p.z);
        dummy.scale.setScalar(p.scale);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group ref={bgGroupRef}>
      {/* Flowing Warm Peach Silk 3D Ribbon */}
      <mesh ref={ribbonWarmRef} geometry={warmRibbonGeo}>
        <meshStandardMaterial
          color="#F3CBB3"
          roughness={0.35}
          metalness={0.1}
          transparent
          opacity={0.46}
        />
      </mesh>

      {/* Counter-Flowing Sage Teal Silk 3D Ribbon */}
      <mesh ref={ribbonTealRef} geometry={tealRibbonGeo}>
        <meshStandardMaterial
          color="#A8CFD0"
          roughness={0.35}
          metalness={0.12}
          transparent
          opacity={0.42}
        />
      </mesh>

      {/* Drifting Frosted Depth Pearls */}
      <instancedMesh ref={pearlsRef} args={[undefined, undefined, PEARL_COUNT]}>
        <sphereGeometry args={[1, 20, 20]} />
        <meshStandardMaterial
          color="#FFF3E6"
          roughness={0.3}
          metalness={0.05}
          transparent
          opacity={0.55}
        />
      </instancedMesh>

      {/* Subtle Floating Sculptural Ring Accent Left */}
      <Float speed={1.15} rotationIntensity={0.3} floatIntensity={0.35}>
        <mesh position={[-3.35, -1.25, -3.5]} rotation={[0.68, 0.28, 0.35]}>
          <torusGeometry args={[0.36, 0.065, 16, 48]} />
          <meshStandardMaterial
            color="#CFE5E5"
            roughness={0.45}
            metalness={0.08}
            transparent
            opacity={0.62}
          />
        </mesh>
      </Float>

      {/* Subtle Floating Faceted Charm Top-Left */}
      <Float speed={1.05} rotationIntensity={0.35} floatIntensity={0.3}>
        <mesh position={[-4.05, 1.48, -3.7]} rotation={[0.4, 0.5, 0.2]}>
          <octahedronGeometry args={[0.24, 0]} />
          <meshStandardMaterial
            color="#F7D6BA"
            roughness={0.42}
            metalness={0.08}
            transparent
            opacity={0.6}
          />
        </mesh>
      </Float>
    </group>
  );
}

function InteractiveSculpture({ dragStateRef }: { dragStateRef: React.RefObject<DragState> }) {
  const { viewport } = useThree();
  const stageRootRef = useRef<THREE.Group>(null);
  const clusterRef = useRef<THREE.Group>(null);
  const archesRef = useRef<THREE.Group>(null);
  const haloOneRef = useRef<THREE.Mesh>(null);
  const haloTwoRef = useRef<THREE.Mesh>(null);

  const archGeometries = useMemo(
    () => RIBBON_ARCHES.map((a) => createSculptedArch(a.outer, a.inner, a.depth)),
    []
  );

  const isDesktop = viewport.width >= 7.2;

  useEffect(() => {
    const stageRoot = stageRootRef.current;
    return () => {
      for (const geo of archGeometries) {
        geo.dispose();
      }
      if (stageRoot) {
        disposeObject3D(stageRoot);
      }
    };
  }, [archGeometries]);

  // Crisp elastic assembly entrance on mount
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
      { x: 0.48, y: 0.48, z: 0.48 },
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

  useFrame((_, delta) => {
    const damp = Math.min(1, delta * 7.5);
    const drag = dragStateRef.current;

    const targetPosX = isDesktop ? 1.82 : 0;
    const targetPosY = isDesktop ? -0.05 : -1.48;
    const targetScale = isDesktop ? 0.94 : 0.46;

    if (stageRootRef.current) {
      stageRootRef.current.position.x = THREE.MathUtils.lerp(
        stageRootRef.current.position.x,
        targetPosX,
        damp
      );
      stageRootRef.current.position.y = THREE.MathUtils.lerp(
        stageRootRef.current.position.y,
        targetPosY,
        damp
      );
      stageRootRef.current.scale.setScalar(
        THREE.MathUtils.lerp(stageRootRef.current.scale.x, targetScale, damp)
      );
    }

    if (clusterRef.current && drag) {
      if (!drag.isDragging) {
        drag.targetRotY += drag.velY;
        drag.targetRotX = Math.max(-0.48, Math.min(0.55, drag.targetRotX + drag.velX));
        drag.velX *= 0.92;
        drag.velY *= 0.92;
      }

      clusterRef.current.rotation.y = THREE.MathUtils.lerp(
        clusterRef.current.rotation.y,
        drag.targetRotY,
        damp
      );
      clusterRef.current.rotation.x = THREE.MathUtils.lerp(
        clusterRef.current.rotation.x,
        drag.targetRotX,
        damp
      );
    }

    if (haloOneRef.current) {
      haloOneRef.current.rotation.z += delta * 0.25;
    }
    if (haloTwoRef.current) {
      haloTwoRef.current.rotation.z -= delta * 0.18;
    }
  });

  return (
    <group
      ref={stageRootRef}
      position={[isDesktop ? 1.82 : 0, isDesktop ? -0.05 : -1.48, 0]}
      scale={isDesktop ? 0.94 : 0.46}
    >
      <group ref={clusterRef} rotation={[0.1, -0.25, 0]}>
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

      {/* Baked Contact Shadow under the Sculpture */}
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
    </group>
  );
}

export function HeroPlayroomCanvas({
  dragStateRef,
  fallback = null,
  className,
}: HeroPlayroomCanvasProps) {
  return (
    <ThreeCanvas
      className={className}
      dpr={[1, 1.5]}
      camera={{ position: [0, 0.45, 6.7], fov: 42 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      fallback={fallback}
    >
      <hemisphereLight args={['#fffdf8', '#f3e5d2', 1.35]} />
      <directionalLight position={[5, 7, 5]} intensity={1.5} color="#fff6e8" />
      <directionalLight position={[-5, 3, -3]} intensity={0.75} color="#dceeee" />
      <pointLight position={[1.5, 1.5, 3]} intensity={0.6} color="#fce9e3" />

      <DeepBackgroundAtmosphere />
      <InteractiveSculpture dragStateRef={dragStateRef} />
    </ThreeCanvas>
  );
}
