'use client';

import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { MagneticButton } from '@/components/animations';
import { HeroPlayroomCanvas, type DragState } from '@/components/Home/three/hero-playroom-canvas';
import { BHC_EASE, ensureGsapRegistered, gsap, SplitText, useGSAP } from '@/lib/animations/gsap';

export interface HeroSectionProps {
  headlineLineOne?: string;
  headlineLineTwo?: string;
  subtitle?: string;
  primaryCtaText?: string;
  primaryCtaHref?: string;
  secondaryCtaText?: string;
  secondaryCtaHref?: string;
}

/**
 * Borderless geometric Montessori rainbow fallback used when WebGL is unavailable
 * or when prefers-reduced-motion: reduce is active.
 */
function GeometricHeroFallback() {
  return (
    <div className="pointer-events-none absolute inset-0 flex items-end justify-center pb-10 lg:items-center lg:justify-end lg:pb-0 lg:pr-[8%]">
      <svg
        viewBox="0 0 380 280"
        className="h-auto w-72 opacity-90 drop-shadow-[0_24px_48px_rgba(23,74,77,0.12)] sm:w-96 lg:w-116"
        aria-hidden="true"
      >
        <circle cx="195" cy="145" r="115" fill="#FFEAD1" opacity="0.35" />
        <path
          d="M 55 225 A 135 135 0 0 1 325 225"
          fill="none"
          stroke="#E27A62"
          strokeWidth="22"
          strokeLinecap="round"
        />
        <path
          d="M 82 225 A 108 108 0 0 1 298 225"
          fill="none"
          stroke="#F29F67"
          strokeWidth="22"
          strokeLinecap="round"
        />
        <path
          d="M 109 225 A 81 81 0 0 1 271 225"
          fill="none"
          stroke="#F3CB6E"
          strokeWidth="22"
          strokeLinecap="round"
        />
        <path
          d="M 136 225 A 54 54 0 0 1 244 225"
          fill="none"
          stroke="#7FB2B2"
          strokeWidth="22"
          strokeLinecap="round"
        />
        <path
          d="M 163 225 A 27 27 0 0 1 217 225"
          fill="none"
          stroke="#2F7D7E"
          strokeWidth="22"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

export function HeroSection({
  headlineLineOne = 'Parenting feels overwhelming.',
  headlineLineTwo = 'Support should feel simple.',
  subtitle = 'OT-guided resources and purposeful play for confident everyday parenting.',
  primaryCtaText = 'Explore Resources',
  primaryCtaHref = '/parent-resources',
  secondaryCtaText = 'Free Activities',
  secondaryCtaHref = '/explore?tab=activities',
}: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const underlinePathRef = useRef<SVGPathElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const ctaGroupRef = useRef<HTMLDivElement>(null);
  const ctaSheenRef = useRef<HTMLSpanElement>(null);
  const dragZoneRef = useRef<HTMLDivElement>(null);

  const dragStateRef = useRef<DragState>({
    isDragging: false,
    targetRotX: 0.1,
    targetRotY: -0.25,
    velX: 0,
    velY: 0,
  });

  // Direct 1:1 mouse drag rotation with smooth inertia across the right 3D zone
  useEffect(() => {
    const zone = dragZoneRef.current;
    if (!zone) {
      return;
    }

    let lastX = 0;
    let lastY = 0;

    const handlePointerDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      dragStateRef.current.isDragging = true;
      dragStateRef.current.velX = 0;
      dragStateRef.current.velY = 0;
      lastX = e.clientX;
      lastY = e.clientY;
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!dragStateRef.current.isDragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;

      const rotStepY = dx * 0.0085;
      const rotStepX = dy * 0.0065;

      dragStateRef.current.targetRotY += rotStepY;
      dragStateRef.current.targetRotX = Math.max(
        -0.48,
        Math.min(0.55, dragStateRef.current.targetRotX + rotStepX)
      );
      dragStateRef.current.velY = rotStepY * 0.35;
      dragStateRef.current.velX = rotStepX * 0.35;
    };

    const handlePointerUp = () => {
      dragStateRef.current.isDragging = false;
    };

    zone.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);

    return () => {
      zone.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, []);

  useGSAP(
    () => {
      ensureGsapRegistered();
      const section = sectionRef.current;
      const headline = headlineRef.current;
      if (!section || !headline) {
        return;
      }

      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        let split: SplitText | null = null;
        try {
          split = new SplitText(headline, { type: 'lines,words' });
        } catch {
          split = null;
        }

        const tl = gsap.timeline({ defaults: { ease: BHC_EASE.gentle } });

        if (split?.words && split.words.length > 0) {
          tl.from(split.words, {
            yPercent: 95,
            rotateX: -16,
            autoAlpha: 0,
            duration: 0.72,
            stagger: 0.04,
            clearProps: 'transform,opacity,visibility',
          });
        } else {
          tl.from(headline, {
            y: 26,
            autoAlpha: 0,
            duration: 0.7,
            clearProps: 'transform,opacity,visibility',
          });
        }

        if (underlinePathRef.current) {
          const length = underlinePathRef.current.getTotalLength();
          gsap.set(underlinePathRef.current, {
            strokeDasharray: length,
            strokeDashoffset: length,
          });
          tl.to(
            underlinePathRef.current,
            {
              strokeDashoffset: 0,
              duration: 0.7,
              ease: 'power2.inOut',
            },
            '<0.3'
          );
        }

        if (subtitleRef.current) {
          tl.from(
            subtitleRef.current,
            {
              y: 18,
              autoAlpha: 0,
              duration: 0.6,
              clearProps: 'transform,opacity,visibility',
            },
            '<0.14'
          );
        }

        if (ctaGroupRef.current) {
          tl.from(
            ctaGroupRef.current.children,
            {
              y: 16,
              scale: 0.94,
              autoAlpha: 0,
              duration: 0.55,
              stagger: 0.09,
              ease: 'back.out(1.4)',
              clearProps: 'transform,opacity,visibility',
            },
            '<0.12'
          );
        }

        if (ctaSheenRef.current) {
          gsap.fromTo(
            ctaSheenRef.current,
            { xPercent: -130 },
            {
              xPercent: 240,
              duration: 1.2,
              repeat: -1,
              repeatDelay: 4.5,
              delay: 1.3,
              ease: 'power2.inOut',
            }
          );
        }

        return () => {
          split?.revert();
        };
      });

      return () => {
        mm.revert();
      };
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      className="relative isolate flex min-h-svh items-center overflow-hidden bg-linear-to-b from-[#FFFDF8] via-[#FAF7F2] to-[#FDFDFC] pb-10 pt-24 text-[#263238] sm:pb-12 sm:pt-28"
    >
      {/* Subtle Seamless Atmospheric Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-20 size-104 rounded-full bg-[#FCE9E3]/45 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[-4%] top-[14%] size-136 rounded-full bg-[#DCEEEE]/55 blur-3xl"
      />

      {/* Full-Bleed Borderless 3D Atmosphere & Centerpiece */}
      <HeroPlayroomCanvas
        dragStateRef={dragStateRef}
        className="pointer-events-none absolute inset-0 z-10 h-full w-full"
        fallback={<GeometricHeroFallback />}
      />

      <div className="relative z-20 mx-auto w-full max-w-7xl px-4 sm:px-8">
        <div className="grid items-center gap-6 lg:grid-cols-12 lg:gap-6">
          {/* Left Bold Editorial Column (Large sizing, concise copy) */}
          <div className="relative flex flex-col items-center text-center lg:col-span-6 lg:items-start lg:text-left">
            {/* Soft text-contrast wash over deep background shapes */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-8 -z-10 rounded-full bg-radial from-[#FFFDF8]/75 via-[#FFFDF8]/40 to-transparent blur-xl"
            />

            <div className="max-w-2xl">
              <h1
                ref={headlineRef}
                className="font-nunito text-[clamp(36px,4.8vw,58px)] font-semibold leading-[1.1] tracking-[-0.028em] text-[#263238]"
              >
                <span className="block">{headlineLineOne}</span>
                <span className="mt-1.5 inline-block text-[#F2985E]">{headlineLineTwo}</span>
              </h1>

              {/* Animated Warm Underline */}
              <svg
                aria-hidden="true"
                viewBox="0 0 320 18"
                fill="none"
                className="mx-auto mt-2 h-3.5 w-52 sm:w-64 lg:mx-0"
              >
                <path
                  ref={underlinePathRef}
                  d="M4 12C76 4 198 3 316 11"
                  stroke="#F2B59F"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
              </svg>
            </div>

            <p
              ref={subtitleRef}
              className="mt-5 max-w-lg font-manrope text-base leading-relaxed tracking-[-0.01em] text-[#515B60] sm:text-lg sm:leading-7"
            >
              {subtitle}
            </p>

            {/* Bold Pill CTAs */}
            <div
              ref={ctaGroupRef}
              className="mt-7 flex flex-wrap items-center justify-center gap-4 sm:mt-8 lg:justify-start"
            >
              <MagneticButton strength={10}>
                <Link
                  href={primaryCtaHref}
                  className="group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full border border-[#ACCBCB] bg-linear-to-b from-[#2F7D7E]/90 to-[#2F7D7E] px-6.5 py-3.5 font-nunito text-base font-semibold leading-6 text-[#F8FAFC] shadow-[0_10px_26px_rgba(23,74,77,0.18)] transition-all hover:shadow-[0_14px_32px_rgba(23,74,77,0.24)]"
                >
                  <span
                    ref={ctaSheenRef}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-0 w-16 -skew-x-12 bg-linear-to-r from-transparent via-white/30 to-transparent"
                  />
                  <span className="relative z-10">{primaryCtaText}</span>
                  <ArrowRight
                    aria-hidden="true"
                    className="relative z-10 size-4 transition-transform duration-200 group-hover:translate-x-0.5"
                    strokeWidth={2}
                  />
                </Link>
              </MagneticButton>

              <MagneticButton strength={7}>
                <Link
                  href={secondaryCtaHref}
                  className="inline-flex items-center justify-center rounded-full border border-[#ACCBCB] bg-white/95 px-6.5 py-3.5 font-nunito text-base font-medium leading-6 text-[#263238] shadow-2xs transition-colors hover:border-[#2F7D7E] hover:bg-[#EDF6F2]"
                >
                  <span>{secondaryCtaText}</span>
                </Link>
              </MagneticButton>
            </div>
          </div>

          {/* Right Open-Air Drag Interaction Layer (Borderless & invisible) */}
          <div
            ref={dragZoneRef}
            className="h-80 w-full select-none sm:h-104 lg:col-span-6 lg:h-144 lg:cursor-grab lg:active:cursor-grabbing"
          />
        </div>
      </div>
    </section>
  );
}

export default HeroSection;
