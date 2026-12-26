'use client';

import { ArrowRight, RotateCw, Sparkles } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRef, useState } from 'react';
import { MagneticButton } from '@/components/animations';
import { HeroPlayroomCanvas } from '@/components/Home/three/hero-playroom-canvas';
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

const trustMarks = ['Licensed Pediatric OT', 'Family-Centered', 'Designed for Ages 0–8'] as const;

const badgeCheckAsset = '/Home/figma-home-1183-10835-vector1.svg';

/**
 * Borderless geometric Montessori rainbow fallback used when WebGL is unavailable
 * or when prefers-reduced-motion: reduce is active.
 */
function GeometricHeroFallback() {
  return (
    <div className="pointer-events-none absolute inset-0 flex items-end justify-center pb-12 lg:items-center lg:justify-end lg:pb-0 lg:pr-[7%]">
      <svg
        viewBox="0 0 380 280"
        className="h-auto w-72 opacity-90 drop-shadow-[0_24px_48px_rgba(23,74,77,0.12)] sm:w-96 lg:w-120"
        aria-hidden="true"
      >
        <circle cx="195" cy="145" r="120" fill="#FFEAD1" opacity="0.38" />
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
  headlineLineOne = 'Parenting can feel overwhelming.',
  headlineLineTwo = 'Support should feel simple.',
  subtitle = 'Expert-informed resources, practical strategies and purposeful play to help parents navigate childhood development with confidence.',
  primaryCtaText = 'Explore Parent Resources',
  primaryCtaHref = '/parent-resources',
  secondaryCtaText = 'Explore Free Activities',
  secondaryCtaHref = '/explore?tab=activities',
}: HeroSectionProps) {
  const [pulseTrigger, setPulseTrigger] = useState(0);

  const sectionRef = useRef<HTMLElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const underlinePathRef = useRef<SVGPathElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const ctaGroupRef = useRef<HTMLDivElement>(null);
  const ctaSheenRef = useRef<HTMLSpanElement>(null);
  const trustGroupRef = useRef<HTMLDivElement>(null);
  const scrollCueRef = useRef<HTMLDivElement>(null);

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

        if (pillRef.current) {
          tl.from(pillRef.current, {
            y: -14,
            scale: 0.9,
            autoAlpha: 0,
            duration: 0.5,
            clearProps: 'transform,opacity,visibility',
          });
        }

        if (split?.words && split.words.length > 0) {
          tl.from(
            split.words,
            {
              yPercent: 105,
              rotateX: -20,
              autoAlpha: 0,
              duration: 0.78,
              stagger: 0.045,
              clearProps: 'transform,opacity,visibility',
            },
            '<0.08'
          );
        } else {
          tl.from(
            headline,
            {
              y: 30,
              autoAlpha: 0,
              duration: 0.75,
              clearProps: 'transform,opacity,visibility',
            },
            '<0.08'
          );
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
              duration: 0.75,
              ease: 'power2.inOut',
            },
            '<0.35'
          );
        }

        if (subtitleRef.current) {
          tl.from(
            subtitleRef.current,
            {
              y: 20,
              autoAlpha: 0,
              duration: 0.65,
              clearProps: 'transform,opacity,visibility',
            },
            '<0.14'
          );
        }

        if (ctaGroupRef.current) {
          tl.from(
            ctaGroupRef.current.children,
            {
              y: 18,
              scale: 0.92,
              autoAlpha: 0,
              duration: 0.55,
              stagger: 0.1,
              ease: 'back.out(1.5)',
              clearProps: 'transform,opacity,visibility',
            },
            '<0.12'
          );
        }

        if (trustGroupRef.current) {
          tl.from(
            trustGroupRef.current.children,
            {
              y: 14,
              scale: 0.9,
              autoAlpha: 0,
              duration: 0.5,
              stagger: 0.08,
              ease: 'back.out(1.6)',
              clearProps: 'transform,opacity,visibility',
            },
            '<0.14'
          );
        }

        // Periodic sheen highlight sweep across primary CTA button
        if (ctaSheenRef.current) {
          gsap.fromTo(
            ctaSheenRef.current,
            { xPercent: -130 },
            {
              xPercent: 240,
              duration: 1.2,
              repeat: -1,
              repeatDelay: 4.2,
              delay: 1.4,
              ease: 'power2.inOut',
            }
          );
        }

        // Calm breathing motion on bottom scroll cue
        if (scrollCueRef.current) {
          gsap.to(scrollCueRef.current, {
            y: 6,
            duration: 1.4,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut',
          });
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

  const handlePulseSculpture = () => {
    setPulseTrigger((prev) => prev + 1);
  };

  return (
    <section
      ref={sectionRef}
      className="relative isolate flex min-h-svh flex-col justify-between overflow-hidden bg-linear-to-b from-[#FFFDF8] via-[#FAF7F2] to-[#FDFDFC] pt-28 text-[#263238] sm:pt-32 lg:pt-36"
    >
      {/* Subtle Ambient Atmospheric Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-20 size-112 rounded-full bg-[#FCE9E3]/55 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[-6%] top-[12%] size-144 rounded-full bg-[#DCEEEE]/65 blur-3xl"
      />

      {/* Borderless Full-Bleed 3D Sculpture World */}
      <HeroPlayroomCanvas
        pulseTrigger={pulseTrigger}
        className="pointer-events-none absolute inset-0 z-10 h-full w-full"
        fallback={<GeometricHeroFallback />}
      />

      {/* Main Content Container */}
      <div className="relative z-20 mx-auto flex w-full max-w-7xl flex-1 items-start px-4 sm:px-8 lg:items-center">
        <div className="grid w-full items-center gap-8 lg:grid-cols-12">
          {/* Left Editorial Column */}
          <div className="relative flex flex-col items-center text-center lg:col-span-6 lg:items-start lg:text-left">
            {/* Soft text-contrast aura so copy stays ultra-crisp over drifting particles */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-8 -z-10 rounded-full bg-radial from-[#FFFDF8]/90 via-[#FFFDF8]/55 to-transparent blur-xl"
            />

            <div
              ref={pillRef}
              className="inline-flex items-center gap-2 rounded-full border border-[#FAE1D9] bg-[#FFFDF8]/90 px-3.5 py-1.5 font-manrope text-xs font-medium text-[#614840] shadow-2xs backdrop-blur-xs sm:text-sm"
            >
              <Sparkles className="size-3.5 text-[#F2985E]" />
              <span>Pediatric OT Guidance • Ages 0–8</span>
            </div>

            <div className="relative mt-5 max-w-2xl">
              <h1
                ref={headlineRef}
                className="font-nunito text-[clamp(34px,5.4vw,64px)] font-semibold leading-[1.1] tracking-[-0.028em] text-[#263238]"
              >
                <span className="block">{headlineLineOne}</span>
                <span className="mt-1.5 inline-block text-[#F2985E]">{headlineLineTwo}</span>
              </h1>

              {/* Animated Warm Brush Underline */}
              <svg
                aria-hidden="true"
                viewBox="0 0 320 18"
                fill="none"
                className="mx-auto mt-1.5 h-3.5 w-52 sm:w-64 lg:mx-0"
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
              className="mt-4 max-w-xl font-manrope text-sm leading-relaxed tracking-[-0.01em] text-[#515B60] sm:mt-5 sm:text-base sm:leading-7"
            >
              {subtitle}
            </p>

            {/* Primary & Secondary CTAs */}
            <div
              ref={ctaGroupRef}
              className="mt-7 flex flex-wrap items-center justify-center gap-3.5 sm:mt-9 lg:justify-start"
            >
              <MagneticButton strength={10}>
                <Link
                  href={primaryCtaHref}
                  className="group relative inline-flex min-w-20 items-center justify-center gap-2 overflow-hidden rounded-full border border-[#ACCBCB] bg-linear-to-b from-[#2F7D7E]/90 to-[#2F7D7E] px-6 py-3 font-nunito text-sm font-semibold leading-6 tracking-[-0.01em] text-[#F8FAFC] shadow-[0_10px_26px_rgba(23,74,77,0.18),inset_0px_-6px_2px_rgba(255,255,255,0.08)] transition-all hover:shadow-[0_14px_32px_rgba(23,74,77,0.24)] sm:text-base"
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
                  className="inline-flex min-w-20 items-center justify-center rounded-full border border-[#ACCBCB] bg-white/90 px-6 py-3 font-nunito text-sm font-medium leading-6 tracking-[-0.01em] text-[#263238] shadow-2xs backdrop-blur-xs transition-colors hover:border-[#2F7D7E] hover:bg-[#EDF6F2] sm:text-base"
                >
                  <span>{secondaryCtaText}</span>
                </Link>
              </MagneticButton>
            </div>

            {/* Trust Marks */}
            <div
              ref={trustGroupRef}
              className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 sm:mt-10 sm:gap-x-8 lg:justify-start"
            >
              {trustMarks.map((label) => (
                <div key={label} className="flex items-center gap-2">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#E9F1EE]">
                    <span className="flex size-4.5 items-center justify-center rounded-full bg-[#82B1B2]">
                      <Image src={badgeCheckAsset} alt="" width={13} height={13} />
                    </span>
                  </span>
                  <span className="whitespace-nowrap font-manrope text-xs font-medium leading-5 tracking-[-0.084px] text-[#493630] sm:text-sm">
                    {label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Half: Borderless Open-Air Stage Interactive Hit Area */}
          <div className="relative h-72 sm:h-84 lg:col-span-6 lg:h-128">
            <button
              type="button"
              onClick={handlePulseSculpture}
              aria-label="Spin the interactive 3D playroom sculpture"
              className="absolute inset-0 z-20 cursor-pointer bg-transparent focus:outline-none"
            />
            <div className="pointer-events-none absolute bottom-3 right-2 z-20 inline-flex items-center gap-1.5 rounded-full bg-white/75 px-3 py-1 font-nunito text-xs font-semibold text-[#174A4D] shadow-2xs backdrop-blur-xs sm:bottom-4 sm:right-4">
              <RotateCw className="size-3 text-[#2F7D7E]" />
              <span>Tap 3D world to spin</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Atmospheric Blend & Scroll Cue */}
      <div className="relative z-20 flex flex-col items-center pb-5 pt-2">
        <div
          ref={scrollCueRef}
          aria-hidden="true"
          className="flex flex-col items-center gap-1.5 text-[#7D8488]"
        >
          <span className="font-manrope text-[11px] font-medium uppercase tracking-[0.18em]">
            Scroll
          </span>
          <span className="h-5 w-px bg-linear-to-b from-[#2F7D7E]/60 to-transparent" />
        </div>
      </div>
    </section>
  );
}

export default HeroSection;
