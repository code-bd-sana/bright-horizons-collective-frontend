import { ArrowRight, CheckCircle2, Moon, Utensils, type LucideIcon } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

import {
  PARENT_RESOURCE_CATEGORY_DETAILS,
  type ParentResourceCategory,
} from '@/features/parent-resources';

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

function SectionHeading() {
  return (
    <header className="flex flex-col items-center px-4 text-center">
      <span className="rounded-xl border border-[#FAE1D9] bg-[#FCE9E3] px-2 py-1.5 font-manrope text-sm leading-5.5 tracking-[-0.084px] text-[#614840]">
        Parent Resources
      </span>
      <h2 className="mt-4 font-nunito text-[clamp(28px,5vw,48px)] font-semibold leading-[1.16] tracking-[-0.48px] text-[#263238]">
        What can we help you with today?
      </h2>
      <p className="mt-4 max-w-165 font-manrope text-sm leading-6 tracking-[-0.176px] text-[#515B60] sm:text-base">
        Explore free and paid OT-written guides, individual purchases, curated bundles, and
        comprehensive toolkits organized by what your family needs most.
      </p>
    </header>
  );
}

function CategoryCard({
  category,
}: {
  category: (typeof PARENT_RESOURCE_CATEGORY_DETAILS)[number];
}) {
  const iconStyle = categoryIconStyles[category.name];
  const IconComponent = iconStyle.LucideIcon;

  return (
    <Link
      href={category.href}
      className="group flex h-full flex-col justify-between gap-4 rounded-2xl border border-[#E9F1EE] bg-white p-3.5 shadow-[0_4px_12px_rgba(0,0,0,0.04)] transition-all duration-200 hover:border-[#C5DEDD] hover:shadow-[0_8px_24px_rgba(23,74,77,0.08)] sm:gap-6 sm:rounded-3xl sm:p-6 lg:p-7"
    >
      <div className="flex flex-col items-start gap-2 sm:gap-3">
        <span
          className={`flex size-10 shrink-0 items-center justify-center rounded-xl sm:size-12 sm:rounded-2xl ${iconStyle.background}`}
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

        <h3 className="mt-0.5 font-nunito text-sm font-semibold leading-snug tracking-[-0.2px] text-[#263238] sm:mt-1 sm:text-xl sm:font-medium sm:leading-7">
          {category.name}
        </h3>

        <p className="font-manrope text-[11px] leading-4 tracking-[-0.084px] text-[#515B60] sm:text-sm sm:leading-5.5">
          {category.shortDescription}
        </p>
      </div>

      <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[#C5DEDD] bg-[#F4F9F9] py-0.5 pl-2.5 pr-1 font-nunito text-[11px] font-semibold text-[#174A4D] shadow-2xs transition-all duration-200 group-hover:border-[#2F7D7E] group-hover:bg-white group-hover:shadow-xs sm:gap-2 sm:py-1 sm:pl-3.5 sm:pr-1.5 sm:text-sm">
        <span>Explore</span>
        <span className="flex size-5 items-center justify-center rounded-full bg-[#174A4D] text-white transition-all duration-300 group-hover:translate-x-0.5 group-hover:bg-[#2F7D7E] sm:size-6">
          <ArrowRight aria-hidden="true" className="size-3 stroke-[2.2] sm:size-3.5" />
        </span>
      </span>
    </Link>
  );
}

function SeeAllLink() {
  return (
    <Link
      href="/explore?tab=parent-resources"
      className="group inline-flex min-w-20 items-center justify-center gap-1.5 rounded-full bg-[#263238] px-5 py-2.5 font-nunito text-base font-medium leading-6 tracking-[-0.176px] text-white shadow-xs transition-colors hover:bg-[#174A4D]"
    >
      <span>See all resources</span>
      <ArrowRight
        aria-hidden="true"
        className="size-4 stroke-2 transition-transform duration-200 group-hover:translate-x-0.5"
      />
    </Link>
  );
}

export function WeeklyPlanSection() {
  return (
    <section
      id="parent-resource-categories"
      className="relative overflow-hidden bg-[#FDFDFC] text-[#263238]"
    >
      {/* Subtle decorative cloud band matching homepage hero-to-content transition */}
      <Image
        src={`${assetBase}-img-union.svg`}
        alt=""
        width={2140}
        height={502}
        className="pointer-events-none absolute left-1/2 -top-60 max-w-none -translate-x-1/2 opacity-55 max-[1599px]:-top-40 max-[1599px]:h-85 max-[1599px]:w-360"
      />

      <div className="relative z-10 mx-auto max-w-290 px-3 py-16 sm:px-8 sm:py-24 min-[1600px]:max-w-[1760px] min-[1600px]:px-10 min-[1600px]:pb-24 min-[1600px]:pt-32">
        <SectionHeading />

        <div className="mt-10 grid grid-cols-2 gap-3 sm:mt-14 sm:gap-6 lg:grid-cols-4">
          {PARENT_RESOURCE_CATEGORY_DETAILS.map((category) => (
            <CategoryCard key={category.name} category={category} />
          ))}
        </div>

        <div className="mt-10 text-center sm:mt-12">
          <SeeAllLink />
        </div>
      </div>
    </section>
  );
}

export default WeeklyPlanSection;
