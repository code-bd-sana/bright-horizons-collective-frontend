'use client';

import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { Flip } from 'gsap/Flip';
import { Observer } from 'gsap/Observer';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

let isRegistered = false;

export const BHC_EASE = {
  smooth: 'bhc.smooth',
  gentle: 'bhc.gentle',
  out: 'power3.out',
  inOut: 'power2.inOut',
} as const;

export const BHC_DURATION = {
  fast: 0.35,
  base: 0.75,
  slow: 1.05,
} as const;

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Registers core GSAP plugins and brand defaults once on the client.
 * Safe to invoke repeatedly across layouts and pages.
 */
export function ensureGsapRegistered(): void {
  if (isRegistered || typeof window === 'undefined') {
    return;
  }

  gsap.registerPlugin(
    useGSAP,
    ScrollTrigger,
    Flip,
    ScrollToPlugin,
    Observer,
    SplitText,
    CustomEase
  );

  CustomEase.create(BHC_EASE.smooth, '0.22, 1, 0.36, 1');
  CustomEase.create(BHC_EASE.gentle, '0.16, 1, 0.3, 1');

  gsap.defaults({
    ease: BHC_EASE.out,
    duration: BHC_DURATION.base,
  });

  ScrollTrigger.config({
    ignoreMobileResize: true,
  });

  isRegistered = true;
}

if (typeof window !== 'undefined') {
  ensureGsapRegistered();
}

export { CustomEase, Flip, gsap, Observer, ScrollToPlugin, ScrollTrigger, SplitText, useGSAP };
