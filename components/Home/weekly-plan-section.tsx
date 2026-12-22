'use client';

import { ArrowRight, CheckCircle2, Moon, Utensils, type LucideIcon } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

import {
  PARENT_RESOURCE_CATEGORY_DETAILS,
  type ParentResourceCategory,
} from '@/features/parent-resources';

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

const accessFormats = [
  'Free & Paid Resources',
  'Individual Purchases',
  'Bundles',
  'Comprehensive Toolkits',
] as const;

export function WeeklyPlanSection() {
  return (
    <section
      id="parent-resource-categories"
      className="relative overflow-hidden bg-[#FDFDFC] px-4 py-12 text-[#263238] sm:px-8 sm:py-16 lg:py-20"
    >
      <div className="mx-auto flex w-full max-w-310 flex-col gap-8 sm:gap-10">
        {/* Compact Header */}
        <header className="mx-auto flex max-w-185 flex-col items-center text-center">
          <span className="rounded-xl border border-[#FAE1D9] bg-[#FCE9E3] px-2.5 py-1 font-manrope text-xs font-medium leading-5 tracking-[-0.084px] text-[#614840] sm:text-sm">
            Parent Resources
          </span>

          <h2 className="mt-3 font-nunito text-[clamp(26px,4vw,44px)] font-semibold leading-[1.16] tracking-[-0.48px] text-[#263238]">
            What can we help you with today?
          </h2>

          <p className="mt-3 max-w-155 font-manrope text-sm leading-relaxed tracking-[-0.176px] text-[#515B60] sm:text-base">
            Choose a topic to explore therapist-designed support—from free starters to individual
            guides, curated bundles, and comprehensive toolkits.
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            {accessFormats.map((format) => (
              <span
                key={format}
                className="rounded-full border border-[#E8EBE8] bg-white px-3 py-1 font-manrope text-xs font-medium text-[#515B60]"
              >
                {format}
              </span>
            ))}
          </div>
        </header>

        {/* Compact 8-Category Grid */}
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4">
          {PARENT_RESOURCE_CATEGORY_DETAILS.map((category) => {
            const iconStyle = categoryIconStyles[category.name];
            const IconComponent = iconStyle.LucideIcon;

            return (
              <Link
                key={category.name}
                href={category.href}
                className="group flex flex-col justify-between rounded-3xl border border-[#E9F1EE] bg-white p-5 shadow-[0_2px_8px_rgba(0,0,0,0.03)] transition-all hover:-translate-y-0.5 hover:border-[#ACCBCB] hover:shadow-[0_6px_16px_rgba(23,74,77,0.08)]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`flex size-12 shrink-0 items-center justify-center rounded-2xl ${iconStyle.background}`}
                    >
                      {iconStyle.svgSrc ? (
                        <Image
                          src={iconStyle.svgSrc}
                          alt=""
                          width={24}
                          height={24}
                          className="size-6"
                        />
                      ) : IconComponent ? (
                        <IconComponent
                          aria-hidden="true"
                          className="size-6 text-[#F4845F]"
                          strokeWidth={2}
                        />
                      ) : null}
                    </span>
                    <ArrowRight
                      aria-hidden="true"
                      className="size-4 text-[#9AA3A6] transition-all group-hover:translate-x-0.5 group-hover:text-[#2F7D7E]"
                    />
                  </div>

                  <h3 className="mt-4 font-nunito text-base font-bold leading-5.5 text-[#263238] transition-colors group-hover:text-[#2F7D7E]">
                    {category.name}
                  </h3>

                  <p className="mt-1.5 line-clamp-2 font-manrope text-xs leading-4.5 text-[#607077]">
                    {category.shortDescription}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Single Clean CTA */}
        <div className="flex justify-center">
          <Link
            href="/explore?tab=parent-resources"
            className="inline-flex items-center gap-2 rounded-full bg-[#263238] px-5 py-2.5 font-nunito text-sm font-medium text-white transition-colors hover:bg-[#174A4D]"
          >
            <span>Explore All Parent Resources</span>
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}

export default WeeklyPlanSection;
