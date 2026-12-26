'use client';

import { ArrowRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRef } from 'react';
import { MagneticButton, TiltCard } from '@/components/animations';
import {
  getParentResourceCategoryHref,
  type ParentResourceCategory,
} from '@/features/parent-resources';
import { BHC_EASE, ensureGsapRegistered, gsap, useGSAP } from '@/lib/animations/gsap';

const assetBase = '/Home/figma-home-1183-11479-img';

type Resource = {
  title: string;
  subtitle: string;
  category: ParentResourceCategory;
  priceLabel: string;
  isFree: boolean;
  image: string;
  backdropColor: string;
};

const resources: Resource[] = [
  {
    title: 'Calm-Down Corner Starter Checklist',
    subtitle: 'Printable feelings visuals and co-regulation scripts for big moments.',
    category: 'Big Emotions & Emotional Regulation',
    priceLabel: 'Free',
    isFree: true,
    image: `${assetBase}-image124.png`,
    backdropColor: '#E0E7FF',
  },
  {
    title: 'Home Sensory Diet & Play Bundle',
    subtitle: 'Daily sensory regulation cards and heavy-work home play routines.',
    category: 'Sensory Processing',
    priceLabel: '$24',
    isFree: false,
    image: `${assetBase}-image125.png`,
    backdropColor: '#E5F2F2',
  },
  {
    title: 'Ages 0–5 Developmental Milestone Guide',
    subtitle: 'Practical motor, play, and sensory checklists tailored by stage.',
    category: 'Developmental Milestones',
    priceLabel: 'Free',
    isFree: true,
    image: `${assetBase}-image126.png`,
    backdropColor: '#FFF1EB',
  },
  {
    title: 'School Readiness & Morning Routine Toolkit',
    subtitle: 'Pre-writing warm-ups, visual schedules, and transition prompts.',
    category: 'School Readiness',
    priceLabel: '$39',
    isFree: false,
    image: `${assetBase}-image127.png`,
    backdropColor: '#F6E6D4',
  },
];

function ResourceCard({ resource }: { resource: Resource }) {
  return (
    <TiltCard
      maxTilt={6.5}
      scaleOnHover={1.02}
      glareColor="rgba(255, 253, 248, 0.65)"
      glareOpacity={0.5}
      className="h-full w-full rounded-2xl sm:rounded-3xl"
    >
      <Link
        href={getParentResourceCategoryHref(resource.category)}
        className="group relative flex h-full w-full flex-col overflow-hidden rounded-2xl border border-[#E9F1EE] bg-white shadow-[0_6px_18px_rgba(23,74,77,0.05)] transition-colors duration-200 hover:border-[#ACCBCB] hover:shadow-[0_14px_34px_rgba(23,74,77,0.1)] sm:rounded-3xl"
      >
        {/* Top 3D Printable Folio Pocket */}
        <div
          className="relative flex aspect-422/290 w-full shrink-0 items-end justify-center overflow-hidden rounded-t-2xl px-5 pt-6 sm:rounded-t-3xl sm:px-6 sm:pt-7"
          style={{ backgroundColor: resource.backdropColor }}
        >
          {/* Floating Sticker Price Tag */}
          <span
            className={`absolute right-3.5 top-3.5 z-20 -rotate-3 rounded-full border px-2.5 py-1 font-nunito text-xs font-bold leading-none shadow-xs transition-transform duration-300 group-hover:rotate-0 group-hover:scale-110 sm:px-3 sm:py-1 sm:text-sm ${
              resource.isFree
                ? 'border-[#BFE8D1] bg-[#E3F7EC] text-[#16643B]'
                : 'border-[#FAE1D9] bg-[#FCE9E3] text-[#614840]'
            }`}
          >
            {resource.priceLabel}
          </span>

          {/* Popped Arch Preview Card */}
          <div className="relative h-full w-4/5 overflow-hidden rounded-t-[110px] border-x-4 border-t-4 border-white/85 bg-white shadow-[0_-6px_24px_rgba(23,74,77,0.09)] transition-transform duration-500 ease-out group-hover:-translate-y-2 group-hover:scale-[1.03]">
            <Image
              src={resource.image}
              alt={resource.title}
              fill
              sizes="(max-width: 640px) 80vw, (max-width: 1024px) 40vw, 22vw"
              className="object-cover object-top"
            />
          </div>
        </div>

        {/* Details */}
        <div className="flex flex-1 flex-col justify-between gap-3 p-4 sm:p-5.5">
          <div>
            <span className="inline-block max-w-full truncate rounded-full border border-[#DCE8E4] bg-[#F4F8F6] px-2.5 py-1 font-manrope text-[11px] font-medium text-[#2F7D7E] sm:text-xs">
              {resource.category}
            </span>

            <h3 className="mt-2.5 font-nunito text-base font-semibold leading-snug tracking-[-0.2px] text-[#263238] transition-colors group-hover:text-[#174A4D] sm:text-lg lg:text-xl">
              {resource.title}
            </h3>

            <p className="mt-1.5 font-manrope text-xs leading-4.5 tracking-[-0.084px] text-[#515B60] sm:text-sm sm:leading-5.5">
              {resource.subtitle}
            </p>
          </div>
        </div>
      </Link>
    </TiltCard>
  );
}

export function ParentResourcesSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      ensureGsapRegistered();
      const section = sectionRef.current;
      if (!section) {
        return;
      }

      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        if (headingRef.current) {
          gsap.from(headingRef.current, {
            y: 28,
            autoAlpha: 0,
            duration: 0.75,
            ease: BHC_EASE.smooth,
            clearProps: 'transform,opacity,visibility',
            scrollTrigger: {
              trigger: headingRef.current,
              start: 'top 86%',
              once: true,
            },
          });
        }

        if (gridRef.current) {
          gsap.from(gridRef.current.children, {
            y: 52,
            rotateY: -7,
            scale: 0.94,
            autoAlpha: 0,
            duration: 0.8,
            stagger: 0.1,
            ease: BHC_EASE.smooth,
            clearProps: 'transform,opacity,visibility',
            scrollTrigger: {
              trigger: gridRef.current,
              start: 'top 84%',
              once: true,
            },
          });
        }

        if (ctaRef.current) {
          gsap.from(ctaRef.current, {
            y: 20,
            autoAlpha: 0,
            duration: 0.6,
            ease: BHC_EASE.smooth,
            clearProps: 'transform,opacity,visibility',
            scrollTrigger: {
              trigger: ctaRef.current,
              start: 'top 92%',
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

  return (
    <section
      ref={sectionRef}
      className="bg-[#FDFDFC] px-4 py-16 text-[#263238] sm:px-8 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl">
        <header ref={headingRef} className="flex flex-col items-center px-2 text-center">
          <span className="rounded-xl border border-[#FAE1D9] bg-[#FCE9E3] px-2.5 py-1.5 font-manrope text-sm leading-5.5 tracking-[-0.084px] text-[#614840]">
            For parents
          </span>
          <h2 className="mt-4 w-full max-w-xl font-nunito text-[clamp(28px,5vw,48px)] font-semibold leading-[1.16] tracking-[-0.48px] text-[#263238]">
            Resources for parents
          </h2>
        </header>

        <div
          ref={gridRef}
          className="mt-10 grid grid-cols-1 gap-5 sm:mt-14 sm:grid-cols-2 sm:gap-6 xl:grid-cols-4"
          style={{ perspective: '1200px' }}
        >
          {resources.map((resource) => (
            <div key={resource.title} className="h-full">
              <ResourceCard resource={resource} />
            </div>
          ))}
        </div>

        <div ref={ctaRef} className="mt-10 text-center sm:mt-12">
          <MagneticButton strength={8}>
            <Link
              href="/parent-resources"
              className="group inline-flex min-w-20 items-center justify-center gap-2 rounded-full bg-[#263238] px-6 py-3 font-nunito text-base font-medium leading-6 tracking-[-0.176px] text-white shadow-sm transition-colors hover:bg-[#174A4D]"
            >
              <span>See all</span>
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
