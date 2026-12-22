'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRef, useState } from 'react';

const assetBase = '/Home/figma-home-1183-11287-img';

function AssetIcon({
  name,
  size,
  className = '',
}: {
  name: string;
  size: number;
  className?: string;
}) {
  return (
    <span className={`relative block shrink-0 ${className}`} style={{ height: size, width: size }}>
      <Image
        src={`${assetBase}-${name}.svg`}
        alt=""
        fill
        sizes={`${size}px`}
        className="object-contain"
      />
    </span>
  );
}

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

const toyShapeMask = {
  maskClip: 'no-clip',
  maskComposite: 'intersect',
  maskImage: `url('${assetBase}-image136.svg')`,
  maskMode: 'alpha',
  maskPosition: '34.996px 18.996px',
  maskRepeat: 'no-repeat',
  maskSize: '430.008px 430.009px',
  WebkitMaskImage: `url('${assetBase}-image136.svg')`,
  WebkitMaskPosition: '34.996px 18.996px',
  WebkitMaskRepeat: 'no-repeat',
  WebkitMaskSize: '430.008px 430.009px',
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
      className="group relative size-full overflow-hidden select-none bg-[#DCEEEE]"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Slides Track */}
      <div
        className="flex h-full w-full transition-transform duration-500 ease-out"
        style={{ transform: `translateX(-${currentIndex * 100}%)` }}
      >
        {toySpotlightImages.map((image, index) => (
          <div key={image.src} className="relative h-160.5 w-xl shrink-0 overflow-hidden">
            {/* Blurred ambient background layer */}
            <div className="absolute inset-0 overflow-hidden blur-[11.5px]">
              <Image
                src={image.src}
                alt=""
                fill
                sizes="576px"
                className="scale-105 object-cover"
                priority={index === 0}
              />
            </div>

            {/* Shaped foreground picture */}
            <div className="absolute left-9.5 top-[49.89px] h-117 w-118.25" style={toyShapeMask}>
              <Image
                src={image.src}
                alt={image.alt}
                fill
                sizes="473px"
                className="object-cover"
                priority={index === 0}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Prev button */}
      <button
        type="button"
        onClick={handlePrev}
        aria-label="Previous toy image"
        className="absolute left-3 top-[265.31px] z-10 flex size-9.5 items-center justify-center rounded-[19px] bg-white/88 shadow-[0_2px_10px_rgba(0,0,0,0.14)] backdrop-blur-xs transition hover:bg-white hover:scale-105 active:scale-95 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#2F7D7E]"
      >
        <AssetIcon name="icon" size={18} />
      </button>

      {/* Next button */}
      <button
        type="button"
        onClick={handleNext}
        aria-label="Next toy image"
        className="absolute left-131.5 top-[265.31px] z-10 flex size-9.5 items-center justify-center rounded-[19px] bg-white/88 shadow-[0_2px_10px_rgba(0,0,0,0.14)] backdrop-blur-xs transition hover:bg-white hover:scale-105 active:scale-95 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#2F7D7E]"
      >
        <AssetIcon name="icon1" size={18} />
      </button>

      {/* Counter & Indicator dots */}
      <div className="absolute left-1/2 -translate-x-1/2 top-139.25 z-10 flex items-center gap-2 rounded-full bg-[#174A4D]/62 backdrop-blur-xs px-3.25 py-1 font-nunito text-xs font-medium leading-4 text-white shadow-sm">
        <span>
          {currentIndex + 1} / {toySpotlightImages.length} photos
        </span>
        <div className="flex items-center gap-1">
          {toySpotlightImages.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setCurrentIndex(idx)}
              aria-label={`Go to photo ${idx + 1}`}
              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                currentIndex === idx ? 'w-3.5 bg-white' : 'w-1.5 bg-white/50 hover:bg-white/80'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function ToyGallery() {
  return (
    <div className="relative h-160.5 w-xl shrink-0 overflow-hidden rounded-[inherit] bg-[#DCEEEE]">
      <ToyCarousel />
    </div>
  );
}

function ResponsiveToyGallery() {
  return (
    <div className="relative mx-auto h-80.25 w-72 overflow-hidden rounded-[24px] min-[380px]:h-93 min-[380px]:w-83.5 sm:h-145 sm:w-130 lg:h-117 lg:w-105 xl:h-139.25 xl:w-125">
      <div className="absolute left-0 top-0 h-160.5 w-xl origin-top-left scale-50 min-[380px]:scale-[0.58] sm:scale-[0.903] lg:scale-[0.729] xl:scale-[0.868]">
        <div className="relative h-160.5 w-xl overflow-hidden rounded-[24px] bg-[#DCEEEE]">
          <ToyCarousel />
        </div>
      </div>
    </div>
  );
}

function BorderPill({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full border border-[#ACCBcb] bg-white px-2.25 py-0.5 font-nunito text-xs font-medium leading-4 text-[#2F7D7E]">
      {children}
    </span>
  );
}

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
  actionHref: '/explore?tab=parent-resources',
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
  actionHref: '/explore?tab=parent-resources',
};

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
        className="group flex w-full items-center justify-between py-2 text-left transition hover:opacity-85 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2F7D7E] rounded-lg"
      >
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <span className="font-manrope text-base font-medium leading-4 text-[#263238]">
            {emoji}
          </span>
          <span className="font-nunito text-base sm:text-lg font-medium leading-6 text-[#263238] group-hover:text-[#174A4D] transition-colors">
            {label}
          </span>
          <span
            className={`rounded-full px-2.5 py-0.5 font-nunito text-xs font-semibold leading-4 ${valueClassName}`}
          >
            {value}
          </span>
        </div>
        <span
          className={`inline-flex size-6 items-center justify-center rounded-full transition-all duration-300 ${
            isOpen ? 'rotate-270 bg-[#174A4D]/10 text-[#174A4D]' : 'rotate-90 text-[#2F7D7E]'
          }`}
        >
          <AssetIcon name="icon3" size={14} />
        </span>
      </button>

      <div
        className={`grid transition-all duration-300 ease-in-out ${
          isOpen
            ? 'grid-rows-[1fr] opacity-100 pb-2 pt-1'
            : 'grid-rows-[0fr] opacity-0 pointer-events-none'
        }`}
      >
        <div className="overflow-hidden">
          <div className="rounded-xl border border-[#DCEEEE] bg-[#F4F9F9] p-3 text-left">
            <h4 className="font-nunito text-sm font-semibold text-[#174A4D]">{title}</h4>
            <p className="mt-1 font-manrope text-xs leading-4.5 text-[#515B60]">{description}</p>
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#E2EDED] pt-2">
              <span className="font-manrope text-[11px] font-medium text-[#7D8488]">{meta}</span>
              <Link
                href={actionHref}
                className="inline-flex items-center gap-1 rounded-full bg-[#174A4D] px-3 py-1 font-nunito text-xs font-semibold text-white shadow-xs hover:bg-[#2F7D7E] transition-colors"
              >
                <span>{actionText}</span>
                <AssetIcon name="icon2" size={11} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ToyDetails() {
  const [openAccordion, setOpenAccordion] = useState<'freebie' | 'resource' | null>('freebie');

  const toggleAccordion = (key: 'freebie' | 'resource') => {
    setOpenAccordion((prev) => (prev === key ? null : key));
  };

  return (
    <div className="flex h-160.5 w-xl shrink-0 flex-col justify-between overflow-hidden px-8 py-7">
      <div>
        <div className="flex items-center">
          <span className="rounded-full border border-[#D8DDD9] bg-[#F6E6D4] px-3.5 py-1 font-nunito text-xs font-medium leading-4 text-[#174A4D]">
            ✦ OT Recommended
          </span>
        </div>
        <h3 className="mt-2.5 font-nunito text-[28px] font-medium leading-8 text-[#174A4D]">
          Grimm&apos;s Rainbow Arc Stacker
        </h3>
        <p className="mt-2 font-manrope text-sm leading-5 tracking-[-0.084px] text-[#515B60]">
          The Rainbow Arc Stacker builds spatial reasoning and colour recognition through open-ended
          play. Children naturally discover balance, sequencing, and cause-and-effect while creating
          freely. OT-recommended from 12 months up.
        </p>
        <p className="mt-2 font-manrope text-xs font-medium leading-4 tracking-[0.48px] text-[#7D8488]">
          Why we love it:
        </p>
        <p className="mt-1 font-lora text-xs sm:text-sm italic leading-5 tracking-[-0.084px] text-[#2F7D7E]">
          &quot;Encourages spatial reasoning, color sequencing, and open-ended creativity - all
          through the joy of self-directed play.&quot;
        </p>
        <div className="mt-2.5 flex gap-1.5">
          <BorderPill>Ages 12 mo+</BorderPill>
          <BorderPill>Open-ended</BorderPill>
        </div>
        <div className="mt-3.5">
          <Link
            href="/explore?tab=therapy-toys"
            className="flex h-10 w-fit items-center gap-1.5 rounded-full border border-[#ACCBcb] bg-linear-to-b from-[#2F7D7E]/60 to-[#2F7D7E] px-6 py-2 font-nunito text-sm font-semibold text-white shadow-[0_4px_16px_rgba(8,55,55,0.09)]"
          >
            Shop Now
            <AssetIcon name="icon2" size={14} />
          </Link>
          <p className="mt-1.5 flex max-w-80 gap-1 font-manrope text-[11px] leading-4 text-[#607077]">
            <span className="text-xs text-[#ADB1AE]">ⓘ</span>
            This is an affiliate link — we may earn a small commission at no extra cost to you.
          </p>
        </div>
      </div>

      <div className="pt-2">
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
  );
}

function DesktopToySpotlight() {
  return (
    <div className="hidden bg-[#F0F9FF] px-20 py-28 min-[1600px]:block">
      <div className="mx-auto max-w-365.5">
        <header className="flex items-end justify-between">
          <div className="flex w-143.25 flex-col items-start gap-4">
            <span className="rounded-xl border border-[#D4D6D7] bg-[#FFFDF8] px-2 py-1.5 font-manrope text-sm leading-5.5 tracking-[-0.084px] text-[#515B60]">
              OT-recommended
            </span>
            <h2 className="font-nunito text-5xl font-semibold leading-14 tracking-[-0.48px] text-[#263238]">
              Toy Spotlight
            </h2>
            <p className="w-114 font-manrope text-base leading-6 tracking-[-0.176px] text-[#515B60]">
              Handpicked toys that support real developmental goals — and actually get played with.
            </p>
          </div>
          <Link
            href="/explore?tab=therapy-toys"
            className="inline-flex min-w-20 items-center justify-center gap-1 rounded-full border border-[#ADB1AE] bg-white px-4 py-2 font-nunito text-base font-medium leading-6 tracking-[-0.176px] text-[#263238] transition-colors hover:border-[#2F7D7E] hover:text-[#2F7D7E]"
          >
            <span className="px-1">View toy details</span>
            <AssetIcon name="vector" size={16} />
          </Link>
        </header>
        <div className="mt-16 flex h-160.5 w-full items-center gap-9 overflow-hidden rounded-[24px] bg-white shadow-[0_6px_40px_rgba(23,74,77,0.1)]">
          <ToyGallery />
          <ToyDetails />
        </div>
      </div>
    </div>
  );
}

function ResponsiveToySpotlight() {
  const [openAccordion, setOpenAccordion] = useState<'freebie' | 'resource' | null>('freebie');

  const toggleAccordion = (key: 'freebie' | 'resource') => {
    setOpenAccordion((prev) => (prev === key ? null : key));
  };

  return (
    <div className="bg-[#F0F9FF] px-4 py-16 sm:px-8 sm:py-24 lg:py-28 min-[1600px]:hidden">
      <div className="mx-auto max-w-290">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex rounded-xl border border-[#D4D6D7] bg-[#FFFDF8] px-2 py-1.5 font-manrope text-sm leading-5.5 tracking-[-0.084px] text-[#515B60]">
              OT-recommended
            </span>
            <h2 className="mt-4 font-nunito text-[clamp(28px,5vw,48px)] font-semibold leading-[1.16] tracking-[-0.48px] text-[#263238]">
              Toy Spotlight
            </h2>
            <p className="mt-3 sm:mt-4 max-w-114 font-manrope text-sm sm:text-base leading-6 tracking-[-0.176px] text-[#515B60]">
              Handpicked toys that support real developmental goals — and actually get played with.
            </p>
          </div>
          <Link
            href="/explore?tab=therapy-toys"
            className="inline-flex items-center gap-1 rounded-full border border-[#ADB1AE] bg-white px-4 py-2 font-nunito text-sm font-medium text-[#263238] transition-colors hover:border-[#2F7D7E] hover:text-[#2F7D7E]"
          >
            <span>View toy details</span>
            <AssetIcon name="vector" size={16} />
          </Link>
        </div>

        <div className="mt-10 overflow-hidden rounded-[24px] bg-white shadow-[0_6px_40px_rgba(23,74,77,0.1)] sm:mt-14 lg:flex lg:items-center">
          <div className="shrink-0 overflow-hidden pt-4 sm:pt-6 lg:w-105 lg:pt-0 xl:w-125">
            <ResponsiveToyGallery />
          </div>
          <div className="p-5 sm:p-8 lg:p-9 flex-1">
            <span className="rounded-full border border-[#D8DDD9] bg-[#F6E6D4] px-3.75 py-1.5 font-nunito text-xs font-medium leading-4 text-[#174A4D]">
              ✦ OT Recommended
            </span>
            <h3 className="mt-4 sm:mt-6 font-nunito text-[clamp(24px,3.5vw,32px)] font-medium leading-tight text-[#174A4D]">
              Grimm&apos;s Rainbow Arc Stacker
            </h3>
            <p className="mt-3 sm:mt-4 font-manrope text-xs sm:text-sm leading-5 sm:leading-5.5 tracking-[-0.084px] text-[#515B60]">
              The Rainbow Arc Stacker builds spatial reasoning and colour recognition through
              open-ended play. Children naturally discover balance, sequencing, and cause-and-effect
              while creating freely. OT-recommended from 12 months up.
            </p>
            <p className="mt-3 sm:mt-4 font-lora text-xs sm:text-sm italic leading-5 sm:leading-5.5 text-[#2F7D7E]">
              &quot;Encourages spatial reasoning, color sequencing, and open-ended creativity - all
              through the joy of self-directed play.&quot;
            </p>
            <div className="mt-4 sm:mt-6 flex gap-1.25">
              <BorderPill>Ages 12 mo+</BorderPill>
              <BorderPill>Open-ended</BorderPill>
            </div>
            <div className="mt-5 sm:mt-6">
              <Link
                href="/explore?tab=therapy-toys"
                className="inline-flex h-12 items-center gap-1.75 rounded-full border border-[#ACCBcb] bg-linear-to-b from-[#2F7D7E]/60 to-[#2F7D7E] px-7.25 py-3.25 font-nunito text-sm font-semibold text-white shadow-[0_4px_16px_rgba(8,55,55,0.09)]"
              >
                Shop Now <AssetIcon name="icon2" size={14} />
              </Link>
              <p className="mt-2 flex max-w-80 gap-1.25 font-manrope text-xs leading-4.5 text-[#607077]">
                <span className="text-[12.8px] leading-[19.84px] text-[#ADB1AE]">ⓘ</span>
                This is an affiliate link — we may earn a small commission at no extra cost to you.
              </p>
            </div>
            <div className="my-4 border-t border-[#D8DDD9]" />
            <ExpandableRow
              {...featuredFreebieData}
              isOpen={openAccordion === 'freebie'}
              onToggle={() => toggleAccordion('freebie')}
            />
            <div className="my-2 border-t border-[#D8DDD9]" />
            <ExpandableRow
              {...featuredResourceData}
              isOpen={openAccordion === 'resource'}
              onToggle={() => toggleAccordion('resource')}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export function FeaturedHomeContent() {
  return (
    <section id="toy-spotlight" className="relative overflow-hidden bg-[#FDFDFC] text-[#263238]">
      <DesktopToySpotlight />
      <ResponsiveToySpotlight />
    </section>
  );
}

export const ToySpotlightSection = FeaturedHomeContent;
