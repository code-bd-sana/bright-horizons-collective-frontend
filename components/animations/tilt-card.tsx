'use client';

import { useRef, type ReactNode } from 'react';
import { ensureGsapRegistered, gsap, useGSAP } from '@/lib/animations/gsap';
import { cn } from '@/lib/utils';

export interface TiltCardProps {
  children: ReactNode;
  className?: string;
  /** Maximum tilt angle in degrees along X and Y axes. */
  maxTilt?: number;
  /** CSS perspective distance in pixels. */
  perspective?: number;
  /** Subtle hover zoom factor. */
  scaleOnHover?: number;
  /** Enables a warm pointer-tracked highlight overlay inside the card. */
  glare?: boolean;
  /** CSS color string for the radial glare gradient center. */
  glareColor?: string;
  /** Maximum opacity of the glare spotlight while hovered. */
  glareOpacity?: number;
  disabled?: boolean;
}

/**
 * Interactive 3D perspective card driven by GSAP quickTo.
 * Automatically disables pointer tilt on touch devices and when reduced motion is enabled.
 */
export function TiltCard({
  children,
  className,
  maxTilt = 7,
  perspective = 1000,
  scaleOnHover = 1.015,
  glare = true,
  glareColor = 'rgba(255, 253, 248, 0.55)',
  glareOpacity = 0.45,
  disabled = false,
}: TiltCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const glareRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      ensureGsapRegistered();
      const card = cardRef.current;
      if (!card || disabled) {
        return;
      }

      const mm = gsap.matchMedia();

      mm.add(
        '(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)',
        () => {
          gsap.set(card, {
            transformPerspective: perspective,
            transformStyle: 'preserve-3d',
          });

          const rotateXTo = gsap.quickTo(card, 'rotationX', {
            duration: 0.45,
            ease: 'power3.out',
          });
          const rotateYTo = gsap.quickTo(card, 'rotationY', {
            duration: 0.45,
            ease: 'power3.out',
          });
          const scaleTo = gsap.quickTo(card, 'scale', {
            duration: 0.45,
            ease: 'power3.out',
          });

          const glareEl = glareRef.current;
          const glareXTo =
            glare && glareEl
              ? gsap.quickTo(glareEl, 'x', { duration: 0.35, ease: 'power3.out' })
              : null;
          const glareYTo =
            glare && glareEl
              ? gsap.quickTo(glareEl, 'y', { duration: 0.35, ease: 'power3.out' })
              : null;
          const glareOpacityTo =
            glare && glareEl
              ? gsap.quickTo(glareEl, 'autoAlpha', { duration: 0.3, ease: 'power2.out' })
              : null;

          const handlePointerMove = (event: PointerEvent) => {
            const rect = card.getBoundingClientRect();
            if (rect.width === 0 || rect.height === 0) {
              return;
            }

            const relX = (event.clientX - rect.left) / rect.width;
            const relY = (event.clientY - rect.top) / rect.height;

            const clampedX = Math.max(0, Math.min(1, relX));
            const clampedY = Math.max(0, Math.min(1, relY));

            rotateYTo((clampedX - 0.5) * 2 * maxTilt);
            rotateXTo((0.5 - clampedY) * 2 * maxTilt);
            scaleTo(scaleOnHover);

            if (glareXTo && glareYTo && glareOpacityTo) {
              glareXTo(clampedX * rect.width);
              glareYTo(clampedY * rect.height);
              glareOpacityTo(glareOpacity);
            }
          };

          const handlePointerLeave = () => {
            rotateXTo(0);
            rotateYTo(0);
            scaleTo(1);
            glareOpacityTo?.(0);
          };

          card.addEventListener('pointermove', handlePointerMove);
          card.addEventListener('pointerleave', handlePointerLeave);

          return () => {
            card.removeEventListener('pointermove', handlePointerMove);
            card.removeEventListener('pointerleave', handlePointerLeave);
            gsap.set(card, { clearProps: 'transform,transformPerspective,transformStyle' });
            if (glareEl) {
              gsap.set(glareEl, { clearProps: 'transform,opacity,visibility' });
            }
          };
        }
      );

      return () => {
        mm.revert();
      };
    },
    {
      scope: cardRef,
      dependencies: [maxTilt, perspective, scaleOnHover, glare, glareOpacity, disabled],
    }
  );

  return (
    <div ref={cardRef} className={cn('relative transform-3d', className)}>
      {children}
      {glare && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
        >
          <div
            ref={glareRef}
            className="invisible absolute left-0 top-0 size-72 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-0"
            style={{
              background: `radial-gradient(circle, ${glareColor} 0%, transparent 70%)`,
            }}
          />
        </div>
      )}
    </div>
  );
}
