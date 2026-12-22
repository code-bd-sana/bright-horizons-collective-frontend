'use client';

import { ArrowRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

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

const heroAssets = {
  badgeCheck: '/Home/figma-home-1183-10835-vector1.svg',
  photo: '/Home/figma-home-1183-10835-image108.png',
  photoMask: '/Home/figma-home-1183-10835-image107.svg',
  planCheck: '/Home/figma-home-1183-10835-icon1.svg',
  planStars: '/Home/figma-home-1183-10835-image10.png',
  sparkle: '/Home/figma-home-1183-10835-image112.png',
  streakCreature: '/Home/figma-home-1183-10835-image24.png',
  arrow: '/Home/figma-home-1183-10835-vector.svg',
  horizontalGridMask: '/Home/figma-home-1183-10835-frame2.svg',
  horizontalGrid: '/Home/figma-home-1183-10835-frame3.svg',
  verticalGrid: '/Home/figma-home-1183-10835-frame4.svg',
} as const;

const photoMaskStyle = {
  maskImage: `url('${heroAssets.photoMask}')`,
  maskPosition: '15px 144px',
  maskRepeat: 'no-repeat',
  maskSize: '1444px 711px',
  WebkitMaskImage: `url('${heroAssets.photoMask}')`,
  WebkitMaskPosition: '15px 144px',
  WebkitMaskRepeat: 'no-repeat',
  WebkitMaskSize: '1444px 711px',
};

const gridMaskStyle = {
  maskImage: `url('${heroAssets.horizontalGridMask}')`,
  maskPosition: '-123px -392.098px',
  maskRepeat: 'no-repeat',
  maskSize: '1689px 949px',
  WebkitMaskImage: `url('${heroAssets.horizontalGridMask}')`,
  WebkitMaskPosition: '-123px -392.098px',
  WebkitMaskRepeat: 'no-repeat',
  WebkitMaskSize: '1689px 949px',
};

const verticalGridMaskStyle = {
  maskImage: `url('${heroAssets.horizontalGridMask}')`,
  maskPosition: '-238.859px -297.733px',
  maskRepeat: 'no-repeat',
  maskSize: '1689px 949px',
  WebkitMaskImage: `url('${heroAssets.horizontalGridMask}')`,
  WebkitMaskPosition: '-238.859px -297.733px',
  WebkitMaskRepeat: 'no-repeat',
  WebkitMaskSize: '1689px 949px',
};

function ToolkitPopupCard() {
  return (
    <div className="absolute left-[calc(50%-702.98px)] top-[550.66px] z-30 flex h-54.25 w-[298.058px] items-center justify-center">
      <div className="h-44.75 w-68.75 rotate-[-8.34deg] rounded-2xl border-2 border-white/10 bg-[#F9F3ED] px-5.5 py-4.5 shadow-[0px_8px_18px_rgba(23,74,77,0.15)]">
        <p className="font-manrope text-xs font-semibold uppercase leading-4.5 tracking-[0.48px] text-[#263238]">
          Parent Toolkit
        </p>
        {toolkitItems.map((item, index) => (
          <div
            key={item}
            className={`flex w-45 items-center gap-2 ${index % 2 === 0 ? 'h-7.5 pt-2.5' : 'h-6.75 pt-1.75'}`}
          >
            <span
              className={`flex size-4.25 shrink-0 items-center justify-center rounded-[8.5px] border-2 ${index < 3 ? 'border-[#2F7D7E] bg-[#2F7D7E]' : 'border-[#D5E5E5]'}`}
            >
              {index < 3 && <Image src={heroAssets.planCheck} alt="" width={9} height={9} />}
            </span>
            <span
              className={`whitespace-nowrap font-nunito text-xs font-medium leading-4 ${index === 3 ? 'text-[#263238]' : 'text-[#7D8488]'}`}
            >
              {item}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function TrustMarks() {
  return (
    <div className="absolute left-[calc(50%-0.5px)] top-123.5 z-20 flex -translate-x-1/2 items-start gap-6 text-center">
      {['Licensed Pediatric OT', 'Family-Centered', 'Designed for Ages 0–8'].map((label) => (
        <div key={label} className="flex flex-col items-center gap-2">
          <span className="flex size-8 items-center justify-center overflow-hidden rounded-full bg-[#E9F1EE]">
            <span className="flex size-5 items-center justify-center rounded-full bg-[#82B1B2]">
              <Image src={heroAssets.badgeCheck} alt="" width={16} height={16} />
            </span>
          </span>
          <span className="whitespace-nowrap font-manrope text-sm leading-5.5 tracking-[-0.084px] text-[#493630]">
            {label}
          </span>
        </div>
      ))}
    </div>
  );
}

function DesktopHero({
  headlineLineOne,
  headlineLineTwo,
  subtitle,
  primaryCtaText,
  primaryCtaHref,
  secondaryCtaText,
  secondaryCtaHref,
}: Required<HeroSectionProps>) {
  return (
    <div className="relative mx-auto hidden aspect-1920/950 w-full max-w-[1920px] xl:block">
      <div
        className="relative h-237.5 w-[1920px] origin-top-left"
        style={{ transform: 'scale(min(1, calc(100vw / 1920px)))' }}
      >
        <div
          className="pointer-events-none absolute left-59.5 top-[597.1px] h-[340.933px] w-[1417.001px]"
          style={gridMaskStyle}
        >
          <Image src={heroAssets.horizontalGrid} alt="" fill className="object-fill" />
        </div>
        <div className="pointer-events-none absolute left-[353.86px] top-[502.73px] flex h-[528.973px] w-[1193.264px] items-center justify-center">
          <div
            className="relative h-[1193.264px] w-[528.973px] -rotate-90"
            style={verticalGridMaskStyle}
          >
            <Image src={heroAssets.verticalGrid} alt="" fill className="object-fill" />
          </div>
        </div>

        <div className="absolute left-[calc(50%-0.5px)] top-41 z-20 flex -translate-x-1/2 flex-col items-center gap-7 text-center">
          <div className="flex w-241.25 flex-col items-center gap-4">
            <div className="relative">
              <h1 className="w-241.25 font-nunito text-[56px] font-semibold leading-[1.15] tracking-[-0.56px] text-[#263238]">
                <span className="block">{headlineLineOne}</span>
                <span className="mt-1 block text-[#F2985E]">{headlineLineTwo}</span>
              </h1>
              <div className="pointer-events-none absolute right-[-82.5px] -top-3.75 flex size-[113.335px] items-center justify-center">
                <Image
                  src={heroAssets.sparkle}
                  alt=""
                  width={99}
                  height={99}
                  className="size-[99.259px] rotate-[81.16deg] object-cover"
                />
              </div>
            </div>

            <p className="w-169.25 font-manrope text-base leading-6 tracking-[-0.176px] text-[#607077]">
              {subtitle}
            </p>
          </div>

          <div className="flex items-center justify-center gap-3.5">
            <Link
              href={primaryCtaHref}
              className="relative inline-flex min-w-20 items-center justify-center gap-1.5 overflow-hidden rounded-full border border-[#ACCBCB] bg-linear-to-b from-[#2F7D7E]/80 to-[#2F7D7E] px-5 py-2.5 font-nunito text-sm font-medium leading-6 tracking-[-0.176px] text-[#F8FAFC] shadow-[inset_0px_-6px_2px_rgba(255,255,255,0.07)] transition-opacity hover:opacity-95"
            >
              <span>{primaryCtaText}</span>
              <Image src={heroAssets.arrow} alt="" width={16} height={16} />
            </Link>

            <Link
              href={secondaryCtaHref}
              className="inline-flex min-w-20 items-center justify-center rounded-full border border-[#ACCBCB] bg-white px-5 py-2.5 font-nunito text-sm font-medium leading-6 tracking-[-0.176px] text-[#263238] transition-colors hover:border-[#2F7D7E] hover:bg-[#EDF6F2]"
            >
              <span>{secondaryCtaText}</span>
            </Link>
          </div>
        </div>

        <TrustMarks />

        <div
          className="pointer-events-none absolute left-1/2 top-75.75 h-234 w-379.5 -translate-x-1/2"
          style={photoMaskStyle}
        >
          <Image
            src={heroAssets.photo}
            alt="Children celebrating in a sunny flower field"
            fill
            priority
            className="object-cover"
          />
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-28 bg-linear-to-t from-[#FDFDFC] to-transparent" />

        <ToolkitPopupCard />
        <div className="pointer-events-none absolute left-[calc(50%-800px)] top-123.5 z-30 flex size-[177.031px] items-center justify-center">
          <Image
            src={heroAssets.planStars}
            alt=""
            width={134}
            height={134}
            className="size-33.5 rotate-[24.1deg] object-cover"
          />
        </div>

        <div className="pointer-events-none absolute left-[calc(50%+483.96px)] top-133.5 z-30 flex h-[43.645px] w-[39.853px] items-center justify-center">
          <div className="relative h-9 w-7.5 rotate-[-161.55deg] overflow-hidden -scale-y-100">
            <Image
              src={heroAssets.streakCreature}
              alt=""
              fill
              className="h-[117.99%] w-[140.17%] max-w-none -translate-x-1/4 translate-y-[-18%] object-cover"
            />
          </div>
        </div>
        <div className="absolute left-[calc(50%+418.97px)] top-138.25 z-30 flex h-[115.903px] w-[104.604px] items-center justify-center">
          <div className="flex h-24 w-22 rotate-[18.65deg] flex-col items-center rounded-[16.551px] border border-[#D9F99D] bg-[#F7FEE7] px-3.5 py-[12.822px] shadow-[0px_4.729px_11.822px_rgba(23,74,77,0.1)]">
            <span className="font-manrope text-[23.644px] leading-[35.466px]">🌱</span>
            <span className="font-nunito text-center text-xs font-bold leading-4 text-[#174A4D]">
              OT-backed
              <br />
              Guides
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function CompactHero({
  headlineLineOne,
  headlineLineTwo,
  subtitle,
  primaryCtaText,
  primaryCtaHref,
  secondaryCtaText,
  secondaryCtaHref,
}: Required<HeroSectionProps>) {
  return (
    <div className="relative flex min-h-0 flex-col items-center overflow-hidden px-4 pb-10 pt-24 text-center sm:px-6 sm:pb-14 sm:pt-32 md:pt-36 xl:hidden">
      <div className="relative z-20 flex w-full max-w-169.25 flex-col items-center gap-5 sm:gap-8">
        <div className="flex w-full flex-col items-center gap-3 sm:gap-4">
          <div className="relative max-w-full px-1">
            <h1 className="font-nunito text-[clamp(28px,7vw,46px)] font-semibold leading-[1.16] tracking-[-0.02em] text-[#263238] sm:text-5xl">
              <span className="block">{headlineLineOne}</span>
              <span className="mt-1 block text-[#F2985E]">{headlineLineTwo}</span>
            </h1>
            <Image
              src={heroAssets.sparkle}
              alt=""
              width={60}
              height={60}
              className="pointer-events-none absolute right-0 -top-6 size-9 rotate-[81.16deg] object-cover sm:-right-8 sm:-top-6 sm:size-14"
            />
          </div>
          <p className="max-w-155 font-manrope text-sm leading-relaxed text-[#607077] sm:text-base">
            {subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            href={primaryCtaHref}
            className="inline-flex min-w-20 items-center justify-center gap-1.5 rounded-full border border-[#ACCBCB] bg-linear-to-b from-[#2F7D7E]/80 to-[#2F7D7E] px-4 py-2.5 font-nunito text-sm font-medium leading-6 text-[#F8FAFC] shadow-[inset_0px_-6px_2px_rgba(255,255,255,0.07)] transition-transform active:scale-95 sm:text-base"
          >
            <span>{primaryCtaText}</span>
            <ArrowRight aria-hidden="true" className="size-4" strokeWidth={1.8} />
          </Link>
          <Link
            href={secondaryCtaHref}
            className="inline-flex min-w-20 items-center justify-center rounded-full border border-[#ACCBCB] bg-white px-4 py-2.5 font-nunito text-sm font-medium leading-6 text-[#263238] transition-colors hover:border-[#2F7D7E] hover:bg-[#EDF6F2] sm:text-base"
          >
            <span>{secondaryCtaText}</span>
          </Link>
        </div>
      </div>

      <div className="relative z-20 mt-6 flex flex-wrap justify-center gap-x-4 gap-y-3 sm:mt-8 sm:gap-x-6 sm:gap-y-4">
        {['Licensed Pediatric OT', 'Family-Centered', 'Designed for Ages 0–8'].map((label) => (
          <div key={label} className="flex items-center gap-2 sm:flex-col">
            <span className="flex size-7 items-center justify-center rounded-full bg-[#E9F1EE] sm:size-8">
              <span className="flex size-4 items-center justify-center rounded-full bg-[#82B1B2] sm:size-5">
                <Image src={heroAssets.badgeCheck} alt="" width={14} height={14} />
              </span>
            </span>
            <span className="font-manrope text-xs leading-tight tracking-[-0.084px] text-[#493630] sm:text-sm sm:leading-5.5">
              {label}
            </span>
          </div>
        ))}
      </div>

      <div className="relative mt-6 h-55 w-full max-w-225 overflow-hidden rounded-2xl sm:mt-8 sm:h-80 sm:rounded-3xl md:h-95">
        <Image
          src={heroAssets.photo}
          alt="Children celebrating in a sunny flower field"
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 90vw, 900px"
          className="object-cover object-center"
        />
        <div className="absolute bottom-0 left-0 right-0 h-24 bg-linear-to-t from-[#FDFDFC] to-transparent sm:h-28" />
      </div>
    </div>
  );
}

export function HeroSection({
  headlineLineOne = 'Parenting can feel overwhelming.',
  headlineLineTwo = 'Support should feel simple.',
  subtitle = 'Expert-informed resources, practical strategies and purposeful play to help parents navigate childhood development with confidence.',
  primaryCtaText = 'Explore Parent Resources',
  primaryCtaHref = '/explore?tab=parent-resources',
  secondaryCtaText = 'Explore Free Activities',
  secondaryCtaHref = '/explore?tab=activities',
}: HeroSectionProps) {
  const content = {
    headlineLineOne,
    headlineLineTwo,
    subtitle,
    primaryCtaText,
    primaryCtaHref,
    secondaryCtaText,
    secondaryCtaHref,
  };

  return (
    <section className="relative isolate z-10 overflow-hidden bg-[#FDFDFC] text-[#263238]">
      <DesktopHero {...content} />
      <CompactHero {...content} />
    </section>
  );
}

export default HeroSection;
