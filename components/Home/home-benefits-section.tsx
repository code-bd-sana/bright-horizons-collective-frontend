'use client';

import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRef, useState } from 'react';
import {
  BHC_EASE,
  ensureGsapRegistered,
  gsap,
  ScrollTrigger,
  useGSAP,
} from '@/lib/animations/gsap';

const assetBase = '/Home/figma-home-1183-11227-img';

type BenefitItem = {
  step: string;
  title: string;
  description: string;
  color: string;
  accentBorder: string;
  image: string;
  href: string;
};

const benefits: BenefitItem[] = [
  {
    step: '01',
    title: 'Parent Resources',
    description:
      'OT-written guides, milestone tools, and everyday strategies tailored to your child’s real-life routines.',
    color: '#FEEED7',
    accentBorder: '#F3D2A2',
    image: `${assetBase}-image108.png`,
    href: '/parent-resources',
  },
  {
    step: '02',
    title: 'Explore',
    description:
      'Browse activities, play invitations, and therapist-picked toys filtered by age, skill, and goal.',
    color: '#FFE3E2',
    accentBorder: '#F5BFC0',
    image: `${assetBase}-image114.png`,
    href: '/explore',
  },
  {
    step: '03',
    title: 'Toolkits',
    description:
      'Comprehensive printable packs and curated bundles designed to simplify big emotions, sleep, sensory play, and more.',
    color: '#D5E5E5',
    accentBorder: '#ACCBCB',
    image: `${assetBase}-image113.png`,
    href: '/parent-resources',
  },
  {
    step: '04',
    title: 'Free Resources',
    description:
      'Start right away with free checklists, quick play prompts, and practical OT activities at no cost.',
    color: '#F7FEE7',
    accentBorder: '#CFE99C',
    image: `${assetBase}-image112.png`,
    href: '/explore?tab=activities',
  },
];

function StageCard({
  benefit,
  offset,
  onSelect,
}: {
  benefit: BenefitItem;
  offset: number;
  onSelect: () => void;
}) {
  const isActive = offset === 0;

  let transformStyle = 'translate3d(0px, 0px, 0px) scale(1) rotateY(0deg)';
  let opacity = 1;
  let zIndex = 30;

  if (offset === 1) {
    transformStyle = 'translate3d(42px, 14px, -70px) scale(0.92) rotateY(-8deg)';
    opacity = 0.72;
    zIndex = 20;
  } else if (offset === -1) {
    transformStyle = 'translate3d(-42px, 14px, -70px) scale(0.92) rotateY(8deg)';
    opacity = 0.55;
    zIndex = 20;
  } else if (offset >= 2) {
    transformStyle = 'translate3d(72px, 26px, -130px) scale(0.84) rotateY(-12deg)';
    opacity = 0.28;
    zIndex = 10;
  } else if (offset <= -2) {
    transformStyle = 'translate3d(-72px, 26px, -130px) scale(0.84) rotateY(12deg)';
    opacity = 0.22;
    zIndex = 10;
  }

  return (
    <article
      style={{
        transform: transformStyle,
        opacity,
        zIndex,
      }}
      className={`absolute inset-0 mx-auto flex h-full w-full max-w-md flex-col overflow-hidden rounded-[28px] border-2 bg-white shadow-[0_20px_50px_rgba(23,74,77,0.12)] transition-all duration-500 ease-out ${
        isActive ? 'pointer-events-auto border-white' : 'border-white/70'
      }`}
    >
      {!isActive && (
        <button
          type="button"
          onClick={onSelect}
          aria-label={`Select ${benefit.title}`}
          className="absolute inset-0 z-40 cursor-pointer rounded-[28px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2F7D7E]"
        />
      )}
      {/* Top Organic Arch Photo Stage */}
      <div
        className="relative flex flex-1 items-center justify-center overflow-hidden p-5 sm:p-6"
        style={{ backgroundColor: benefit.color }}
      >
        <div className="relative h-full w-full overflow-hidden rounded-t-[160px] rounded-b-3xl border-4 border-white/80 shadow-inner">
          <Image
            src={benefit.image}
            alt={benefit.title}
            fill
            sizes="(max-width: 1024px) 90vw, 440px"
            className={`object-cover transition-transform duration-700 ${
              isActive ? 'scale-100' : 'scale-105'
            }`}
          />
        </div>
        <span
          className="absolute right-4 top-4 rounded-full border bg-white/90 px-3 py-1 font-nunito text-xs font-bold text-[#174A4D] shadow-xs backdrop-blur-xs"
          style={{ borderColor: benefit.accentBorder }}
        >
          {benefit.step} / 04
        </span>
      </div>

      {/* Bottom Caption Capsule */}
      <div className="flex flex-col items-center gap-3 bg-white px-6 pb-7 pt-5 text-center sm:px-8">
        <h3 className="font-nunito text-xl font-semibold leading-7 text-[#263238] sm:text-2xl">
          {benefit.title}
        </h3>
        <p className="font-manrope text-sm leading-5.5 tracking-[-0.084px] text-[#515B60]">
          {benefit.description}
        </p>
        <Link
          href={benefit.href}
          aria-label={`Explore ${benefit.title}`}
          className="group mt-1 inline-flex items-center gap-2 rounded-full border border-[#C5DEDD] bg-[#F4F9F9] px-4 py-2 font-nunito text-sm font-semibold text-[#174A4D] transition-all hover:border-[#2F7D7E] hover:bg-white"
        >
          <span>Explore {benefit.title}</span>
          <ArrowRight
            aria-hidden="true"
            className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
            strokeWidth={2}
          />
        </Link>
      </div>
    </article>
  );
}

export function HomeBenefitsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const pinStageRef = useRef<HTMLDivElement>(null);
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useGSAP(
    () => {
      ensureGsapRegistered();
      const stage = pinStageRef.current;
      if (!stage) {
        return;
      }

      const mm = gsap.matchMedia();

      // Pinned scroll-choreographed showcase on desktop when motion is preferred
      mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
        const trigger = ScrollTrigger.create({
          trigger: stage,
          start: 'top 8%',
          end: '+=1500',
          pin: true,
          scrub: 0.6,
          anticipatePin: 1,
          onUpdate: (self) => {
            const nextIndex = Math.min(
              benefits.length - 1,
              Math.max(0, Math.round(self.progress * (benefits.length - 1)))
            );
            setActiveIndex((prev) => (prev === nextIndex ? prev : nextIndex));
          },
        });

        scrollTriggerRef.current = trigger;

        return () => {
          trigger.kill();
          scrollTriggerRef.current = null;
        };
      });

      return () => {
        mm.revert();
      };
    },
    { scope: sectionRef }
  );

  const handleSelectStep = (targetIndex: number) => {
    setActiveIndex(targetIndex);

    const trigger = scrollTriggerRef.current;
    if (trigger) {
      const targetScroll =
        trigger.start + (trigger.end - trigger.start) * (targetIndex / (benefits.length - 1));
      gsap.to(window, {
        scrollTo: targetScroll,
        duration: 0.75,
        ease: BHC_EASE.smooth,
      });
    }
  };

  const activeBenefit = benefits[activeIndex];

  return (
    <section ref={sectionRef} className="relative overflow-hidden bg-[#FDFDFC] text-[#263238]">
      <div
        ref={pinStageRef}
        className="mx-auto flex min-h-0 max-w-7xl flex-col justify-center px-4 py-16 sm:px-8 sm:py-24 lg:min-h-[88vh] lg:py-20"
      >
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Rail: Heading, Description & Interactive 01-04 Selector */}
          <div className="flex flex-col items-start lg:col-span-5">
            <span className="rounded-xl border border-[#FAE1D9] bg-[#FCE9E3] px-2.5 py-1 font-manrope text-sm leading-5.5 tracking-[-0.084px] text-[#614840]">
              What You&apos;ll Find
            </span>
            <h2 className="mt-4 font-nunito text-[clamp(28px,4.5vw,48px)] font-semibold leading-[1.15] tracking-[-0.48px] text-[#263238]">
              Practical Support Made Simple
            </h2>
            <p className="mt-4 font-manrope text-sm leading-6 tracking-[-0.176px] text-[#515B60] sm:text-base">
              Whether you&apos;re looking for free starter activities, targeted parent guides, or
              comprehensive toolkits, explore trusted OT resources built for everyday family life.
            </p>

            {/* Step Selector Pills */}
            <div className="mt-8 flex w-full flex-col gap-2.5">
              {benefits.map((benefit, index) => {
                const isSelected = index === activeIndex;
                return (
                  <button
                    key={benefit.title}
                    type="button"
                    onClick={() => handleSelectStep(index)}
                    className={`group flex w-full cursor-pointer items-center justify-between rounded-2xl border px-4 py-3 text-left transition-all duration-300 ${
                      isSelected
                        ? 'border-[#2F7D7E]/45 bg-white shadow-[0_8px_24px_rgba(23,74,77,0.08)]'
                        : 'border-transparent bg-transparent hover:border-[#E9F1EE] hover:bg-white/70'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className="flex size-8 shrink-0 items-center justify-center rounded-xl font-nunito text-xs font-bold text-[#174A4D] transition-transform duration-300 group-hover:scale-105"
                        style={{ backgroundColor: benefit.color }}
                      >
                        {benefit.step}
                      </span>
                      <span
                        className={`font-nunito text-base font-semibold transition-colors ${
                          isSelected ? 'text-[#174A4D]' : 'text-[#515B60]'
                        }`}
                      >
                        {benefit.title}
                      </span>
                    </div>
                    <span
                      className={`h-2 rounded-full transition-all duration-300 ${
                        isSelected ? 'w-6 bg-[#2F7D7E]' : 'w-2 bg-[#D5E5E5]'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Rail: 3D Depth Card Stack */}
          <div className="relative flex flex-col items-center lg:col-span-7">
            {/* Soft Ambient Pastel Halo */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl transition-colors duration-700 sm:h-116 sm:w-116"
              style={{ backgroundColor: activeBenefit.color }}
            />

            <div
              className="relative h-118 w-full max-w-md sm:h-128"
              style={{ perspective: '1200px', transformStyle: 'preserve-3d' }}
            >
              {benefits.map((benefit, index) => (
                <StageCard
                  key={benefit.title}
                  benefit={benefit}
                  offset={index - activeIndex}
                  onSelect={() => handleSelectStep(index)}
                />
              ))}
            </div>

            {/* Compact / Keyboard Deck Navigation Controls */}
            <div className="relative z-30 mt-6 flex items-center gap-3 lg:hidden">
              <button
                type="button"
                aria-label="Previous support pillar"
                onClick={() =>
                  handleSelectStep((activeIndex - 1 + benefits.length) % benefits.length)
                }
                className="flex size-10 cursor-pointer items-center justify-center rounded-full border border-[#ACCBCB] bg-white text-[#174A4D] shadow-xs transition hover:bg-[#EDF6F2]"
              >
                <ChevronLeft className="size-4.5" />
              </button>
              <span className="font-nunito text-xs font-semibold text-[#515B60]">
                {activeBenefit.step} / 04
              </span>
              <button
                type="button"
                aria-label="Next support pillar"
                onClick={() => handleSelectStep((activeIndex + 1) % benefits.length)}
                className="flex size-10 cursor-pointer items-center justify-center rounded-full border border-[#ACCBCB] bg-white text-[#174A4D] shadow-xs transition hover:bg-[#EDF6F2]"
              >
                <ChevronRight className="size-4.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
