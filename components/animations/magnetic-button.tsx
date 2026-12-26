'use client';

import { useRef, type ReactNode } from 'react';
import { ensureGsapRegistered, gsap, useGSAP } from '@/lib/animations/gsap';
import { cn } from '@/lib/utils';

export interface MagneticButtonProps {
  children: ReactNode;
  className?: string;
  innerClassName?: string;
  /** Maximum magnetic pull distance in pixels along X and Y axes. */
  strength?: number;
  disabled?: boolean;
}

/**
 * Cursor-magnetic wrapper for Links and CTA buttons.
 * Listens on a stationary outer hit area to prevent pointer-edge jitter
 * and disables automatically on touch devices and reduced motion.
 */
export function MagneticButton({
  children,
  className,
  innerClassName,
  strength = 10,
  disabled = false,
}: MagneticButtonProps) {
  const wrapperRef = useRef<HTMLSpanElement>(null);
  const targetRef = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      ensureGsapRegistered();
      const wrapper = wrapperRef.current;
      const target = targetRef.current;
      if (!wrapper || !target || disabled) {
        return;
      }

      const mm = gsap.matchMedia();

      mm.add(
        '(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)',
        () => {
          const xTo = gsap.quickTo(target, 'x', {
            duration: 0.4,
            ease: 'power3.out',
          });
          const yTo = gsap.quickTo(target, 'y', {
            duration: 0.4,
            ease: 'power3.out',
          });

          const handlePointerMove = (event: PointerEvent) => {
            const rect = wrapper.getBoundingClientRect();
            if (rect.width === 0 || rect.height === 0) {
              return;
            }

            const relX = (event.clientX - rect.left) / rect.width - 0.5;
            const relY = (event.clientY - rect.top) / rect.height - 0.5;

            const clampedX = Math.max(-0.5, Math.min(0.5, relX)) * 2;
            const clampedY = Math.max(-0.5, Math.min(0.5, relY)) * 2;

            xTo(clampedX * strength);
            yTo(clampedY * strength);
          };

          const handlePointerLeave = () => {
            gsap.to(target, {
              x: 0,
              y: 0,
              duration: 0.65,
              ease: 'elastic.out(1, 0.45)',
              overwrite: 'auto',
            });
          };

          wrapper.addEventListener('pointermove', handlePointerMove);
          wrapper.addEventListener('pointerleave', handlePointerLeave);

          return () => {
            wrapper.removeEventListener('pointermove', handlePointerMove);
            wrapper.removeEventListener('pointerleave', handlePointerLeave);
            gsap.set(target, { clearProps: 'transform' });
          };
        }
      );

      return () => {
        mm.revert();
      };
    },
    {
      scope: wrapperRef,
      dependencies: [strength, disabled],
    }
  );

  return (
    <span ref={wrapperRef} className={cn('inline-flex', className)}>
      <span ref={targetRef} className={cn('inline-flex', innerClassName)}>
        {children}
      </span>
    </span>
  );
}
