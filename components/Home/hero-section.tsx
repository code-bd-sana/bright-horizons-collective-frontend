'use client';

import { ArrowRight, Check } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRef } from 'react';
import { MagneticButton, TiltCard } from '@/components/animations';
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

const toolkitItems = [
  'Big emotions reset',
  'Sensory play ideas',
  'Bedtime routine visual',
  'Milestone checklist',
];

const trustMarks = ['Licensed Pediatric OT', 'Family-Centered', 'Designed for Ages 0–8'] as const;

const heroAssets = {
  badgeCheck: '/Home/figma-home-1183-10835-vector1.svg',
  photo: '/Home/figma-home-1183-10835-image108.png',
  planStars: '/Home/figma-home-1183-10835-image10.png',
  sparkle: '/Home/figma-home-1183-10835-image112.png',
  streakCreature: '/Home/figma-home-1183-10835-image24.png',
} as const;

export function HeroSection({
  headlineLineOne = 'Parenting can feel overwhelming.',
  headlineLineTwo = 'Support should feel simple.',
  subtitle = 'Expert-informed resources, practical strategies and purposeful play to help parents navigate childhood development with confidence.',
  primaryCtaText = 'Explore Parent Resources',
  primaryCtaHref = '/parent-resources',
  secondaryCtaText = 'Explore Free Activities',
  secondaryCtaHref = '/explore?tab=activities',
}: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const ctaGroupRef = useRef<HTMLDivElement>(null);
  const trustGroupRef = useRef<HTMLDivElement>(null);
  const portalParallaxRef = useRef<HTMLDivElement>(null);
  const portalRef = useRef<HTMLDivElement>(null);
  const toolkitParallaxRef = useRef<HTMLDivElement>(null);
  const toolkitRef = useRef<HTMLDivElement>(null);
  const otBadgeParallaxRef = useRef<HTMLDivElement>(null);
  const otBadgeRef = useRef<HTMLDivElement>(null);
  const fourthCheckRef = useRef<HTMLSpanElement>(null);
  const fourthCheckIconRef = useRef<SVGSVGElement>(null);
  const fourthLabelRef = useRef<HTMLSpanElement>(null);
  const sparkleRef = useRef<HTMLDivElement>(null);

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
            rotateX: -14,
            autoAlpha: 0,
            duration: 0.8,
            stagger: 0.045,
            clearProps: 'transform,opacity,visibility',
          });
        } else {
          tl.from(headline, {
            y: 30,
            autoAlpha: 0,
            duration: 0.8,
            clearProps: 'transform,opacity,visibility',
          });
        }

        if (sparkleRef.current) {
          tl.fromTo(
            sparkleRef.current,
            { scale: 0.4, rotation: 35, autoAlpha: 0 },
            { scale: 1, rotation: 81.16, autoAlpha: 1, duration: 0.75, ease: 'back.out(1.8)' },
            '<0.15'
          );
        }

        if (subtitleRef.current) {
          tl.from(
            subtitleRef.current,
            {
              y: 22,
              autoAlpha: 0,
              duration: 0.7,
              clearProps: 'transform,opacity,visibility',
            },
            '<0.18'
          );
        }

        if (ctaGroupRef.current) {
          tl.from(
            ctaGroupRef.current.children,
            {
              y: 18,
              scale: 0.94,
              autoAlpha: 0,
              duration: 0.6,
              stagger: 0.1,
              clearProps: 'transform,opacity,visibility',
            },
            '<0.15'
          );
        }

        if (trustGroupRef.current) {
          tl.from(
            trustGroupRef.current.children,
            {
              y: 16,
              scale: 0.9,
              autoAlpha: 0,
              duration: 0.55,
              stagger: 0.09,
              ease: 'back.out(1.6)',
              clearProps: 'transform,opacity,visibility',
            },
            '<0.18'
          );
        }

        if (portalRef.current) {
          tl.from(
            portalRef.current,
            {
              y: 44,
              scale: 0.95,
              autoAlpha: 0,
              duration: 0.95,
              ease: BHC_EASE.smooth,
              clearProps: 'transform,opacity,visibility',
            },
            '<0.1'
          );
        }

        if (toolkitRef.current) {
          tl.from(
            toolkitRef.current,
            {
              x: -36,
              y: 36,
              rotation: -14,
              autoAlpha: 0,
              duration: 0.8,
              ease: 'back.out(1.4)',
              clearProps: 'opacity,visibility',
            },
            '<0.2'
          );
        }

        if (otBadgeRef.current) {
          tl.from(
            otBadgeRef.current,
            {
              x: 36,
              y: 30,
              rotation: 28,
              autoAlpha: 0,
              duration: 0.8,
              ease: 'back.out(1.5)',
              clearProps: 'opacity,visibility',
            },
            '<0.08'
          );
        }

        // Gentle post-landing interaction: check off the 4th Parent Toolkit item
        if (fourthCheckRef.current && fourthCheckIconRef.current && fourthLabelRef.current) {
          tl.to(
            fourthCheckRef.current,
            {
              backgroundColor: '#2F7D7E',
              borderColor: '#2F7D7E',
              scale: 1.15,
              duration: 0.25,
              ease: 'power2.out',
            },
            '+=0.35'
          )
            .to(fourthCheckRef.current, { scale: 1, duration: 0.25, ease: 'back.out(2)' })
            .to(
              fourthCheckIconRef.current,
              { scale: 1, autoAlpha: 1, duration: 0.25, ease: 'back.out(2)' },
              '<'
            )
            .to(fourthLabelRef.current, { color: '#7D8488', duration: 0.3 }, '<');
        }

        // Scroll parallax drift across separate outer wrappers (no conflict with entrance timeline)
        if (portalParallaxRef.current) {
          gsap.to(portalParallaxRef.current, {
            scale: 1.03,
            y: -24,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top top',
              end: 'bottom top',
              scrub: 0.8,
            },
          });
        }

        if (toolkitParallaxRef.current) {
          gsap.to(toolkitParallaxRef.current, {
            y: -70,
            rotation: 2.5,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top top',
              end: 'bottom top',
              scrub: 0.8,
            },
          });
        }

        if (otBadgeParallaxRef.current) {
          gsap.to(otBadgeParallaxRef.current, {
            y: -90,
            rotation: -4,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top top',
              end: 'bottom top',
              scrub: 0.8,
            },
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

  return (
    <section
      ref={sectionRef}
      className="relative isolate flex min-h-[92svh] flex-col justify-between overflow-hidden bg-linear-to-b from-[#FFFDF8] via-[#FDFDFC] to-[#FDFDFC] pt-28 text-[#263238] sm:pt-32 lg:pt-38"
    >
      {/* Subtle Architectural Graph Texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-16 mx-auto h-135 max-w-6xl opacity-35"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(47, 125, 126, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(47, 125, 126, 0.08) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
          maskImage: 'radial-gradient(ellipse 65% 60% at 50% 42%, black 25%, transparent 80%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 65% 60% at 50% 42%, black 25%, transparent 80%)',
        }}
      />

      {/* Ambient 3D Montessori Playroom Stage */}
      <HeroPlayroomCanvas />

      {/* Hero Editorial Copy + CTAs + Trust Marks */}
      <div className="relative z-20 mx-auto flex w-full max-w-5xl flex-col items-center px-4 text-center sm:px-6 lg:px-8">
        <div className="relative max-w-4xl">
          <h1
            ref={headlineRef}
            className="font-nunito text-[clamp(30px,5.6vw,58px)] font-semibold leading-[1.13] tracking-tight text-[#263238]"
          >
            <span className="block">{headlineLineOne}</span>
            <span className="mt-1.5 block text-[#F2985E]">{headlineLineTwo}</span>
          </h1>

          <div
            ref={sparkleRef}
            aria-hidden="true"
            className="pointer-events-none absolute -right-4 -top-6 hidden size-16 sm:-right-12 sm:-top-5 sm:block lg:-right-16 lg:size-24"
          >
            <Image
              src={heroAssets.sparkle}
              alt=""
              fill
              sizes="96px"
              className="rotate-[81.16deg] object-contain"
            />
          </div>
        </div>

        <p
          ref={subtitleRef}
          className="mt-4 max-w-2xl font-manrope text-sm leading-relaxed tracking-[-0.01em] text-[#607077] sm:mt-5 sm:text-base sm:leading-7"
        >
          {subtitle}
        </p>

        <div
          ref={ctaGroupRef}
          className="mt-7 flex flex-wrap items-center justify-center gap-3.5 sm:mt-8"
        >
          <MagneticButton strength={9}>
            <Link
              href={primaryCtaHref}
              className="group inline-flex min-w-20 items-center justify-center gap-2 rounded-full border border-[#ACCBCB] bg-linear-to-b from-[#2F7D7E]/85 to-[#2F7D7E] px-5.5 py-3 font-nunito text-sm font-semibold leading-6 tracking-[-0.01em] text-[#F8FAFC] shadow-[0_8px_22px_rgba(23,74,77,0.16),inset_0px_-6px_2px_rgba(255,255,255,0.08)] transition-all hover:shadow-[0_12px_28px_rgba(23,74,77,0.22)] sm:text-base"
            >
              <span>{primaryCtaText}</span>
              <ArrowRight
                aria-hidden="true"
                className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
                strokeWidth={2}
              />
            </Link>
          </MagneticButton>

          <MagneticButton strength={7}>
            <Link
              href={secondaryCtaHref}
              className="inline-flex min-w-20 items-center justify-center rounded-full border border-[#ACCBCB] bg-white/90 px-5.5 py-3 font-nunito text-sm font-medium leading-6 tracking-[-0.01em] text-[#263238] backdrop-blur-xs transition-colors hover:border-[#2F7D7E] hover:bg-[#EDF6F2] sm:text-base"
            >
              <span>{secondaryCtaText}</span>
            </Link>
          </MagneticButton>
        </div>

        <div
          ref={trustGroupRef}
          className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 sm:mt-9 sm:gap-x-9"
        >
          {trustMarks.map((label) => (
            <div key={label} className="flex items-center gap-2 sm:flex-col sm:gap-2">
              <span className="flex size-7 items-center justify-center rounded-full bg-[#E9F1EE] sm:size-8">
                <span className="flex size-4.5 items-center justify-center rounded-full bg-[#82B1B2] sm:size-5">
                  <Image src={heroAssets.badgeCheck} alt="" width={14} height={14} />
                </span>
              </span>
              <span className="whitespace-nowrap font-manrope text-xs leading-5 tracking-[-0.084px] text-[#493630] sm:text-sm">
                {label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Spatial Meadow Arch Portal & Floating Tactile Cards */}
      <div className="relative z-20 mx-auto mt-8 w-full max-w-6xl px-4 sm:mt-11 sm:px-8">
        <div className="relative mx-auto flex max-w-5xl items-end justify-center">
          {/* Left Floating Parent Toolkit Card */}
          <div
            ref={toolkitParallaxRef}
            className="hidden md:block md:absolute md:-left-2 md:bottom-14 lg:-left-8 lg:bottom-20 z-30"
          >
            <div ref={toolkitRef} className="rotate-[-7.5deg]">
              <TiltCard
                maxTilt={8}
                scaleOnHover={1.03}
                className="w-68 rounded-2xl border-2 border-white/75 bg-[#F9F3ED]/95 px-5.5 py-4.5 shadow-[0_14px_34px_rgba(23,74,77,0.16)] backdrop-blur-sm"
              >
                <div className="pointer-events-none absolute -left-8 -top-9 size-22">
                  <Image
                    src={heroAssets.planStars}
                    alt=""
                    fill
                    sizes="88px"
                    className="rotate-24 object-contain"
                  />
                </div>
                <p className="font-manrope text-xs font-semibold uppercase leading-4.5 tracking-[0.48px] text-[#263238]">
                  Parent Toolkit
                </p>
                <div className="mt-2.5 flex flex-col gap-2">
                  {toolkitItems.map((item, index) => {
                    const isFourth = index === 3;
                    return (
                      <div key={item} className="flex items-center gap-2.5">
                        <span
                          ref={isFourth ? fourthCheckRef : undefined}
                          className={`flex size-4.5 shrink-0 items-center justify-center rounded-full border-2 ${
                            isFourth ? 'border-[#D5E5E5] bg-white' : 'border-[#2F7D7E] bg-[#2F7D7E]'
                          }`}
                        >
                          <Check
                            ref={isFourth ? fourthCheckIconRef : undefined}
                            aria-hidden="true"
                            className={`size-2.5 text-white ${
                              isFourth ? 'invisible scale-0 opacity-0' : ''
                            }`}
                            strokeWidth={3}
                          />
                        </span>
                        <span
                          ref={isFourth ? fourthLabelRef : undefined}
                          className={`whitespace-nowrap font-nunito text-xs font-medium leading-4 ${
                            isFourth ? 'text-[#263238]' : 'text-[#7D8488]'
                          }`}
                        >
                          {item}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </TiltCard>
            </div>
          </div>

          {/* Sculpted Arch Window around Hero Meadow Photo */}
          <div ref={portalParallaxRef} className="w-full max-w-4xl">
            <div
              ref={portalRef}
              className="relative h-64 w-full overflow-hidden rounded-t-[130px] rounded-b-3xl border-4 border-b-0 border-white/80 bg-[#EDF6F2] shadow-[0_-10px_48px_rgba(23,74,77,0.09)] sm:h-88 sm:rounded-t-[200px] lg:h-112 lg:rounded-t-[260px]"
            >
              <Image
                src={heroAssets.photo}
                alt="Children celebrating in a sunny flower field"
                fill
                priority
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 92vw, 960px"
                className="object-cover object-center"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-linear-to-t from-[#FDFDFC] via-[#FDFDFC]/55 to-transparent sm:h-36" />
            </div>
          </div>

          {/* Right Floating OT-Backed Guides Stamp */}
          <div
            ref={otBadgeParallaxRef}
            className="hidden md:block md:absolute md:right-0 md:bottom-20 lg:-right-4 lg:bottom-28 z-30"
          >
            <div ref={otBadgeRef} className="rotate-14">
              <TiltCard
                maxTilt={10}
                scaleOnHover={1.05}
                className="relative flex w-26 flex-col items-center rounded-2xl border border-[#D9F99D] bg-[#F7FEE7]/95 px-3.5 py-3 shadow-[0_12px_28px_rgba(23,74,77,0.14)] backdrop-blur-sm"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-4 -top-7 size-10 rotate-[-161.55deg] -scale-y-100"
                >
                  <Image
                    src={heroAssets.streakCreature}
                    alt=""
                    fill
                    sizes="40px"
                    className="object-contain"
                  />
                </div>
                <span className="font-manrope text-2xl leading-8">🌱</span>
                <span className="mt-0.5 text-center font-nunito text-xs font-bold leading-4 text-[#174A4D]">
                  OT-backed
                  <br />
                  Guides
                </span>
              </TiltCard>
            </div>
          </div>
        </div>

        {/* Compact Mobile Toolkit & OT Badge Strip (cleanly readable without overlap) */}
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-[1fr_auto] md:hidden">
          <div className="rounded-2xl border border-[#E9F1EE] bg-[#F9F3ED] px-4 py-3 shadow-xs">
            <p className="font-manrope text-[11px] font-semibold uppercase tracking-[0.48px] text-[#263238]">
              Parent Toolkit
            </p>
            <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1.5">
              {toolkitItems.map((item, index) => (
                <div key={item} className="flex items-center gap-1.5">
                  <span
                    className={`flex size-3.5 shrink-0 items-center justify-center rounded-full border ${
                      index < 3
                        ? 'border-[#2F7D7E] bg-[#2F7D7E]'
                        : 'border-[#2F7D7E] bg-[#2F7D7E]/15'
                    }`}
                  >
                    <Check
                      aria-hidden="true"
                      className={`size-2.5 ${index < 3 ? 'text-white' : 'text-[#2F7D7E]'}`}
                      strokeWidth={3}
                    />
                  </span>
                  <span className="truncate font-nunito text-xs font-medium text-[#515B60]">
                    {item}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-center gap-2 rounded-2xl border border-[#D9F99D] bg-[#F7FEE7] px-4 py-2.5 shadow-xs">
            <span className="text-xl">🌱</span>
            <span className="font-nunito text-xs font-bold text-[#174A4D]">OT-backed Guides</span>
          </div>
        </div>
      </div>

      {/* Bottom Atmospheric Fade into Next Section */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-20 bg-linear-to-t from-[#FDFDFC] to-transparent"
      />
    </section>
  );
}

export default HeroSection;
