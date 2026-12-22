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

const heroAssets = {
  badgeCheck: '/Home/figma-home-1183-10835-vector1.svg',
  photo: '/Home/figma-home-1183-10835-image108.png',
} as const;

export function HeroSection({
  headlineLineOne = 'Parenting can feel overwhelming.',
  headlineLineTwo = 'Support should feel simple.',
  subtitle = 'Expert-informed resources, practical strategies and purposeful play to help parents navigate childhood development with confidence.',
  primaryCtaText = 'Explore Parent Resources',
  primaryCtaHref = '/explore?tab=parent-resources',
  secondaryCtaText = 'Explore Free Activities',
  secondaryCtaHref = '/explore?tab=activities',
}: HeroSectionProps) {
  return (
    <section className="relative isolate z-10 overflow-hidden bg-[#FDFDFC] px-4 pt-24 pb-10 text-[#263238] sm:px-6 sm:pt-32 sm:pb-14 lg:pt-25 lg:pb-16">
      <div className="mx-auto flex w-full max-w-340 flex-col items-center text-center">
        <h1 className="mt-5 max-w-241.25 font-nunito text-[clamp(30px,5.2vw,56px)] font-semibold leading-[1.15] tracking-[-0.02em] text-[#263238]">
          <span className="block">{headlineLineOne}</span>
          <span className="mt-1 block text-[#F2985E]">{headlineLineTwo}</span>
        </h1>

        <p className="mt-4 max-w-170 font-manrope text-sm leading-relaxed tracking-[-0.176px] text-[#607077] sm:text-base sm:leading-6">
          {subtitle}
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
          <Link
            href={primaryCtaHref}
            className="inline-flex min-w-20 items-center justify-center gap-2 rounded-full border border-[#ACCBCB] bg-linear-to-b from-[#2F7D7E]/85 to-[#2F7D7E] px-5 py-2.5 font-nunito text-sm font-medium leading-6 tracking-[-0.176px] text-[#F8FAFC] shadow-[inset_0px_-6px_2px_rgba(255,255,255,0.07)] transition-opacity hover:opacity-95 active:scale-[0.99] sm:text-base"
          >
            <span>{primaryCtaText}</span>
            <ArrowRight aria-hidden="true" className="size-4" strokeWidth={1.8} />
          </Link>

          <Link
            href={secondaryCtaHref}
            className="inline-flex min-w-20 items-center justify-center rounded-full border border-[#ACCBCB] bg-white px-5 py-2.5 font-nunito text-sm font-medium leading-6 tracking-[-0.176px] text-[#263238] transition-colors hover:border-[#2F7D7E] hover:bg-[#EDF6F2] active:scale-[0.99] sm:text-base"
          >
            <span>{secondaryCtaText}</span>
          </Link>
        </div>

        <div className="relative mt-8 h-57.5 w-full overflow-hidden rounded-2xl sm:mt-10 sm:h-85 sm:rounded-3xl md:h-100 lg:h-117.5">
          <Image
            src={heroAssets.photo}
            alt="Children celebrating in a sunny flower field"
            fill
            priority
            sizes="(max-width: 640px) 100vw, (max-width: 1400px) 92vw, 1360px"
            className="object-cover object-center"
          />
        </div>
      </div>
    </section>
  );
}

export default HeroSection;
