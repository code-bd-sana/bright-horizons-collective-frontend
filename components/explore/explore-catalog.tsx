'use client';

import {
  ArrowRight,
  ArrowUpDown,
  Bookmark,
  Check,
  ChevronDown,
  Clock3,
  Search,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { TherapyToyModal, type TherapyToyModalToy } from '@/components/explore/therapy-toy-modal';
import { toggleTherapyToyFavorite } from '@/features/therapy-toys/api/therapy-toys.api';
import {
  useTherapyToys,
  useTherapyToyFavorites,
} from '@/features/therapy-toys/hooks/therapy-toys.queries';
import { therapyToyKeys } from '@/features/therapy-toys/therapy-toy.keys';
import { mapTherapyToyToModal } from '@/features/therapy-toys/model/therapy-toy.mapper';
import type { TherapyToy } from '@/features/therapy-toys/model/therapy-toy.types';
import { useActivities } from '@/features/activities/hooks/activities.queries';
import type { Activity } from '@/features/activities/model/activity.types';
import {
  BACKEND_TO_UI_RESOURCE_TYPE,
  PARENT_RESOURCE_CATEGORIES,
  parentResourceKeys,
  toggleParentResourceFavorite,
  useParentResourceFavorites,
  useParentResources,
  type ParentResource,
} from '@/features/parent-resources';
import { sortExploreItems, type ExploreSortOrder } from '@/features/explore/model/explore-types';
import {
  contentTypes,
  exploreItems,
  filterGroups,
  type ExploreContentType,
  type ExploreItem,
  type FilterKey,
} from '@/lib/explore-data';
import { useSession } from '@/services/api/auth/auth.queries';

type SelectedFilters = Record<FilterKey, string[]>;

export function getMasonryCardHeight(index: number, total: number): number {
  if (total <= 0) return 540;

  const col1Count = Math.ceil(total / 3);
  const col2Count = Math.ceil((total - col1Count) / 2);

  let col = 0;
  let row = index;

  if (index < col1Count) {
    col = 0;
    row = index;
  } else if (index < col1Count + col2Count) {
    col = 1;
    row = index - col1Count;
  } else {
    col = 2;
    row = index - (col1Count + col2Count);
  }

  const smallColForRow = (1 - (row % 3) + 3) % 3;
  return col === smallColForRow ? 480 : 540;
}

function ResourceCard({
  item,
  height,
  saved,
  onSave,
  onOpenToy,
}: {
  item: ExploreItem;
  height: number;
  saved: boolean;
  onSave: () => void;
  onOpenToy?: (item: ExploreItem) => void;
}) {
  const action =
    item.type === 'Activities'
      ? 'View Activity'
      : item.type === 'Parent Resources'
        ? 'Read Resource'
        : 'See Why We Recommend It';

  return (
    <article
      onClick={item.type === 'Therapy Toys' ? () => onOpenToy?.(item) : undefined}
      className={`relative overflow-hidden rounded-2xl border border-[#EDEEF0] bg-white p-4 text-white shadow-[0px_2px_16px_rgba(198,202,209,0.22)] ${item.type === 'Therapy Toys' ? 'cursor-pointer' : ''}`}
      style={{ height: height || 540 }}
    >
      <Image
        src={item.image}
        alt=""
        fill
        sizes="(min-width: 1280px) 23vw, 46vw"
        className="object-cover"
      />
      <div className="absolute inset-x-0 bottom-0 h-[58%] bg-linear-to-t from-[#242424]/85 via-[#242424]/42 to-transparent" />

      <div className="relative flex h-full flex-col justify-between">
        <div className="flex items-start justify-between gap-3">
          {item.featured ? (
            <span className="rounded-full bg-[#E3F7EC] px-2 py-1 font-manrope text-[10px] leading-3.5 text-[#16643B]">
              OT Favorite
            </span>
          ) : (
            <span />
          )}
          <button
            type="button"
            aria-label={saved ? `Remove ${item.title} from saved` : `Save ${item.title}`}
            onClick={(event) => {
              event.stopPropagation();
              onSave();
            }}
            className="flex size-6 items-center justify-center rounded-full bg-white/90 text-[#607077] shadow-[0px_1px_4px_rgba(0,0,0,0.12)]"
          >
            <Bookmark className={saved ? 'size-4 fill-[#2F7D7E] text-[#2F7D7E]' : 'size-4'} />
          </button>
        </div>

        <div className="flex flex-col items-start gap-4">
          <div>
            <h3 className="font-nunito text-xl font-medium leading-7">{item.title}</h3>
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <span className="rounded-full bg-[#DCEEEE] px-2.5 py-0.5 font-nunito text-xs leading-4 text-[#174A4D]">
                {item.age}
              </span>
              <span className="rounded-full bg-[#DCEEEE] px-2.5 py-0.5 font-nunito text-xs leading-4 text-[#174A4D]">
                {item.skill}
              </span>
              <span className="flex items-center gap-1 px-1 font-nunito text-xs leading-4">
                <Clock3 className="size-3" />
                {item.duration}
              </span>
            </div>
          </div>
          {item.type !== 'Therapy Toys' ? (
            <Link
              href={
                item.type === 'Activities'
                  ? `/explore/activities/${item.id}`
                  : `/explore/parent-resources/${item.id}`
              }
              className="flex items-center gap-1 px-2.5 py-2 font-manrope text-base font-semibold leading-6.75 tracking-[-0.24px] text-[#F2B59F]"
            >
              {action}
              <ArrowRight className="size-5" />
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => onOpenToy?.(item)}
              className="flex items-center gap-1 px-2.5 py-2 font-manrope text-base font-semibold leading-6.75 tracking-[-0.24px] text-[#F2B59F]"
            >
              {action}
              <ArrowRight className="size-5" />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

function RealTherapyToyCard({
  toy,
  height,
  saved,
  onSave,
  onOpen,
}: {
  toy: TherapyToy;
  height: number;
  saved: boolean;
  onSave: () => void;
  onOpen: () => void;
}) {
  const isFeatured = toy.status === 'PUBLISHED';
  const imageSrc = toy.imageUrl || '/Home/therapy-toy-kinetic-sand.png';

  return (
    <article
      onClick={onOpen}
      className="relative cursor-pointer overflow-hidden rounded-2xl border border-[#EDEEF0] bg-white p-4 text-white shadow-[0px_2px_16px_rgba(198,202,209,0.22)]"
      style={{ height: height || 540 }}
    >
      <Image
        src={imageSrc}
        alt={toy.name}
        fill
        sizes="(min-width: 1280px) 23vw, 46vw"
        className="object-cover"
        unoptimized={Boolean(toy.imageUrl?.startsWith('http'))}
      />
      <div className="absolute inset-x-0 bottom-0 h-[58%] bg-linear-to-t from-[#242424]/85 via-[#242424]/42 to-transparent" />

      <div className="relative flex h-full flex-col justify-between">
        <div className="flex items-start justify-between gap-3">
          {isFeatured ? (
            <span className="rounded-full bg-[#E3F7EC] px-2 py-1 font-manrope text-[10px] leading-3.5 text-[#16643B]">
              OT Favorite
            </span>
          ) : (
            <span />
          )}
          <button
            type="button"
            aria-label={saved ? `Remove ${toy.name} from saved` : `Save ${toy.name}`}
            onClick={(event) => {
              event.stopPropagation();
              onSave();
            }}
            className="flex size-6 items-center justify-center rounded-full bg-white/90 text-[#607077] shadow-[0px_1px_4px_rgba(0,0,0,0.12)]"
          >
            <Bookmark className={saved ? 'size-4 fill-[#2F7D7E] text-[#2F7D7E]' : 'size-4'} />
          </button>
        </div>

        <div className="flex flex-col items-start gap-4">
          <div>
            <h3 className="font-nunito text-xl font-medium leading-7">{toy.name}</h3>
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <span className="rounded-full bg-[#DCEEEE] px-2.5 py-0.5 font-nunito text-xs leading-4 text-[#174A4D]">
                {toy.minAgeMonths}–{toy.maxAgeMonths} mo
              </span>
              <span className="rounded-full bg-[#DCEEEE] px-2.5 py-0.5 font-nunito text-xs leading-4 text-[#174A4D]">
                {toy.developmentArea}
              </span>
              {toy.price !== null && toy.price !== undefined ? (
                <span className="flex items-center gap-1 px-1 font-nunito text-xs leading-4 text-white">
                  ${toy.price.toFixed(2)}
                </span>
              ) : null}
            </div>
          </div>
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onOpen();
            }}
            className="flex items-center gap-1 px-2.5 py-2 font-manrope text-base font-semibold leading-6.75 tracking-[-0.24px] text-[#F2B59F]"
          >
            See Why We Recommend It
            <ArrowRight className="size-5" />
          </button>
        </div>
      </div>
    </article>
  );
}

function formatAgeRange(minMonths?: number, maxMonths?: number): string {
  const min = minMonths ?? 0;
  const max = maxMonths ?? 2160;
  if (min === 0 && max <= 12) return '0–12 mo';
  if (min >= 12 && max <= 24) return '12–24 mo';
  if (max <= 24) return `${min}–${max} mo`;
  const minYears = Math.floor(min / 12);
  const maxYears = Math.ceil(max / 12);
  if (minYears === maxYears) return `${minYears} yr`;
  if (maxYears >= 18) return `${minYears}+ yr`;
  return `${minYears}–${maxYears} yr`;
}

function RealActivityCard({ activity, height }: { activity: Activity; height: number }) {
  const router = useRouter();
  const imageSrc =
    activity.featuredImageUrl || '/images/admin/activities/stacking-sorting-challenge.png';

  const badgeText =
    activity.otDesigned ||
    (activity.isOtDesigned
      ? 'OT Approved'
      : activity.difficultyLevel === 'CHALLENGING'
        ? 'Advanced'
        : activity.difficultyLevel === 'MODERATE'
          ? 'Moderate'
          : 'Easy');

  return (
    <article
      onClick={() => router.push(`/explore/activities/${activity.id}`)}
      className="relative cursor-pointer overflow-hidden rounded-2xl border border-[#EDEEF0] bg-white p-4 text-white shadow-[0px_2px_16px_rgba(198,202,209,0.22)] transition-transform hover:-translate-y-0.5"
      style={{ height: height || 540 }}
    >
      <Image
        src={imageSrc}
        alt={activity.title}
        fill
        sizes="(min-width: 1280px) 23vw, 46vw"
        className="object-cover"
        unoptimized={Boolean(
          activity.featuredImageUrl?.startsWith('http') ||
          activity.featuredImageUrl?.startsWith('/uploads')
        )}
      />
      <div className="absolute inset-x-0 bottom-0 h-[58%] bg-linear-to-t from-[#242424]/90 via-[#242424]/50 to-transparent" />

      <div className="relative flex h-full flex-col justify-between">
        <div className="flex items-start justify-between gap-3">
          <span className="rounded-full bg-[#E3F7EC] px-2.5 py-1 font-manrope text-[10px] font-semibold leading-3.5 text-[#16643B]">
            {badgeText}
          </span>
          {/* Bookmark & Completed buttons are removed as this card is strictly for show */}
        </div>

        <div className="flex flex-col items-start gap-4">
          <div>
            <h3 className="font-nunito text-xl font-medium leading-7 line-clamp-2">
              {activity.title}
            </h3>
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <span className="rounded-full bg-[#DCEEEE] px-2.5 py-0.5 font-nunito text-xs leading-4 text-[#174A4D]">
                {formatAgeRange(activity.minAgeMonths, activity.maxAgeMonths)}
              </span>
              <span className="rounded-full bg-[#DCEEEE] px-2.5 py-0.5 font-nunito text-xs leading-4 text-[#174A4D]">
                {activity.developmentCategory}
              </span>
              <span className="flex items-center gap-1 px-1 font-nunito text-xs leading-4 text-white">
                <Clock3 className="size-3" />
                {activity.estimatedDuration || '15 min'}
              </span>
            </div>
          </div>

          <Link
            href={`/explore/activities/${activity.id}`}
            onClick={(e) => e.stopPropagation()}
            className="flex items-center gap-1 px-2.5 py-2 font-manrope text-base font-semibold leading-6.75 tracking-[-0.24px] text-[#F2B59F] hover:text-[#f7cbba] transition-colors"
          >
            View Activity
            <ArrowRight className="size-5" />
          </Link>
        </div>
      </div>
    </article>
  );
}

function RealParentResourceCard({
  resource,
  height,
  saved,
  onSave,
}: {
  resource: ParentResource;
  height: number;
  saved: boolean;
  onSave: () => void;
}) {
  const router = useRouter();
  const imageSrc = resource.coverImageUrl || '/figma/explore/resource-parent.png';
  const typeLabel = BACKEND_TO_UI_RESOURCE_TYPE[resource.resourceType] || resource.resourceType;
  const isFree = resource.accessLevel?.includes('LITTLE_STEPS');

  return (
    <article
      onClick={() => router.push(`/explore/parent-resources/${resource.id}`)}
      className="relative cursor-pointer overflow-hidden rounded-2xl border border-[#EDEEF0] bg-white p-4 text-white shadow-[0px_2px_16px_rgba(198,202,209,0.22)] transition-transform hover:-translate-y-0.5"
      style={{ height: height || 540 }}
    >
      <Image
        src={imageSrc}
        alt={resource.title}
        fill
        sizes="(min-width: 1280px) 23vw, 46vw"
        className="object-cover"
        unoptimized={Boolean(imageSrc.startsWith('http') || imageSrc.startsWith('/uploads'))}
      />
      <div className="absolute inset-x-0 bottom-0 h-[58%] bg-linear-to-t from-[#242424]/90 via-[#242424]/50 to-transparent" />

      <div className="relative flex h-full flex-col justify-between">
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-full bg-[#E3F7EC] px-2.5 py-1 font-manrope text-[10px] font-semibold leading-3.5 text-[#16643B]">
              {typeLabel}
            </span>
            <span
              className={`rounded-full px-2.5 py-1 font-manrope text-[10px] font-semibold leading-3.5 ${
                isFree ? 'bg-[#EDF6F2] text-[#2F7D7E]' : 'bg-[#FCE9E3] text-[#614840]'
              }`}
            >
              {isFree ? 'Free' : 'Paid'}
            </span>
          </div>
          <button
            type="button"
            aria-label={saved ? `Remove ${resource.title} from saved` : `Save ${resource.title}`}
            onClick={(event) => {
              event.stopPropagation();
              onSave();
            }}
            className="flex size-6 items-center justify-center rounded-full bg-white/90 text-[#607077] shadow-[0px_1px_4px_rgba(0,0,0,0.12)] transition-colors hover:bg-white"
          >
            <Bookmark className={saved ? 'size-4 fill-[#2F7D7E] text-[#2F7D7E]' : 'size-4'} />
          </button>
        </div>

        <div className="flex flex-col items-start gap-4">
          <div>
            <h3 className="font-nunito text-xl font-medium leading-7 line-clamp-2">
              {resource.title}
            </h3>
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              {resource.category && (
                <span className="rounded-full bg-[#DCEEEE] px-2.5 py-0.5 font-nunito text-xs leading-4 text-[#174A4D]">
                  {resource.category}
                </span>
              )}
              <span className="rounded-full bg-[#DCEEEE] px-2.5 py-0.5 font-nunito text-xs leading-4 text-[#174A4D]">
                {typeLabel}
              </span>
              {resource.estimatedReadTime && (
                <span className="flex items-center gap-1 px-1 font-nunito text-xs leading-4 text-white">
                  <Clock3 className="size-3" />
                  {resource.estimatedReadTime}
                </span>
              )}
            </div>
          </div>

          <Link
            href={`/explore/parent-resources/${resource.id}`}
            onClick={(e) => e.stopPropagation()}
            className="flex items-center gap-1 px-2.5 py-2 font-manrope text-base font-semibold leading-6.75 tracking-[-0.24px] text-[#F2B59F] hover:text-[#f7cbba] transition-colors"
          >
            Read Resource
            <ArrowRight className="size-5" />
          </Link>
        </div>
      </div>
    </article>
  );
}

function ExploreSortDropdown({
  value,
  isOpen,
  onOpenChange,
  onChange,
}: {
  value: ExploreSortOrder;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onChange: (order: ExploreSortOrder) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const close = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) onOpenChange(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onOpenChange(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [isOpen, onOpenChange]);

  const sortOptions = [
    { label: 'New to Old', sublabel: 'Newest first', value: 'new-to-old' as const },
    { label: 'Old to New', sublabel: 'Oldest first', value: 'old-to-new' as const },
  ];

  return (
    <div
      ref={containerRef}
      className={`relative w-full md:w-48 shrink-0 ${isOpen ? 'z-50' : 'z-20'}`}
    >
      <button
        type="button"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        onClick={() => onOpenChange(!isOpen)}
        className={`flex h-12 w-full min-w-0 items-center justify-between gap-2 rounded-2xl border px-4 font-nunito text-sm font-medium transition-colors ${
          isOpen
            ? 'border-[#2F7D7E] bg-[#E9F1EE] text-[#174A4D]'
            : value === 'old-to-new'
              ? 'border-[#2F7D7E] bg-[#E9F1EE] text-[#174A4D]'
              : 'border-[#E8EBE8] bg-white text-[#263238] shadow-[0px_1px_2px_rgba(0,0,0,0.05)] hover:border-[#ACCBCB]'
        }`}
      >
        <span className="flex min-w-0 items-center gap-2 truncate">
          <ArrowUpDown
            aria-hidden="true"
            className="size-4 shrink-0 text-[#2F7D7E]"
            strokeWidth={1.7}
          />
          <span className="truncate">
            Sort: {value === 'old-to-new' ? 'Old to New' : 'New to Old'}
          </span>
        </span>
        <ChevronDown
          aria-hidden="true"
          className={`size-4 shrink-0 text-[#2F7D7E] transition-transform ${isOpen ? 'rotate-180' : ''}`}
          strokeWidth={1.8}
        />
      </button>

      {isOpen && (
        <div
          role="listbox"
          aria-label="Sort options"
          className="absolute right-0 top-[calc(100%+8px)] z-50 w-full min-w-52 rounded-2xl border border-[#E8EBE8] bg-white p-3 shadow-[0_10px_28px_rgba(38,50,56,0.14)]"
        >
          <div className="mb-2 px-1 font-manrope text-[11px] font-semibold uppercase tracking-wider text-[#7D8488]">
            Sort by Time
          </div>
          <div className="flex flex-col gap-1">
            {sortOptions.map((option) => {
              const selected = option.value === value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => {
                    onChange(option.value);
                    onOpenChange(false);
                  }}
                  className={`flex min-h-9 w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left font-nunito text-sm font-medium leading-5 transition-colors ${
                    selected ? 'bg-[#E9F1EE] text-[#174A4D]' : 'text-[#263238] hover:bg-[#F4F8F6]'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`grid size-4 shrink-0 place-items-center rounded border ${
                        selected ? 'border-[#2F7D7E] bg-[#2F7D7E]' : 'border-[#CBD5D1] bg-white'
                      }`}
                    >
                      {selected ? <Check aria-hidden="true" className="size-3 text-white" /> : null}
                    </span>
                    <span>{option.label}</span>
                  </div>
                  <span className="font-manrope text-xs text-[#7D8488]">{option.sublabel}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

type ExploreCatalogProps = {
  activeType: ExploreContentType;
  onActiveTypeChange: (type: ExploreContentType) => void;
};

export function ExploreCatalog({ activeType, onActiveTypeChange }: ExploreCatalogProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: session } = useSession();
  const isAuthenticated = Boolean(session?.user);

  const searchParams = useSearchParams();
  const pathname = usePathname();

  const [query, setQuery] = useState(() => searchParams?.get('search') ?? '');
  const filters = useMemo<SelectedFilters>(() => {
    const getParamValues = (name: string): string[] => {
      const val = searchParams?.get(name);
      return val ? val.split(',').filter(Boolean) : [];
    };
    return {
      age: getParamValues('age'),
      skill: getParamValues('skill'),
      category: getParamValues('category'),
      collection: getParamValues('collection'),
      difficulty: getParamValues('difficulty'),
    };
  }, [searchParams]);
  const [selectedToy, setSelectedToy] = useState<TherapyToyModalToy | null>(null);
  const [savedOverrides, setSavedOverrides] = useState<Record<string, boolean>>({});

  const [sortOrder, setSortOrder] = useState<ExploreSortOrder>(() => {
    const sort = searchParams?.get('sort');
    return sort === 'old-to-new' || sort === 'oldest' ? 'old-to-new' : 'new-to-old';
  });
  const [isSortOpen, setIsSortOpen] = useState(false);

  const handleSortOrderChange = (newOrder: ExploreSortOrder) => {
    setSortOrder(newOrder);
    const params = new URLSearchParams(searchParams?.toString() ?? '');
    if (newOrder === 'old-to-new') {
      params.set('sort', newOrder);
    } else {
      params.delete('sort');
    }
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const handleClearAll = () => {
    setQuery('');
    setSortOrder('new-to-old');
    const params = new URLSearchParams();
    const tabParam = searchParams?.get('tab');
    if (tabParam) params.set('tab', tabParam);
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const [savedResourceIds, setSavedResourceIds] = useState<string[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const stored = localStorage.getItem('bhc_saved_explore_resources');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const publicToysQuery = useTherapyToys({
    search: activeType === 'Therapy Toys' ? query || undefined : undefined,
    category: activeType === 'Therapy Toys' ? filters.category[0] : undefined,
    sortBy: 'createdAt',
    sortOrder: sortOrder === 'old-to-new' ? 'asc' : 'desc',
    limit: 100,
  });

  const publicActivitiesQuery = useActivities(
    {
      search: activeType === 'Activities' ? query || undefined : undefined,
      status: 'PUBLISHED',
      limit: 100,
    },
    { enabled: activeType === 'Activities' }
  );

  const publicParentResourcesQuery = useParentResources(
    {
      search: activeType === 'Parent Resources' ? query || undefined : undefined,
      status: 'PUBLISHED',
      limit: 100,
    },
    { enabled: activeType === 'Parent Resources' }
  );

  const favoritesQuery = useTherapyToyFavorites({
    enabled: isAuthenticated,
  });

  const parentResourceFavoritesQuery = useParentResourceFavorites({
    enabled: isAuthenticated && activeType === 'Parent Resources',
  });

  const [savedParentResourceOverrides, setSavedParentResourceOverrides] = useState<
    Record<string, boolean>
  >({});

  const savedParentResourceIds = useMemo(() => {
    if (!isAuthenticated) return new Set<string>();
    const baseIds = parentResourceFavoritesQuery.data?.resourceIds ?? [];
    const ids = new Set(baseIds.filter((id) => savedParentResourceOverrides[id] !== false));
    for (const [id, saved] of Object.entries(savedParentResourceOverrides)) {
      if (saved) ids.add(id);
      else ids.delete(id);
    }
    return ids;
  }, [parentResourceFavoritesQuery.data, isAuthenticated, savedParentResourceOverrides]);

  const toggleParentResourceFavoriteMutation = useMutation({
    mutationFn: toggleParentResourceFavorite,
    onMutate: async (resourceId: string) => {
      const willBeSaved = !savedParentResourceIds.has(resourceId);
      setSavedParentResourceOverrides((prev) => ({ ...prev, [resourceId]: willBeSaved }));
      return { resourceId, previousSaved: !willBeSaved };
    },
    onSuccess: (result) => {
      if (result.status === 'favorited') {
        toast.success('Added to favorites.');
      } else {
        toast.success('Removed from favorites.');
      }
    },
    onError: (_error, resourceId, context) => {
      if (context) {
        setSavedParentResourceOverrides((prev) => ({
          ...prev,
          [resourceId]: context.previousSaved,
        }));
      }
      toast.error('Failed to update favorite. Please try again.');
    },
    onSettled: () => {
      void queryClient.invalidateQueries({
        queryKey: [...parentResourceKeys.all, 'favorites'],
      });
    },
  });

  const handleToggleParentResourceSave = (resourceId: string) => {
    if (!isAuthenticated) {
      handleRequireLogin();
      return;
    }
    toggleParentResourceFavoriteMutation.mutate(resourceId);
  };

  const savedToyIds = useMemo(() => {
    if (!isAuthenticated) return new Set<string>();
    const baseIds = favoritesQuery.data?.toyIds ?? [];
    const ids = new Set(baseIds.filter((id) => savedOverrides[id] !== false));
    for (const [id, saved] of Object.entries(savedOverrides)) {
      if (saved) ids.add(id);
      else ids.delete(id);
    }
    return ids;
  }, [favoritesQuery.data, isAuthenticated, savedOverrides]);

  const toggleToyFavoriteMutation = useMutation({
    mutationFn: toggleTherapyToyFavorite,
    onMutate: async (toyId: string) => {
      const willBeSaved = !savedToyIds.has(toyId);
      setSavedOverrides((prev) => ({ ...prev, [toyId]: willBeSaved }));
      return { toyId, previousSaved: !willBeSaved };
    },
    onSuccess: (result) => {
      if (result.status === 'favorited') {
        toast.success('Added to favorites.');
      } else {
        toast.success('Removed from favorites.');
      }
    },
    onError: (_error, toyId, context) => {
      if (context) {
        setSavedOverrides((prev) => ({ ...prev, [toyId]: context.previousSaved }));
      }
      toast.error('Failed to update favorite. Please try again.');
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: [...therapyToyKeys.all, 'favorites'] });
    },
  });

  const handleRequireLogin = () => {
    toast.info('Please log in to save favorites.');
    router.push('/login');
  };

  const handleToggleToySave = (toyId: string) => {
    if (!isAuthenticated) {
      handleRequireLogin();
      return;
    }
    toggleToyFavoriteMutation.mutate(toyId);
  };

  const handleSaveResource = (id: string) => {
    if (!isAuthenticated) {
      handleRequireLogin();
      return;
    }
    setSavedResourceIds((current) => {
      const next = current.includes(id) ? current.filter((item) => item !== id) : [...current, id];
      try {
        localStorage.setItem('bhc_saved_explore_resources', JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const [openGroup, setOpenGroup] = useState<FilterKey | null>(() =>
    activeType === 'Parent Resources' ? 'category' : 'age'
  );

  const activeFilterGroups = useMemo(() => {
    if (activeType !== 'Parent Resources') return filterGroups;
    return filterGroups.map((group) =>
      group.key === 'category'
        ? {
            ...group,
            options: [...PARENT_RESOURCE_CATEGORIES],
          }
        : group
    );
  }, [activeType]);

  const setSingleCategoryFilter = (category: string | null) => {
    const params = new URLSearchParams(searchParams?.toString() ?? '');
    if (category) {
      params.set('category', category);
    } else {
      params.delete('category');
    }
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const results = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    const filtered = exploreItems.filter((item) => {
      if (item.type !== activeType) return false;
      const matchesQuery =
        !normalizedQuery ||
        [item.title, item.age, item.skill, item.category, item.collection, item.difficulty]
          .join(' ')
          .toLowerCase()
          .includes(normalizedQuery);
      const matchesFilters = activeFilterGroups.every(
        ({ key }) => filters[key].length === 0 || filters[key].includes(item[key])
      );
      return matchesQuery && matchesFilters;
    });

    return sortExploreItems(filtered, sortOrder);
  }, [activeFilterGroups, activeType, filters, query, sortOrder]);

  const toggleFilter = (key: FilterKey, option: string) => {
    const nextValues = filters[key].includes(option)
      ? filters[key].filter((value) => value !== option)
      : [...filters[key], option];

    const params = new URLSearchParams(searchParams?.toString() ?? '');
    if (nextValues.length > 0) {
      params.set(key, nextValues.join(','));
    } else {
      params.delete(key);
    }
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const realActivities = useMemo(() => {
    if (activeType !== 'Activities') return [];
    const items = publicActivitiesQuery.data?.data ?? [];
    const normalizedQuery = query.trim().toLowerCase();

    const filtered = items
      .filter((activity) => activity.status === 'PUBLISHED')
      .filter((activity) => {
        const matchesQuery =
          !normalizedQuery ||
          [
            activity.title,
            activity.shortDescription,
            activity.developmentCategory,
            activity.developmentGoal,
            activity.difficultyLevel,
            formatAgeRange(activity.minAgeMonths, activity.maxAgeMonths),
          ]
            .join(' ')
            .toLowerCase()
            .includes(normalizedQuery);

        const matchesAge =
          filters.age.length === 0 ||
          filters.age.some((ageOpt) => {
            if (ageOpt === '0–12 mo')
              return activity.minAgeMonths <= 12 && activity.maxAgeMonths >= 0;
            if (ageOpt === '12–24 mo')
              return activity.minAgeMonths <= 24 && activity.maxAgeMonths >= 12;
            if (ageOpt === '2–3 yr')
              return activity.minAgeMonths <= 36 && activity.maxAgeMonths >= 24;
            if (ageOpt === '3–5 yr')
              return activity.minAgeMonths <= 60 && activity.maxAgeMonths >= 36;
            if (ageOpt === '5–7 yr')
              return activity.minAgeMonths <= 84 && activity.maxAgeMonths >= 60;
            return true;
          });

        const matchesSkill =
          filters.skill.length === 0 ||
          filters.skill.some((skillOpt) =>
            activity.developmentCategory?.toLowerCase().includes(skillOpt.toLowerCase())
          );

        const matchesDifficulty =
          filters.difficulty.length === 0 ||
          filters.difficulty.some((diffOpt) => {
            const opt = diffOpt.toLowerCase();
            if (opt === 'easy') return activity.difficultyLevel === 'EASY';
            if (opt === 'moderate') return activity.difficultyLevel === 'MODERATE';
            if (opt === 'advanced') return activity.difficultyLevel === 'CHALLENGING';
            return true;
          });

        return matchesQuery && matchesAge && matchesSkill && matchesDifficulty;
      });

    return sortExploreItems(filtered, sortOrder);
  }, [activeType, filters, publicActivitiesQuery.data?.data, query, sortOrder]);

  const realToys = useMemo(() => {
    if (activeType !== 'Therapy Toys') return [];
    const filtered = (publicToysQuery.data?.items ?? []).filter((toy) => {
      const values = [toy.developmentArea, `${toy.minAgeMonths}–${toy.maxAgeMonths} mo`];
      return filterGroups.every(
        ({ key }) =>
          filters[key].length === 0 ||
          filters[key].some((value) => values.includes(value) || value === toy.developmentArea)
      );
    });

    return sortExploreItems(filtered, sortOrder);
  }, [activeType, filters, publicToysQuery.data, sortOrder]);

  const realParentResources = useMemo(() => {
    if (activeType !== 'Parent Resources') return [];
    const items = (publicParentResourcesQuery.data?.data ?? []) as ParentResource[];
    const normalizedQuery = query.trim().toLowerCase();

    const filtered = items
      .filter((resource) => resource.status === 'PUBLISHED')
      .filter((resource) => {
        const matchesQuery =
          !normalizedQuery ||
          [
            resource.title,
            resource.summary,
            resource.category,
            resource.resourceType,
            resource.author,
          ]
            .filter(Boolean)
            .join(' ')
            .toLowerCase()
            .includes(normalizedQuery);

        const matchesSkill =
          filters.skill.length === 0 ||
          filters.skill.some((skillOpt) =>
            resource.category?.toLowerCase().includes(skillOpt.toLowerCase())
          );

        const matchesCategory =
          filters.category.length === 0 ||
          filters.category.some((catOpt) =>
            resource.category?.toLowerCase().includes(catOpt.toLowerCase())
          );

        return matchesQuery && matchesSkill && matchesCategory;
      });

    return sortExploreItems(filtered, sortOrder);
  }, [activeType, filters, publicParentResourcesQuery.data?.data, query, sortOrder]);

  return (
    <section className="bg-[#FDFDFC] pb-20 pt-12">
      <div className="relative z-30 mx-auto flex max-w-480 items-center gap-4 sm:gap-6 px-20 max-xl:px-8 max-md:flex-col max-md:items-stretch max-md:gap-4 max-md:px-5">
        <div className="grid w-full grid-cols-3 gap-1.75 md:flex md:w-auto md:shrink-0">
          {contentTypes.map((type) => (
            <button
              type="button"
              key={type}
              onClick={() => onActiveTypeChange(type)}
              className={`flex h-12 min-w-0 items-center justify-center rounded-full px-2 text-center font-nunito text-xs font-medium leading-4.5 tracking-[-0.084px] transition-colors sm:px-3 sm:leading-5 md:flex-1 md:whitespace-nowrap md:px-4 md:text-sm ${activeType === type ? 'bg-[#2F7D7E] text-white' : 'bg-[#EFEFEF] text-[#64748B] hover:bg-[#E3F7EC]'}`}
            >
              {type}
            </button>
          ))}
        </div>
        <span className="h-12 w-px shrink-0 bg-[#E8EBE8] max-md:hidden" />
        <div className="flex flex-1 items-center gap-3 w-full max-md:flex-col">
          <label className="flex h-12 w-full flex-1 items-center gap-1.75 rounded-2xl border border-[#FCE9E3] bg-[#FBF6F4] px-5.25 text-[#7D8488]">
            <Search className="size-6 shrink-0 text-[#9AA3A6]" strokeWidth={1.5} />
            <input
              value={query}
              onChange={(event) => {
                const val = event.target.value;
                setQuery(val);
                const params = new URLSearchParams(searchParams?.toString() ?? '');
                if (val.trim()) {
                  params.set('search', val.trim());
                } else {
                  params.delete('search');
                }
                router.replace(`${pathname}?${params.toString()}`, { scroll: false });
              }}
              placeholder="Search activities, speech, sensory play, routines, milestones, toys..."
              className="min-w-0 flex-1 w-full bg-transparent font-nunito text-sm outline-none placeholder:text-[#7D8488] text-ellipsis"
            />
          </label>
          <ExploreSortDropdown
            value={sortOrder}
            isOpen={isSortOpen}
            onOpenChange={setIsSortOpen}
            onChange={handleSortOrderChange}
          />
        </div>
      </div>

      {activeType === 'Parent Resources' && (
        <div className="mx-auto mt-6 max-w-480 px-20 max-xl:px-8 max-md:px-5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSingleCategoryFilter(null)}
              className={`rounded-full border px-3.5 py-1.5 font-nunito text-xs font-semibold transition-colors sm:text-sm ${
                filters.category.length === 0
                  ? 'border-[#2F7D7E] bg-[#2F7D7E] text-white'
                  : 'border-[#E8EBE8] bg-white text-[#515B60] hover:border-[#ACCBCB] hover:text-[#2F7D7E]'
              }`}
            >
              All Categories
            </button>
            {PARENT_RESOURCE_CATEGORIES.map((categoryName) => {
              const isSelected = filters.category.some(
                (selected) => selected.toLowerCase() === categoryName.toLowerCase()
              );
              return (
                <button
                  key={categoryName}
                  type="button"
                  onClick={() => setSingleCategoryFilter(isSelected ? null : categoryName)}
                  className={`rounded-full border px-3.5 py-1.5 font-nunito text-xs font-semibold transition-colors sm:text-sm ${
                    isSelected
                      ? 'border-[#2F7D7E] bg-[#EDF6F2] text-[#2F7D7E]'
                      : 'border-[#E8EBE8] bg-white text-[#515B60] hover:border-[#ACCBCB] hover:text-[#2F7D7E]'
                  }`}
                >
                  {categoryName}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="relative z-10 mx-auto mt-12 flex max-w-480 items-start gap-6 px-20 max-xl:px-8 max-md:flex-col max-md:px-5">
        <div className="w-101.5 shrink-0 max-xl:w-80 max-md:w-full">
          <aside className="w-90.25 rounded-3xl border border-[#E8EBE8] bg-white p-6 shadow-[0px_1px_1px_rgba(0,0,0,0.05)] max-xl:w-full">
            <div className="flex flex-col gap-10 max-md:gap-6">
              {activeFilterGroups.map(({ key, label, options }) => (
                <div key={key} className="w-full">
                  <button
                    type="button"
                    onClick={() => setOpenGroup((current) => (current === key ? null : key))}
                    className="flex w-full items-center justify-between font-nunito text-xl font-medium leading-7 text-[#0F1416]"
                  >
                    {label}
                    <ChevronDown
                      className={`size-6 text-[#2F7D7E] transition-transform ${openGroup === key ? '' : '-rotate-90'}`}
                    />
                  </button>
                  {openGroup === key && (
                    <div className="mt-3 flex flex-col gap-2.5">
                      {options.map((option) => {
                        const checked = filters[key].includes(option);
                        return (
                          <label
                            key={option}
                            className="flex cursor-pointer items-center gap-2.5 font-nunito text-sm font-medium leading-5 tracking-[-0.084px] text-[#263238]"
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleFilter(key, option)}
                              className="sr-only"
                            />
                            <span
                              className={`flex size-4 items-center justify-center rounded border ${checked ? 'border-[#2F7D7E] bg-[#2F7D7E]' : 'border-[#8FB9A8] bg-white'}`}
                            >
                              {checked && <span className="size-1.5 rounded-sm bg-white" />}
                            </span>
                            {option}
                          </label>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </aside>
        </div>

        <div className="min-w-0 flex-1 w-full">
          {activeType === 'Activities' ? (
            publicActivitiesQuery.isLoading ? (
              <div className="columns-1 gap-6 lg:columns-2 xl:columns-3">
                {Array.from({ length: 6 }, (_, index) => (
                  <div
                    key={index}
                    className="mb-6 break-inside-avoid animate-pulse rounded-2xl bg-[#edf4f1]"
                    style={{ height: getMasonryCardHeight(index, 6) }}
                  />
                ))}
              </div>
            ) : publicActivitiesQuery.isError ? (
              <div className="rounded-2xl border border-[#f2c7c2] bg-[#fff8f7] p-8 text-center font-manrope text-sm text-[#b24b4b]">
                Unable to load activities.
              </div>
            ) : realActivities.length ? (
              <div className="columns-1 gap-6 lg:columns-2 xl:columns-3">
                {realActivities.map((activity, index) => (
                  <div key={activity.id} className="mb-6 break-inside-avoid">
                    <RealActivityCard
                      activity={activity}
                      height={getMasonryCardHeight(index, realActivities.length)}
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex min-h-80 flex-col items-center justify-center rounded-2xl border border-dashed border-[#ACCBCB] px-6 text-center">
                <p className="font-nunito text-xl font-semibold text-[#263238]">
                  No activities found.
                </p>
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="mt-3 font-manrope text-sm font-semibold text-[#2F7D7E] underline"
                >
                  Clear search and filters
                </button>
              </div>
            )
          ) : activeType === 'Therapy Toys' ? (
            publicToysQuery.isLoading ? (
              <div className="columns-1 gap-6 lg:columns-2 xl:columns-3">
                {Array.from({ length: 6 }, (_, index) => (
                  <div
                    key={index}
                    className="mb-6 break-inside-avoid animate-pulse rounded-2xl bg-[#edf4f1]"
                    style={{ height: getMasonryCardHeight(index, 6) }}
                  />
                ))}
              </div>
            ) : publicToysQuery.isError ? (
              <div className="rounded-2xl border border-[#f2c7c2] bg-[#fff8f7] p-8 text-center font-manrope text-sm text-[#b24b4b]">
                Unable to load therapy toys.
              </div>
            ) : realToys.length ? (
              <div className="columns-1 gap-6 lg:columns-2 xl:columns-3">
                {realToys.map((toy, index) => (
                  <div key={toy.id} className="mb-6 break-inside-avoid">
                    <RealTherapyToyCard
                      toy={toy}
                      height={getMasonryCardHeight(index, realToys.length)}
                      saved={isAuthenticated && savedToyIds.has(toy.id)}
                      onSave={() => handleToggleToySave(toy.id)}
                      onOpen={() => setSelectedToy(mapTherapyToyToModal(toy))}
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex min-h-80 flex-col items-center justify-center rounded-2xl border border-dashed border-[#ACCBCB] px-6 text-center">
                <p className="font-nunito text-xl font-semibold text-[#263238]">
                  No therapy toys found.
                </p>
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="mt-3 font-manrope text-sm font-semibold text-[#2F7D7E] underline"
                >
                  Clear search and filters
                </button>
              </div>
            )
          ) : activeType === 'Parent Resources' ? (
            publicParentResourcesQuery.isLoading ? (
              <div className="columns-1 gap-6 lg:columns-2 xl:columns-3">
                {Array.from({ length: 6 }, (_, index) => (
                  <div
                    key={index}
                    className="mb-6 break-inside-avoid animate-pulse rounded-2xl bg-[#edf4f1]"
                    style={{ height: getMasonryCardHeight(index, 6) }}
                  />
                ))}
              </div>
            ) : publicParentResourcesQuery.isError ? (
              <div className="rounded-2xl border border-[#f2c7c2] bg-[#fff8f7] p-8 text-center font-manrope text-sm text-[#b24b4b]">
                Unable to load parent resources.
              </div>
            ) : realParentResources.length ? (
              <div className="columns-1 gap-6 lg:columns-2 xl:columns-3">
                {realParentResources.map((resource, index) => (
                  <div key={resource.id} className="mb-6 break-inside-avoid">
                    <RealParentResourceCard
                      resource={resource}
                      height={getMasonryCardHeight(index, realParentResources.length)}
                      saved={isAuthenticated && savedParentResourceIds.has(resource.id)}
                      onSave={() => handleToggleParentResourceSave(resource.id)}
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex min-h-80 flex-col items-center justify-center rounded-2xl border border-dashed border-[#ACCBCB] px-6 text-center">
                <p className="font-nunito text-xl font-semibold text-[#263238]">
                  No parent resources found.
                </p>
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="mt-3 font-manrope text-sm font-semibold text-[#2F7D7E] underline"
                >
                  Clear search and filters
                </button>
              </div>
            )
          ) : results.length ? (
            <div className="columns-1 gap-6 lg:columns-2 xl:columns-3">
              {results.map((item, index) => (
                <div key={item.id} className="mb-6 break-inside-avoid">
                  <ResourceCard
                    item={item}
                    height={getMasonryCardHeight(index, results.length)}
                    saved={isAuthenticated && savedResourceIds.includes(item.id)}
                    onSave={() => handleSaveResource(item.id)}
                    onOpenToy={(item) =>
                      setSelectedToy({
                        id: item.id,
                        name: item.title,
                        imageUrl: item.image,
                        minAgeMonths: 12,
                        maxAgeMonths: 36,
                        developmentAreas: [item.skill],
                        badge: item.featured ? 'OT Favorite' : undefined,
                        price: null,
                        description:
                          'A therapist-selected therapy toy recommendation to support playful developmental practice at home.',
                        affiliateLink: null,
                      })
                    }
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="flex min-h-80 flex-col items-center justify-center rounded-2xl border border-dashed border-[#ACCBCB] px-6 text-center">
              <p className="font-nunito text-xl font-semibold text-[#263238]">
                No matching resources yet.
              </p>
              <button
                type="button"
                onClick={handleClearAll}
                className="mt-3 font-manrope text-sm font-semibold text-[#2F7D7E] underline"
              >
                Clear search and filters
              </button>
            </div>
          )}
        </div>
      </div>
      <TherapyToyModal
        toy={selectedToy}
        saved={Boolean(selectedToy && isAuthenticated && savedToyIds.has(selectedToy.id))}
        saving={
          toggleToyFavoriteMutation.isPending &&
          toggleToyFavoriteMutation.variables === selectedToy?.id
        }
        canSave={isAuthenticated}
        onLoginRequired={handleRequireLogin}
        onSavedChange={() => {
          if (!selectedToy) return;
          handleToggleToySave(selectedToy.id);
        }}
        onClose={(open) => !open && setSelectedToy(null)}
      />
    </section>
  );
}

export default ExploreCatalog;
