'use client';

import { useRef, type ReactNode } from 'react';
import { BHC_DURATION, BHC_EASE, ensureGsapRegistered, gsap, useGSAP } from '@/lib/animations/gsap';

export type RevealDirection = 'up' | 'down' | 'left' | 'right' | 'none';

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  direction?: RevealDirection;
  distance?: number;
  duration?: number;
  delay?: number;
  stagger?: number;
  /** CSS selector scoped to this container when animating child items in sequence. */
  staggerSelector?: string;
  start?: string;
  once?: boolean;
}

const DIRECTION_OFFSETS: Record<RevealDirection, { x: number; y: number }> = {
  up: { x: 0, y: 1 },
  down: { x: 0, y: -1 },
  left: { x: 1, y: 0 },
  right: { x: -1, y: 0 },
  none: { x: 0, y: 0 },
};

/**
 * GSAP ScrollTrigger reveal primitive with automatic cleanup and reduced-motion support.
 */
export function ScrollReveal({
  children,
  className,
  direction = 'up',
  distance = 28,
  duration = BHC_DURATION.base,
  delay = 0,
  stagger = 0.08,
  staggerSelector,
  start = 'top 86%',
  once = true,
}: ScrollRevealProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      ensureGsapRegistered();
      const container = containerRef.current;
      if (!container) {
        return;
      }

      const targets = staggerSelector
        ? Array.from(container.querySelectorAll<HTMLElement>(staggerSelector))
        : [container];

      if (targets.length === 0) {
        return;
      }

      const offset = DIRECTION_OFFSETS[direction];
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from(targets, {
          autoAlpha: 0,
          x: offset.x * distance,
          y: offset.y * distance,
          duration,
          delay,
          stagger: targets.length > 1 ? stagger : 0,
          ease: BHC_EASE.smooth,
          clearProps: 'transform,opacity,visibility',
          scrollTrigger: {
            trigger: container,
            start,
            once,
            toggleActions: once ? 'play none none none' : 'play none none reverse',
          },
        });
      });

      return () => {
        mm.revert();
      };
    },
    {
      scope: containerRef,
      dependencies: [direction, distance, duration, delay, stagger, staggerSelector, start, once],
    }
  );

  return (
    <div ref={containerRef} className={className}>
      {children}
    </div>
  );
}
