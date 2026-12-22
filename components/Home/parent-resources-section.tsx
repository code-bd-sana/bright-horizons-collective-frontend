import { ArrowRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import {
  getParentResourceCategoryHref,
  type ParentResourceCategory,
} from '@/features/parent-resources';

const assetBase = '/Home/figma-home-1183-11479-img';

type Resource = {
  title: string;
  subtitle: string;
  category: ParentResourceCategory;
  priceLabel: string;
  isFree: boolean;
  image: string;
  imageClassName: string;
  imageDesktopPosition: string;
  maskPosition: string;
};

const resources: Resource[] = [
  {
    title: 'Calm-Down Corner Starter Checklist',
    subtitle: 'Printable feelings visuals and co-regulation scripts for big moments.',
    category: 'Big Emotions & Emotional Regulation',
    priceLabel: 'Free',
    isFree: true,
    image: `${assetBase}-image124.png`,
    imageClassName: 'top-[-51px] h-[403px] w-[294px]',
    imageDesktopPosition: 'left-[74px]',
    maskPosition: '19.221px 68.953px',
  },
  {
    title: 'Home Sensory Diet & Play Bundle',
    subtitle: 'Daily sensory regulation cards and heavy-work home play routines.',
    category: 'Sensory Processing',
    priceLabel: '$24',
    isFree: false,
    image: `${assetBase}-image125.png`,
    imageClassName: 'top-0 h-[290px] w-[273px]',
    imageDesktopPosition: 'left-[90px]',
    maskPosition: '3.221px 17.953px',
  },
  {
    title: 'Ages 0–5 Developmental Milestone Guide',
    subtitle: 'Practical motor, play, and sensory checklists tailored by stage.',
    category: 'Developmental Milestones',
    priceLabel: 'Free',
    isFree: true,
    image: `${assetBase}-image126.png`,
    imageClassName: 'top-[-10px] h-[410px] w-[273px]',
    imageDesktopPosition: 'left-[88px]',
    maskPosition: '5.221px 27.953px',
  },
  {
    title: 'School Readiness & Morning Routine Toolkit',
    subtitle: 'Pre-writing warm-ups, visual schedules, and transition prompts.',
    category: 'School Readiness',
    priceLabel: '$39',
    isFree: false,
    image: `${assetBase}-image127.png`,
    imageClassName: 'top-[-67px] h-[474px] w-[259px]',
    imageDesktopPosition: 'left-[91px]',
    maskPosition: '2.221px 84.953px',
  },
];

function ResourceCard({ resource }: { resource: Resource }) {
  return (
    <Link
      href={getParentResourceCategoryHref(resource.category)}
      className="group relative flex h-full w-full max-w-105.5 flex-col overflow-hidden rounded-2xl border border-[#E9F1EE] bg-white transition-all duration-200 hover:-translate-y-1 hover:border-[#C5DEDD] hover:shadow-[0px_12px_28px_rgba(23,74,77,0.08)] sm:rounded-3xl"
    >
      <div className="relative aspect-422/290 w-full shrink-0 overflow-hidden rounded-2xl bg-[#E0E7FF] sm:rounded-3xl">
        <div className="absolute left-1/2 top-1/2 h-72.5 w-105.5 -translate-x-1/2 -translate-y-1/2 scale-[0.34] min-[380px]:scale-[0.41] min-[480px]:scale-[0.50] sm:scale-[0.64] md:scale-[0.80] lg:scale-[0.95] xl:scale-[0.63] min-[1600px]:scale-100">
          <div
            className={`absolute ${resource.imageDesktopPosition} ${resource.imageClassName}`}
            style={{
              maskImage: `url('${assetBase}-image123.svg')`,
              maskPosition: resource.maskPosition,
              maskRepeat: 'no-repeat',
              maskSize: '255.559px 245.637px',
              WebkitMaskImage: `url('${assetBase}-image123.svg')`,
              WebkitMaskPosition: resource.maskPosition,
              WebkitMaskRepeat: 'no-repeat',
              WebkitMaskSize: '255.559px 245.637px',
            }}
          >
            <Image
              src={resource.image}
              alt={resource.title}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 25vw"
              className="object-cover"
            />
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-2.5 sm:gap-3 sm:p-5">
        <div className="flex items-center justify-between gap-1.5 sm:gap-2">
          <span className="min-w-0 truncate rounded-full border border-[#DCE8E4] bg-[#F4F8F6] px-2 py-0.5 font-manrope text-[10px] font-medium text-[#2F7D7E] sm:px-2.5 sm:py-1 sm:text-xs">
            {resource.category}
          </span>
          <span
            className={`shrink-0 rounded-full border px-2 py-0.5 font-nunito text-[11px] font-bold leading-none sm:px-3 sm:py-1 sm:text-sm ${
              resource.isFree
                ? 'border-[#BFE8D1] bg-[#E3F7EC] text-[#16643B]'
                : 'border-[#FAE1D9] bg-[#FCE9E3] text-[#614840]'
            }`}
          >
            {resource.priceLabel}
          </span>
        </div>

        <div className="flex flex-col gap-1 sm:gap-1.5">
          <h3 className="font-nunito text-sm leading-snug font-semibold tracking-[-0.2px] text-[#263238] transition-colors group-hover:text-[#174A4D] sm:text-lg lg:text-xl">
            {resource.title}
          </h3>
          <p className="font-manrope text-[11px] leading-4 tracking-[-0.084px] text-[#515B60] sm:text-sm sm:leading-5.5">
            {resource.subtitle}
          </p>
        </div>
      </div>
    </Link>
  );
}

function ResourcesHeading() {
  return (
    <header className="flex flex-col items-center text-center px-4">
      <span className="rounded-xl border border-[#FAE1D9] bg-[#FCE9E3] px-2 py-1.5 font-manrope text-sm leading-5.5 tracking-[-0.084px] text-[#614840]">
        For parents
      </span>
      <h2 className="mt-4 w-full max-w-143.25 font-nunito text-[clamp(28px,5vw,48px)] leading-[1.16] font-semibold tracking-[-0.48px] text-[#263238]">
        Resources for parents
      </h2>
    </header>
  );
}

function SeeAllLink() {
  return (
    <Link
      href="/explore?tab=parent-resources"
      className="group inline-flex min-w-20 items-center justify-center gap-1.5 rounded-full bg-[#263238] px-5 py-2.5 font-nunito text-base leading-6 font-medium tracking-[-0.176px] text-white hover:bg-[#174A4D] transition-colors shadow-xs"
    >
      <span>See all</span>
      <ArrowRight className="size-4 stroke-2 transition-transform duration-200 group-hover:translate-x-0.5" />
    </Link>
  );
}

export function ParentResourcesSection() {
  return (
    <section className="bg-[#FDFDFC]">
      <div className="mx-auto hidden max-w-[1760px] px-10 pb-28 pt-32 min-[1600px]:block">
        <ResourcesHeading />
        <div className="mt-16 grid grid-cols-4 justify-items-center gap-6">
          {resources.map((resource) => (
            <ResourceCard key={resource.title} resource={resource} />
          ))}
        </div>
        <div className="mt-12 text-center">
          <SeeAllLink />
        </div>
      </div>

      <div className="mx-auto max-w-290 px-3 py-16 min-[1600px]:hidden sm:px-8 sm:py-24 lg:py-32">
        <ResourcesHeading />
        <div className="mt-10 grid grid-cols-2 justify-items-center gap-3 sm:mt-16 sm:gap-8 xl:grid-cols-4">
          {resources.map((resource) => (
            <ResourceCard key={resource.title} resource={resource} />
          ))}
        </div>
        <div className="mt-10 text-center">
          <SeeAllLink />
        </div>
      </div>
    </section>
  );
}
