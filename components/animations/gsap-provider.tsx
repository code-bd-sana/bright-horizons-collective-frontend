'use client';

import { useEffect, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { ensureGsapRegistered, ScrollTrigger } from '@/lib/animations/gsap';

interface GsapProviderProps {
  children: ReactNode;
}

/**
 * Registers GSAP plugins once on mount and keeps ScrollTrigger coordinates
 * synced across Next.js App Router navigations and webfont loading.
 */
export function GsapProvider({ children }: GsapProviderProps) {
  const pathname = usePathname();

  useEffect(() => {
    ensureGsapRegistered();

    let cancelled = false;
    const rafId = window.requestAnimationFrame(() => {
      if (!cancelled) {
        ScrollTrigger.refresh();
      }
    });

    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) {
          ScrollTrigger.refresh();
        }
      });
    }

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
    };
  }, [pathname]);

  return <>{children}</>;
}
