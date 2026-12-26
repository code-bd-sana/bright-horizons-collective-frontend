'use client';

import { ArrowRight, CheckCircle2, Moon, Utensils, type LucideIcon } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRef } from 'react';
import { MagneticButton, TiltCard } from '@/components/animations';
import {
  PARENT_RESOURCE_CATEGORY_DETAILS,
  type ParentResourceCategory,
} from '@/features/parent-resources';
import { BHC_EASE, ensureGsapRegistered, gsap, SplitText, useGSAP } from '@/lib/animations/gsap';

const assetBase = '/Home/figma-home-1183-10956';

type CategoryIconStyle = {
  background: string;
  svgSrc?: string;
  LucideIcon?: LucideIcon;
};

const categoryIconStyles: Record<ParentResourceCategory, CategoryIconStyle> = {
  'Big Emotions & Emotional Regulation': {
    background: 'bg-[#FFF1EB]',
    svgSrc: '/About/figma-about-739-34022-icon5.svg',
  },
  'Sensory Processing': {
    background: 'bg-[#FFF7D6]',
    svgSrc: '/About/figma-about-739-34022-icon3.svg',
  },
  'Picky Eating & Mealtime': {
    background: 'bg-[#E8F5E4]',
    LucideIcon: Utensils,
  },
  'Sleep & Daily Routines': {
    background: 'bg-[#EBF5FF]',
    LucideIcon: Moon,
  },
  'Developmental Milestones': {
    background: 'bg-[#FFE9D5]',
    svgSrc: '/About/figma-about-739-34022-icon4.svg',
  },
  'Potty Training & Self-Care': {
    background: 'bg-[#EDE8F5]',
    LucideIcon: CheckCircle2,
  },
  'School Readiness': {
    background: 'bg-[#E8F5E4]',
    svgSrc: '/About/figma-about-739-34022-icon2.svg',
  },
  'Independent & Purposeful Play': {
    background: 'bg-[#FFF7D6]',
    svgSrc: '/About/figma-about-739-34022-icon1.svg',
  },
};

const ribbonTopics = [
  'Sensory Play',
  'Emotional Regulation',
  'Picky Eating Support',
  'Sleep & Daily Routines',
  'Developmental Milestones',
  'Self-Care Independence',
  'School Readiness',
  'Purposeful Play',
] as const;

function CategoryCard({
  category,
}: {
  category: (typeof PARENT_RESOURCE_CATEGORY_DETAILS)[number];
}) {
  const iconStyle = categoryIconStyles[category.name];
  const IconComponent = iconStyle.LucideIcon;

  return (
    <TiltCard
      maxTilt={6.5}
      scaleOnHover={1.02}
      glareColor="rgba(220, 238, 238, 0.55)"
      glareOpacity={0.5}
      className="h-full rounded-2xl sm:rounded-3xl"
    >
      <Link
        href={category.href}
        className="group flex h-full flex-col justify-between gap-4 rounded-2xl border border-[#E9F1EE] bg-white p-4 shadow-[0_6px_18px_rgba(23,74,77,0.05)] transition-colors duration-200 hover:border-[#ACCBCB] hover:shadow-[0_14px_32px_rgba(23,74,77,0.1)] sm:gap-6 sm:rounded-3xl sm:p-6 lg:p-7"
      >
        <div className="flex flex-col items-start gap-2.5 sm:gap-3.5">
          <span
            className={`flex size-11 shrink-0 items-center justify-center rounded-xl transition-transform duration-300 ease-out group-hover:-rotate-6 group-hover:scale-110 sm:size-12 sm:rounded-2xl ${iconStyle.background}`}
            style={{ transform: 'translateZ(20px)' }}
          >
            {iconStyle.svgSrc ? (
              <Image
                src={iconStyle.svgSrc}
                alt=""
                width={24}
                height={24}
                className="size-5 sm:size-6"
              />
            ) : IconComponent ? (
              <IconComponent
                aria-hidden="true"
                className="size-5 text-[#F4845F] sm:size-6"
                strokeWidth={2}
              />
            ) : null}
          </span>

          <h3 className="mt-0.5 font-nunito text-sm font-semibold leading-snug tracking-[-0.2px] text-[#263238] transition-colors group-hover:text-[#174A4D] sm:mt-1 sm:text-xl sm:font-medium sm:leading-7">
            {category.name}
          </h3>

          <p className="font-manrope text-xs leading-4.5 tracking-[-0.084px] text-[#515B60] sm:text-sm sm:leading-5.5">
            {category.shortDescription}
          </p>
        </div>

        <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[#C5DEDD] bg-[#F4F9F9] py-1 pl-3 pr-1 font-nunito text-xs font-semibold text-[#174A4D] shadow-2xs transition-all duration-200 group-hover:border-[#2F7D7E] group-hover:bg-white group-hover:shadow-xs sm:gap-2 sm:py-1 sm:pl-3.5 sm:pr-1.5 sm:text-sm">
          <span>Explore</span>
          <span className="flex size-5 items-center justify-center rounded-full bg-[#174A4D] text-white transition-all duration-300 group-hover:translate-x-0.5 group-hover:bg-[#2F7D7E] sm:size-6">
            <ArrowRight aria-hidden="true" className="size-3 stroke-[2.2] sm:size-3.5" />
          </span>
        </span>
      </Link>
    </TiltCard>
  );
}

export function WeeklyPlanSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const marqueeTrackRef = useRef<HTMLDivElement>(null);
  const headingWrapRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const ctaWrapRef = useRef<HTMLDivElement>(null);
  const marqueeTweenRef = useRef<gsap.core.Tween | null>(null);

  useGSAP(
    () => {
      ensureGsapRegistered();
      const section = sectionRef.current;
      if (!section) {
        return;
      }

      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        if (marqueeTrackRef.current) {
          marqueeTweenRef.current = gsap.to(marqueeTrackRef.current, {
            xPercent: -50,
            repeat: -1,
            duration: 30,
            ease: 'none',
          });
        }

        let split: SplitText | null = null;
        if (titleRef.current) {
          try {
            split = new SplitText(titleRef.current, { type: 'words' });
          } catch {
            split = null;
          }
        }

        if (headingWrapRef.current) {
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: headingWrapRef.current,
              start: 'top 84%',
              once: true,
            },
          });

          if (split?.words && split.words.length > 0) {
            tl.from(split.words, {
              yPercent: 70,
              autoAlpha: 0,
              duration: 0.65,
              stagger: 0.04,
              ease: BHC_EASE.gentle,
              clearProps: 'transform,opacity,visibility',
            });
          } else {
            tl.from(headingWrapRef.current, {
              y: 28,
              autoAlpha: 0,
              duration: 0.7,
              ease: BHC_EASE.smooth,
              clearProps: 'transform,opacity,visibility',
            });
          }
        }

        if (gridRef.current) {
          gsap.from(gridRef.current.children, {
            y: 44,
            rotateX: 12,
            scale: 0.94,
            autoAlpha: 0,
            duration: 0.75,
            stagger: { amount: 0.45, from: 'start' },
            ease: BHC_EASE.smooth,
            clearProps: 'transform,opacity,visibility',
            scrollTrigger: {
              trigger: gridRef.current,
              start: 'top 84%',
              once: true,
            },
          });
        }

        if (ctaWrapRef.current) {
          gsap.from(ctaWrapRef.current, {
            y: 20,
            autoAlpha: 0,
            duration: 0.6,
            ease: BHC_EASE.smooth,
            clearProps: 'transform,opacity,visibility',
            scrollTrigger: {
              trigger: ctaWrapRef.current,
              start: 'top 92%',
              once: true,
            },
          });
        }

        return () => {
          split?.revert();
          marqueeTweenRef.current?.kill();
          marqueeTweenRef.current = null;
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
      id="parent-resource-categories"
      className="relative overflow-hidden bg-[#FDFDFC] text-[#263238]"
    >
      {/* Subtle decorative cloud band matching homepage hero-to-content transition */}
      <Image
        src={`${assetBase}-img-union.svg`}
        alt=""
        width={2140}
        height={502}
        className="pointer-events-none absolute left-1/2 -top-60 max-w-none -translate-x-1/2 opacity-50 max-[1599px]:-top-40 max-[1599px]:h-85 max-[1599px]:w-360"
      />

      {/* Tactile Topic Ribbon Marquee */}
      <div
        aria-hidden="true"
        onMouseEnter={() => marqueeTweenRef.current?.pause()}
        onMouseLeave={() => marqueeTweenRef.current?.resume()}
        className="relative z-10 border-y border-[#E9F1EE]/80 bg-[#FFFDF8]/85 py-3 backdrop-blur-xs"
      >
        <div ref={marqueeTrackRef} className="flex w-max items-center">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex shrink-0 items-center gap-8 px-4">
              {ribbonTopics.map((topic) => (
                <span
                  key={`${dup}-${topic}`}
                  className="inline-flex items-center gap-3 whitespace-nowrap font-nunito text-xs font-semibold uppercase tracking-[0.08em] text-[#515B60] sm:text-sm"
                >
                  <span className="size-1.5 rounded-full bg-[#2F7D7E]/65" />
                  <span>{topic}</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 py-16 sm:px-8 sm:py-24 lg:py-28">
        <header ref={headingWrapRef} className="flex flex-col items-center px-2 text-center">
          <span className="rounded-xl border border-[#FAE1D9] bg-[#FCE9E3] px-2.5 py-1.5 font-manrope text-sm leading-5.5 tracking-[-0.084px] text-[#614840]">
            Parent Resources
          </span>
          <h2
            ref={titleRef}
            className="mt-4 font-nunito text-[clamp(28px,5vw,48px)] font-semibold leading-[1.16] tracking-[-0.48px] text-[#263238]"
          >
            What can we help you with today?
          </h2>
          <p className="mt-4 max-w-2xl font-manrope text-sm leading-6 tracking-[-0.176px] text-[#515B60] sm:text-base">
            Explore free and paid OT-written guides, individual purchases, curated bundles, and
            comprehensive toolkits organized by what your family needs most.
          </p>
        </header>

        <div
          ref={gridRef}
          className="mt-10 grid grid-cols-1 gap-4 sm:mt-14 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4"
          style={{ perspective: '1200px' }}
        >
          {PARENT_RESOURCE_CATEGORY_DETAILS.map((category) => (
            <div key={category.name} className="h-full">
              <CategoryCard category={category} />
            </div>
          ))}
        </div>

        <div ref={ctaWrapRef} className="mt-10 text-center sm:mt-12">
          <MagneticButton strength={8}>
            <Link
              href="/parent-resources"
              className="group inline-flex min-w-20 items-center justify-center gap-2 rounded-full bg-[#263238] px-6 py-3 font-nunito text-base font-medium leading-6 tracking-[-0.176px] text-white shadow-sm transition-colors hover:bg-[#174A4D]"
            >
              <span>See all resources</span>
              <ArrowRight
                aria-hidden="true"
                className="size-4 stroke-2 transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </Link>
          </MagneticButton>
        </div>
      </div>
    </section>
  );
}

export default WeeklyPlanSection;
