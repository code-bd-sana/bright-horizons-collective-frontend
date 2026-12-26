'use client';

import dynamic from 'next/dynamic';
import {
  Suspense,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type ReactNode,
} from 'react';
import type { Canvas } from '@react-three/fiber';
import { shouldEnable3D } from '@/lib/animations/three';

const DynamicR3FCanvas = dynamic(() => import('@react-three/fiber').then((mod) => mod.Canvas), {
  ssr: false,
});

type R3FCanvasProps = ComponentProps<typeof Canvas>;

export interface ThreeCanvasProps extends Omit<R3FCanvasProps, 'children'> {
  children: ReactNode;
  className?: string;
  /** Rendered while mounting, when WebGL is unavailable, or when reduced motion is active. */
  fallback?: ReactNode;
  /** Pauses the render loop whenever the container scrolls out of the viewport. */
  pauseWhenOffscreen?: boolean;
}

function subscribeReducedMotion(onStoreChange: () => void): () => void {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return () => {};
  }

  const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  mediaQuery.addEventListener('change', onStoreChange);
  return () => {
    mediaQuery.removeEventListener('change', onStoreChange);
  };
}

function getClient3DSnapshot(): boolean {
  return shouldEnable3D();
}

function getServer3DSnapshot(): boolean {
  return false;
}

/**
 * Hydration-safe Three.js / React Three Fiber canvas wrapper with DPR clamping,
 * off-screen frame pausing, and graceful WebGL / reduced-motion fallback.
 */
export function ThreeCanvas({
  children,
  className,
  fallback = null,
  pauseWhenOffscreen = true,
  dpr = [1, 2],
  gl,
  frameloop = 'always',
  ...canvasProps
}: ThreeCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(true);

  const canRender3D = useSyncExternalStore(
    subscribeReducedMotion,
    getClient3DSnapshot,
    getServer3DSnapshot
  );

  useEffect(() => {
    if (!canRender3D || !pauseWhenOffscreen || !containerRef.current) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      { rootMargin: '120px 0px' }
    );

    observer.observe(containerRef.current);

    return () => {
      observer.disconnect();
    };
  }, [canRender3D, pauseWhenOffscreen]);

  const effectiveFrameloop = pauseWhenOffscreen && !isVisible ? 'never' : frameloop;

  return (
    <div ref={containerRef} className={className}>
      {canRender3D ? (
        <Suspense fallback={fallback}>
          <DynamicR3FCanvas
            dpr={dpr}
            frameloop={effectiveFrameloop}
            gl={{
              antialias: true,
              alpha: true,
              powerPreference: 'high-performance',
              ...gl,
            }}
            {...canvasProps}
          >
            {children}
          </DynamicR3FCanvas>
        </Suspense>
      ) : (
        fallback
      )}
    </div>
  );
}
