'use client';

import {
  ArrowRight,
  Box,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Images,
  Sparkles,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRef, useState } from 'react';
import { MagneticButton } from '@/components/animations';
import {
  RainbowStackerCanvas,
  type StackerMode,
} from '@/components/Home/three/rainbow-stacker-canvas';
import {
  BHC_EASE,
  ensureGsapRegistered,
  gsap,
  ScrollTrigger,
  useGSAP,
} from '@/lib/animations/gsap';

const toySpotlightImages = [
  {
    src: '/Home/figma-home-1183-11287-grimms-rainbow-arc-stacker.png',
    alt: "Grimm's Rainbow Arc Stacker nested together on wood table",
    caption: '12-Piece Rainbow Arc Stacker',
  },
  {
    src: '/Home/figma-home-1183-11287-rainbow-stacker-close-up.png',
    alt: 'Creative balancing bridge and wave sculpture made of rainbow arches',
    caption: 'Balancing Sculpture & Bridge',
  },
  {
    src: '/Home/figma-home-1183-11287-child-playing-rainbow-stacker.png',
    alt: 'Toddler playing and stacking wooden rainbow arches on cozy play rug',
    caption: 'Toddler Stacking & Open-Ended Play',
  },
] as const;

const featuredFreebieData = {
  emoji: '🎁',
  label: 'Featured Freebie',
  value: 'FREE',
  valueClassName: 'bg-[#F6E6D4] text-[#C2917F]',
  title: '10 Creative Rainbow Stacker Play Prompts',
  description:
    'Download our printable prompt cards with 10 OT-designed balancing, color-sorting, and fine-motor games for toddlers and preschoolers.',
  meta: '📄 2-Page Printable PDF • Instant Download',
  actionText: 'Get Freebie',
  actionHref: '/parent-resources?access=free',
};

const featuredResourceData = {
  emoji: '📄',
  label: 'Featured Resource',
  value: '$8',
  valueClassName: 'bg-[#DCEEEE] text-[#174A4D]',
  title: 'Complete Toddler Spatial & Fine Motor Handbook',
  description:
    'A comprehensive 28-page guide written by pediatric occupational therapists covering open-ended play milestones, bilateral coordination, and sensory integration.',
  meta: '⭐ 4.9/5 • 28 Pages • Ages 1–4',
  actionText: 'View Resource ($8)',
  actionHref: '/parent-resources?access=paid',
};

function ToyCarousel() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + toySpotlightImages.length) % toySpotlightImages.length);
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % toySpotlightImages.length);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartX.current - touchEndX;
    if (diff > 40) {
      handleNext();
    } else if (diff < -40) {
      handlePrev();
    }
    touchStartX.current = null;
  };

  return (
    <div
      className="relative h-full w-full select-none overflow-hidden bg-[#DCEEEE]"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div
        className="flex h-full w-full transition-transform duration-500 ease-out"
        style={{ transform: `translateX(-${currentIndex * 100}%)` }}
      >
        {toySpotlightImages.map((image, index) => (
          <div key={image.src} className="relative h-full w-full shrink-0 overflow-hidden">
            <div className="absolute inset-0 overflow-hidden blur-md">
              <Image
                src={image.src}
                alt=""
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="scale-105 object-cover"
                priority={index === 0}
              />
            </div>

            <div className="relative z-10 flex h-full w-full items-center justify-center p-6 sm:p-10">
              <div className="relative aspect-square w-full max-w-104 overflow-hidden rounded-[40%] border-4 border-white/80 shadow-[0_14px_38px_rgba(23,74,77,0.16)]">
                <Image
                  src={image.src}
                  alt={image.alt}
                  fill
                  sizes="(max-width: 1024px) 90vw, 440px"
                  className="object-cover"
                  priority={index === 0}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={handlePrev}
        aria-label="Previous toy image"
        className="absolute left-3 top-1/2 z-20 flex size-9.5 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/90 text-[#174A4D] shadow-[0_2px_10px_rgba(0,0,0,0.14)] backdrop-blur-xs transition hover:scale-105 hover:bg-white focus:outline-none focus:ring-2 focus:ring-[#2F7D7E] active:scale-95"
      >
        <ChevronLeft className="size-4.5" strokeWidth={2.2} />
      </button>

      <button
        type="button"
        onClick={handleNext}
        aria-label="Next toy image"
        className="absolute right-3 top-1/2 z-20 flex size-9.5 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/90 text-[#174A4D] shadow-[0_2px_10px_rgba(0,0,0,0.14)] backdrop-blur-xs transition hover:scale-105 hover:bg-white focus:outline-none focus:ring-2 focus:ring-[#2F7D7E] active:scale-95"
      >
        <ChevronRight className="size-4.5" strokeWidth={2.2} />
      </button>

      <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2.5 rounded-full bg-[#174A4D]/75 px-3.5 py-1.5 font-nunito text-xs font-medium text-white shadow-sm backdrop-blur-xs">
        <span>
          {currentIndex + 1} / {toySpotlightImages.length} photos
        </span>
        <div className="flex items-center gap-1.5">
          {toySpotlightImages.map((img, idx) => (
            <button
              key={img.src}
              type="button"
              onClick={() => setCurrentIndex(idx)}
              aria-label={`Go to photo ${idx + 1}`}
              className={`h-1.5 cursor-pointer rounded-full transition-all ${
                currentIndex === idx ? 'w-4 bg-white' : 'w-1.5 bg-white/50 hover:bg-white/80'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function BorderPill({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full border border-[#ACCBcb] bg-white px-2.5 py-0.5 font-nunito text-xs font-medium leading-4 text-[#2F7D7E]">
      {children}
    </span>
  );
}

function ExpandableRow({
  emoji,
  label,
  value,
  valueClassName,
  title,
  description,
  meta,
  actionText,
  actionHref,
  isOpen,
  onToggle,
}: {
  emoji: string;
  label: string;
  value: string;
  valueClassName: string;
  title: string;
  description: string;
  meta: string;
  actionText: string;
  actionHref: string;
  isOpen: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="w-full">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className="group flex w-full cursor-pointer items-center justify-between rounded-lg py-2.5 text-left transition hover:opacity-85 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2F7D7E]"
      >
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <span className="font-manrope text-base font-medium leading-4 text-[#263238]">
            {emoji}
          </span>
          <span className="font-nunito text-base font-medium leading-6 text-[#263238] transition-colors group-hover:text-[#174A4D] sm:text-lg">
            {label}
          </span>
          <span
            className={`rounded-full px-2.5 py-0.5 font-nunito text-xs font-semibold leading-4 ${valueClassName}`}
          >
            {value}
          </span>
        </div>
        <span
          className={`inline-flex size-7 items-center justify-center rounded-full transition-all duration-300 ${
            isOpen ? 'rotate-180 bg-[#174A4D]/10 text-[#174A4D]' : 'text-[#2F7D7E]'
          }`}
        >
          <ChevronDown className="size-4" strokeWidth={2.2} />
        </span>
      </button>

      <div
        className={`grid transition-all duration-300 ease-in-out ${
          isOpen
            ? 'grid-rows-[1fr] pb-2.5 pt-1 opacity-100'
            : 'pointer-events-none grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="overflow-hidden">
          <div className="rounded-xl border border-[#DCEEEE] bg-[#F4F9F9] p-3.5 text-left">
            <h4 className="font-nunito text-sm font-semibold text-[#174A4D]">{title}</h4>
            <p className="mt-1 font-manrope text-xs leading-4.5 text-[#515B60]">{description}</p>
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#E2EDED] pt-2.5">
              <span className="font-manrope text-[11px] font-medium text-[#7D8488]">{meta}</span>
              <Link
                href={actionHref}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#174A4D] px-3 py-1 font-nunito text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#2F7D7E]"
              >
                <span>{actionText}</span>
                <ArrowRight className="size-3" strokeWidth={2.2} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function FeaturedHomeContent() {
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  const [viewMode, setViewMode] = useState<'3d' | 'gallery'>('3d');
  const [stackerMode, setStackerMode] = useState<StackerMode>('nested');
  const [openAccordion, setOpenAccordion] = useState<'freebie' | 'resource' | null>('freebie');

  useGSAP(
    () => {
      ensureGsapRegistered();
      const section = sectionRef.current;
      if (!section) {
        return;
      }

      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        if (headerRef.current) {
          gsap.from(headerRef.current, {
            y: 30,
            autoAlpha: 0,
            duration: 0.8,
            ease: BHC_EASE.smooth,
            clearProps: 'transform,opacity,visibility',
            scrollTrigger: {
              trigger: headerRef.current,
              start: 'top 86%',
              once: true,
            },
          });
        }

        if (cardRef.current) {
          gsap.from(cardRef.current, {
            y: 44,
            scale: 0.96,
            autoAlpha: 0,
            duration: 0.9,
            ease: BHC_EASE.smooth,
            clearProps: 'transform,opacity,visibility',
            scrollTrigger: {
              trigger: cardRef.current,
              start: 'top 84%',
              once: true,
            },
          });
        }
      });

      return () => {
        mm.revert();
      };
    },
    { scope: sectionRef }
  );

  const toggleAccordion = (key: 'freebie' | 'resource') => {
    setOpenAccordion((prev) => (prev === key ? null : key));
    window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 320);
  };

  return (
    <section
      ref={sectionRef}
      id="toy-spotlight"
      className="relative overflow-hidden bg-linear-to-b from-[#F0F9FF] via-[#EFF8FC] to-[#FDFDFC] px-4 py-16 text-[#263238] sm:px-8 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <header
          ref={headerRef}
          className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-end"
        >
          <div className="flex max-w-xl flex-col items-start gap-3.5">
            <span className="rounded-xl border border-[#D4D6D7] bg-[#FFFDF8] px-2.5 py-1.5 font-manrope text-sm leading-5.5 tracking-[-0.084px] text-[#515B60]">
              OT-recommended
            </span>
            <h2 className="font-nunito text-[clamp(30px,5vw,48px)] font-semibold leading-[1.15] tracking-[-0.48px] text-[#263238]">
              Toy Spotlight
            </h2>
            <p className="max-w-114 font-manrope text-sm leading-6 tracking-[-0.176px] text-[#515B60] sm:text-base">
              Handpicked toys that support real developmental goals — and actually get played with.
            </p>
          </div>

          <MagneticButton strength={6}>
            <Link
              href="/explore?tab=therapy-toys"
              className="group inline-flex min-w-20 items-center justify-center gap-1.5 rounded-full border border-[#ADB1AE] bg-white px-4.5 py-2.5 font-nunito text-sm font-medium leading-6 tracking-[-0.176px] text-[#263238] shadow-2xs transition-colors hover:border-[#2F7D7E] hover:text-[#2F7D7E] sm:text-base"
            >
              <span>View toy details</span>
              <ArrowRight
                aria-hidden="true"
                className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
                strokeWidth={1.8}
              />
            </Link>
          </MagneticButton>
        </header>

        {/* Interactive 3D & Photo Showcase Card */}
        <div
          ref={cardRef}
          className="mt-10 grid overflow-hidden rounded-[28px] border border-[#E2EDED] bg-white shadow-[0_14px_48px_rgba(23,74,77,0.1)] sm:mt-14 lg:grid-cols-12"
        >
          {/* Left Interactive Stage: 3D Playable Rainbow Stacker / Photo Carousel */}
          <div className="relative h-90 w-full overflow-hidden bg-radial from-[#FFFDF8] via-[#EDF6F5] to-[#DCEEEE] sm:h-118 lg:col-span-6 lg:h-auto lg:min-h-152">
            {/* Top-left View Mode Switcher (3D Toy vs Photos) */}
            <div className="absolute left-4 top-4 z-30 flex items-center gap-1 rounded-full border border-white/80 bg-white/85 p-1 shadow-sm backdrop-blur-sm">
              <button
                type="button"
                onClick={() => setViewMode('3d')}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 font-nunito text-xs font-semibold transition-all ${
                  viewMode === '3d'
                    ? 'bg-[#174A4D] text-white shadow-xs'
                    : 'text-[#515B60] hover:text-[#174A4D]'
                }`}
              >
                <Box className="size-3.5" />
                <span>3D Play</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('gallery')}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 font-nunito text-xs font-semibold transition-all ${
                  viewMode === 'gallery'
                    ? 'bg-[#174A4D] text-white shadow-xs'
                    : 'text-[#515B60] hover:text-[#174A4D]'
                }`}
              >
                <Images className="size-3.5" />
                <span>Photos (3)</span>
              </button>
            </div>

            {viewMode === '3d' ? (
              <div className="absolute inset-0">
                <RainbowStackerCanvas
                  mode={stackerMode}
                  className="h-full w-full cursor-grab active:cursor-grabbing"
                  fallback={<ToyCarousel />}
                />

                {/* Bottom 3D Pose Controls */}
                <div className="pointer-events-none absolute inset-x-4 bottom-4 z-30 flex flex-wrap items-center justify-between gap-2">
                  <div className="pointer-events-auto inline-flex items-center gap-1 rounded-full border border-white/80 bg-white/88 p-1 shadow-sm backdrop-blur-sm">
                    <button
                      type="button"
                      onClick={() => setStackerMode('nested')}
                      className={`cursor-pointer rounded-full px-3 py-1 font-nunito text-xs font-semibold transition-all ${
                        stackerMode === 'nested'
                          ? 'bg-[#2F7D7E] text-white shadow-xs'
                          : 'text-[#515B60] hover:text-[#174A4D]'
                      }`}
                    >
                      Nested Rainbow
                    </button>
                    <button
                      type="button"
                      onClick={() => setStackerMode('bridge')}
                      className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-3 py-1 font-nunito text-xs font-semibold transition-all ${
                        stackerMode === 'bridge'
                          ? 'bg-[#F2985E] text-white shadow-xs'
                          : 'text-[#515B60] hover:text-[#174A4D]'
                      }`}
                    >
                      <Sparkles className="size-3" />
                      <span>Balance Bridge</span>
                    </button>
                  </div>

                  <span className="hidden rounded-full bg-[#174A4D]/75 px-3 py-1 font-manrope text-[11px] font-medium text-white backdrop-blur-xs sm:inline-flex">
                    Drag to rotate • Hover arches to lift
                  </span>
                </div>
              </div>
            ) : (
              <div className="absolute inset-0">
                <ToyCarousel />
              </div>
            )}
          </div>

          {/* Right Product Story & Elastic Drawers */}
          <div className="flex flex-col justify-between p-6 sm:p-9 lg:col-span-6 lg:p-10">
            <div>
              <span className="inline-flex rounded-full border border-[#D8DDD9] bg-[#F6E6D4] px-3.5 py-1 font-nunito text-xs font-medium leading-4 text-[#174A4D]">
                ✦ OT Recommended
              </span>

              <h3 className="mt-3.5 font-nunito text-[clamp(24px,3.2vw,32px)] font-semibold leading-tight text-[#174A4D]">
                Grimm&apos;s Rainbow Arc Stacker
              </h3>

              <p className="mt-3 font-manrope text-sm leading-6 tracking-[-0.084px] text-[#515B60]">
                The Rainbow Arc Stacker builds spatial reasoning and colour recognition through
                open-ended play. Children naturally discover balance, sequencing, and
                cause-and-effect while creating freely. OT-recommended from 12 months up.
              </p>

              <p className="mt-3.5 font-manrope text-xs font-medium uppercase leading-4 tracking-[0.48px] text-[#7D8488]">
                Why we love it:
              </p>

              <p className="mt-1 font-lora text-sm italic leading-5.5 tracking-[-0.084px] text-[#2F7D7E]">
                &quot;Encourages spatial reasoning, color sequencing, and open-ended creativity -
                all through the joy of self-directed play.&quot;
              </p>

              <div className="mt-3.5 flex flex-wrap gap-2">
                <BorderPill>Ages 12 mo+</BorderPill>
                <BorderPill>Open-ended</BorderPill>
              </div>

              <div className="mt-5">
                <MagneticButton strength={8}>
                  <Link
                    href="/explore?tab=therapy-toys"
                    className="group inline-flex h-11 items-center gap-2 rounded-full border border-[#ACCBcb] bg-linear-to-b from-[#2F7D7E]/75 to-[#2F7D7E] px-6.5 py-2.5 font-nunito text-sm font-semibold text-white shadow-[0_6px_18px_rgba(8,55,55,0.12)] transition-all hover:shadow-[0_10px_24px_rgba(8,55,55,0.18)]"
                  >
                    <span>Shop Now</span>
                    <ArrowRight
                      aria-hidden="true"
                      className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
                      strokeWidth={2.2}
                    />
                  </Link>
                </MagneticButton>
                <p className="mt-2 flex max-w-88 gap-1.5 font-manrope text-xs leading-4.5 text-[#607077]">
                  <span className="text-[#ADB1AE]">ⓘ</span>
                  <span>
                    This is an affiliate link — we may earn a small commission at no extra cost to
                    you.
                  </span>
                </p>
              </div>
            </div>

            <div className="mt-6 pt-2">
              <div className="border-t border-[#D8DDD9]" />
              <ExpandableRow
                {...featuredFreebieData}
                isOpen={openAccordion === 'freebie'}
                onToggle={() => toggleAccordion('freebie')}
              />
              <div className="border-t border-[#D8DDD9]" />
              <ExpandableRow
                {...featuredResourceData}
                isOpen={openAccordion === 'resource'}
                onToggle={() => toggleAccordion('resource')}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export const ToySpotlightSection = FeaturedHomeContent;
