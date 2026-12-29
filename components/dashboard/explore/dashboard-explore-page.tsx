'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { ArrowUpDown, Check, ChevronDown, Search, SlidersHorizontal, X } from 'lucide-react';
import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';

import { ExploreCard } from '@/components/dashboard/explore/explore-card';
import { TherapyToyModal } from '@/components/explore/therapy-toy-modal';
import type { TherapyToyModalToy } from '@/components/explore/therapy-toy-modal';
import { useExploreCatalog } from '@/features/explore/hooks/use-explore-catalog';
import { figmaExploreUiAssets } from '@/features/explore/data/figma-explore-assets';
import {
  emptyExploreFilters,
  type ActivityExploreItem,
  type ExploreCardItem,
  type ExploreFilterKey,
  type ExploreFilters,
  type ExploreItem,
  type ExploreSortOrder,
  type ExploreTab,
} from '@/features/explore/model/explore-types';
import { useAppStore } from '@/store/use-app-store';
import {
  useChildProfiles,
  useChildCompletedActivities,
} from '@/features/child-profiles/hooks/child-profiles.queries';
import { useToggleActivityComplete } from '@/features/activities/hooks/activities.mutations';
import { cn } from '@/lib/utils';

const tabLabels: Record<ExploreTab, string> = {
  activities: 'Activities',
  'parent-resources': 'Parent Resources',
  'therapy-toys': 'Therapy Toys',
};

const filterLabels: Record<ExploreFilterKey, string> = {
  age: 'Age',
  developmentalSkill: 'Developmental Skill',
  category: 'Category',
  collection: 'Collection',
  difficulty: 'Difficulty',
};

const filterOptions: Record<ExploreFilterKey, string[]> = {
  age: ['0–12 mo', '12–24 mo', '2–3 yr', '3–5 yr', '5–7 yr'],
  developmentalSkill: ['Fine Motor', 'Gross Motor', 'Sensory', 'Coordination', 'Visual-Motor'],
  category: ['Indoor', 'Outdoor', 'Messy Play', 'Quiet Time', 'Parent Education'],
  collection: ['Starter Series', 'Sensory Saturdays', 'OT Picks'],
  difficulty: ['Easy', 'Moderate', 'Advanced'],
};

const tabOrder = Object.keys(tabLabels) as ExploreTab[];
const filterOrder = Object.keys(filterLabels) as ExploreFilterKey[];

function ExploreFilterDropdown({
  filterKey,
  values,
  isOpen,
  onOpenChange,
  onToggle,
}: {
  filterKey: ExploreFilterKey;
  values: string[];
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onToggle: (value: string) => void;
}) {
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (!dropdownRef.current?.contains(event.target as Node)) onOpenChange(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onOpenChange(false);
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onOpenChange]);

  const label = filterLabels[filterKey];

  return (
    <div ref={dropdownRef} className={cn('relative min-w-0', isOpen ? 'z-50' : 'z-10')}>
      <button
        type="button"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        onClick={() => onOpenChange(!isOpen)}
        className={cn(
          'flex h-9.5 w-full items-center justify-between gap-2 rounded-[14px] border px-2 font-manrope text-[13px] leading-5 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[#2f7d7e] focus-visible:ring-offset-2',
          isOpen
            ? 'border-[#d5e5e5] bg-[#d5e5e5] text-[#0f1416]'
            : 'border-[#e7eceb] bg-[#f4f8f6] text-[#607d8b] hover:border-[#accbcb]'
        )}
      >
        <span className="truncate">
          {label}
          {values.length > 0 ? ` (${values.length})` : ''}
        </span>
        <ChevronDown
          aria-hidden="true"
          className={cn('size-4 shrink-0 transition-transform', isOpen && 'rotate-180')}
        />
      </button>

      {isOpen ? (
        <div
          role="listbox"
          aria-label={label}
          aria-multiselectable="true"
          className="absolute left-0 top-[calc(100%+8px)] z-50 w-full min-w-40 rounded-2xl border border-[#e8ebe8] bg-white p-3 shadow-[0_10px_28px_rgba(38,50,56,0.14)]"
        >
          <div className="flex flex-col gap-1">
            {filterOptions[filterKey].map((option) => {
              const selected = values.includes(option);

              return (
                <button
                  key={option}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => onToggle(option)}
                  className={cn(
                    'flex min-h-9 w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left font-manrope text-xs leading-4 text-[#515b60] outline-none transition-colors hover:bg-[#f4f8f6] focus-visible:ring-2 focus-visible:ring-[#2f7d7e]',
                    selected && 'bg-[#e9f1ee] text-[#174a4d]'
                  )}
                >
                  <span
                    className={cn(
                      'grid size-4 shrink-0 place-items-center rounded border',
                      selected ? 'border-[#2f7d7e] bg-[#2f7d7e]' : 'border-[#cbd5d1] bg-white'
                    )}
                  >
                    {selected ? <Check aria-hidden="true" className="size-3 text-white" /> : null}
                  </span>
                  <span>{option}</span>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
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
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (!dropdownRef.current?.contains(event.target as Node)) onOpenChange(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onOpenChange(false);
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onOpenChange]);

  const sortOptions: { label: string; sublabel: string; value: ExploreSortOrder }[] = [
    { label: 'New to Old', sublabel: 'Newest first', value: 'new-to-old' },
    { label: 'Old to New', sublabel: 'Oldest first', value: 'old-to-new' },
  ];

  return (
    <div ref={dropdownRef} className={cn('relative min-w-0', isOpen ? 'z-50' : 'z-10')}>
      <button
        type="button"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        onClick={() => onOpenChange(!isOpen)}
        className={cn(
          'flex h-9.5 w-full items-center justify-between gap-2 rounded-[14px] border px-2.5 font-manrope text-[13px] leading-5 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[#2f7d7e] focus-visible:ring-offset-2',
          isOpen || value === 'old-to-new'
            ? 'border-[#accbcb] bg-[#e9f1ee] text-[#174a4d] font-medium'
            : 'border-[#e7eceb] bg-[#f4f8f6] text-[#607d8b] hover:border-[#accbcb]'
        )}
      >
        <span className="flex items-center gap-1.5 truncate">
          <ArrowUpDown aria-hidden="true" className="size-3.5 shrink-0 opacity-70" />
          <span>Sort: {value === 'old-to-new' ? 'Old to New' : 'New to Old'}</span>
        </span>
        <ChevronDown
          aria-hidden="true"
          className={cn('size-4 shrink-0 transition-transform', isOpen && 'rotate-180')}
        />
      </button>

      {isOpen ? (
        <div
          role="listbox"
          aria-label="Sort by time"
          className="absolute right-0 sm:left-0 top-[calc(100%+8px)] z-50 w-full min-w-48 rounded-2xl border border-[#e8ebe8] bg-white p-3 shadow-[0_10px_28px_rgba(38,50,56,0.14)]"
        >
          <div className="mb-2 px-1 font-manrope text-[11px] font-semibold uppercase tracking-wider text-[#7d8488]">
            Sort by Time
          </div>
          <div className="flex flex-col gap-1">
            {sortOptions.map((option) => {
              const selected = value === option.value;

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
                  className={cn(
                    'flex min-h-9 w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left font-manrope text-xs leading-4 text-[#515b60] outline-none transition-colors hover:bg-[#f4f8f6] focus-visible:ring-2 focus-visible:ring-[#2f7d7e]',
                    selected && 'bg-[#e9f1ee] text-[#174a4d] font-medium'
                  )}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        'grid size-4 shrink-0 place-items-center rounded border',
                        selected ? 'border-[#2f7d7e] bg-[#2f7d7e]' : 'border-[#cbd5d1] bg-white'
                      )}
                    >
                      {selected ? <Check aria-hidden="true" className="size-3 text-white" /> : null}
                    </span>
                    <span>{option.label}</span>
                  </div>
                  <span className="text-[11px] text-[#7d8488]">{option.sublabel}</span>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function ExploreFiltersBar({
  filters,
  onToggle,
  sortOrder,
  onSortChange,
  onClearAll,
  hasActiveFilters,
}: {
  filters: ExploreFilters;
  onToggle: (key: ExploreFilterKey, value: string) => void;
  sortOrder: ExploreSortOrder;
  onSortChange: (order: ExploreSortOrder) => void;
  onClearAll: () => void;
  hasActiveFilters: boolean;
}) {
  const [openDropdown, setOpenDropdown] = useState<ExploreFilterKey | 'sort' | null>(null);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const activeFilterEntries = useMemo(
    () => filterOrder.flatMap((key) => filters[key].map((value) => ({ key, value }))),
    [filters]
  );

  return (
    <section
      aria-label="Explore filters and sorting"
      className={cn(
        'relative rounded-2xl border border-[#e7eceb] bg-white p-3.5 shadow-[0_4px_6px_rgba(0,0,0,0.04)] transition-all sm:p-4',
        openDropdown || mobileFiltersOpen ? 'z-50' : 'z-20'
      )}
    >
      {/* Mobile & sm compact toolbar */}
      <div className="flex flex-col gap-2.5 md:hidden">
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            aria-expanded={mobileFiltersOpen}
            onClick={() => setMobileFiltersOpen((prev) => !prev)}
            className={cn(
              'flex h-9.5 w-full items-center justify-between gap-2 rounded-[14px] border px-2.5 font-manrope text-[13px] leading-5 outline-none transition-colors',
              mobileFiltersOpen || activeFilterEntries.length > 0
                ? 'border-[#accbcb] bg-[#e9f1ee] font-medium text-[#174a4d]'
                : 'border-[#e7eceb] bg-[#f4f8f6] text-[#607d8b]'
            )}
          >
            <span className="flex items-center gap-1.5 truncate">
              <SlidersHorizontal aria-hidden="true" className="size-3.5 shrink-0 text-[#2f7d7e]" />
              <span>Filters</span>
              {activeFilterEntries.length > 0 && (
                <span className="inline-flex size-4.5 items-center justify-center rounded-full bg-[#2f7d7e] font-nunito text-[10px] font-bold text-white">
                  {activeFilterEntries.length}
                </span>
              )}
            </span>
            <ChevronDown
              aria-hidden="true"
              className={cn(
                'size-4 shrink-0 transition-transform',
                mobileFiltersOpen && 'rotate-180'
              )}
            />
          </button>

          <ExploreSortDropdown
            value={sortOrder}
            isOpen={openDropdown === 'sort'}
            onOpenChange={(open) => setOpenDropdown(open ? 'sort' : null)}
            onChange={onSortChange}
          />
        </div>

        {!mobileFiltersOpen && activeFilterEntries.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
            {activeFilterEntries.map(({ key, value }) => (
              <button
                key={`${key}-${value}`}
                type="button"
                onClick={() => onToggle(key, value)}
                className="inline-flex items-center gap-1 rounded-full border border-[#accbcb] bg-[#edf6f2] px-2.5 py-0.5 font-nunito text-xs font-medium text-[#174a4d]"
              >
                <span>{value}</span>
                <X className="size-3" />
              </button>
            ))}
            {hasActiveFilters && (
              <button
                type="button"
                onClick={onClearAll}
                className="ml-auto font-nunito text-xs font-semibold text-[#2f7d7e] underline"
              >
                Clear all
              </button>
            )}
          </div>
        )}

        {mobileFiltersOpen && (
          <div className="mt-1 border-t border-[#f1f4f2] pt-3">
            <div className="flex flex-col gap-3.5">
              {filterOrder.map((key) => (
                <div key={key} className="border-b border-[#f1f4f2] pb-3 last:border-b-0 last:pb-0">
                  <p className="font-nunito text-xs font-semibold text-[#263238]">
                    {filterLabels[key]}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {filterOptions[key].map((option) => {
                      const selected = filters[key].includes(option);
                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() => onToggle(key, option)}
                          className={cn(
                            'inline-flex items-center gap-1 rounded-full border px-2.5 py-1 font-nunito text-xs font-medium transition-colors',
                            selected
                              ? 'border-[#2f7d7e] bg-[#2f7d7e] text-white'
                              : 'border-[#e7eceb] bg-[#f4f8f6] text-[#515b60] hover:border-[#accbcb]'
                          )}
                        >
                          {selected && <Check className="size-3" strokeWidth={2.5} />}
                          <span>{option}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-[#f1f4f2] pt-3">
              <button
                type="button"
                onClick={() => {
                  onClearAll();
                  setMobileFiltersOpen(false);
                }}
                className="font-nunito text-xs font-semibold text-[#607077] hover:text-[#263238]"
              >
                Reset filters
              </button>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="rounded-full bg-[#2f7d7e] px-4 py-1.5 font-nunito text-xs font-semibold text-white"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Desktop & tablet filter dropdown grid */}
      <div className="hidden md:grid md:grid-cols-3 md:gap-3 2xl:grid-cols-6">
        {filterOrder.map((key) => (
          <ExploreFilterDropdown
            key={key}
            filterKey={key}
            values={filters[key]}
            isOpen={openDropdown === key}
            onOpenChange={(open) => setOpenDropdown(open ? key : null)}
            onToggle={(value) => onToggle(key, value)}
          />
        ))}
        <ExploreSortDropdown
          value={sortOrder}
          isOpen={openDropdown === 'sort'}
          onOpenChange={(open) => setOpenDropdown(open ? 'sort' : null)}
          onChange={onSortChange}
        />
      </div>
    </section>
  );
}

function CardsGrid({
  items,
  columns = 4,
  savingItemId,
  completingItemId,
  childName,
  onSavedChange,
  onToggleComplete,
  onOpenTherapyToy,
}: {
  items: ExploreItem[];
  columns?: 3 | 4;
  savingItemId: string | null;
  completingItemId?: string | null;
  childName?: string;
  onSavedChange: (item: ExploreCardItem, saved: boolean) => void;
  onToggleComplete?: (item: ActivityExploreItem) => void;
  onOpenTherapyToy?: (
    item: import('@/features/explore/model/explore-types').TherapyToyExploreItem
  ) => void;
}) {
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#d8dfdf] bg-white px-6 py-16 text-center">
        <p className="font-nunito text-lg font-semibold text-[#263238]">No items found</p>
        <p className="mt-1 max-w-md font-manrope text-sm text-[#65758a]">
          No items match your current filter criteria. Try adjusting or clearing your filters.
        </p>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3',
        columns === 4 ? '2xl:grid-cols-4' : '2xl:grid-cols-3'
      )}
    >
      {items.map((item) => (
        <ExploreCard
          key={item.id}
          item={item}
          height={item.kind === 'therapy-toy' ? 540 : undefined}
          saving={savingItemId === item.id}
          completing={completingItemId === item.id}
          childName={childName}
          onSavedChange={onSavedChange}
          onToggleComplete={onToggleComplete}
          onOpenTherapyToy={onOpenTherapyToy}
        />
      ))}
    </div>
  );
}

function SavedPanel({
  title,
  items,
  columns,
  className,
  savingItemId,
  completingItemId,
  childName,
  onSavedChange,
  onToggleComplete,
  onOpenTherapyToy,
}: {
  title: string;
  items: ExploreItem[];
  columns: 3 | 4;
  className?: string;
  savingItemId: string | null;
  completingItemId?: string | null;
  childName?: string;
  onSavedChange: (item: ExploreCardItem, saved: boolean) => void;
  onToggleComplete?: (item: ActivityExploreItem) => void;
  onOpenTherapyToy?: (
    item: import('@/features/explore/model/explore-types').TherapyToyExploreItem
  ) => void;
}) {
  return (
    <section
      className={cn(
        'rounded-2xl border border-[#e8ebe8] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.05)] sm:p-6 2xl:p-8',
        className
      )}
    >
      <h2 className="mb-6 font-nunito text-xl font-medium leading-7 text-[#263238] sm:text-2xl sm:leading-8">
        {title}
      </h2>
      {items.length > 0 ? (
        <CardsGrid
          items={items}
          columns={columns}
          savingItemId={savingItemId}
          completingItemId={completingItemId}
          childName={childName}
          onSavedChange={onSavedChange}
          onToggleComplete={onToggleComplete}
          onOpenTherapyToy={onOpenTherapyToy}
        />
      ) : (
        <p className="font-manrope text-sm leading-6 text-[#7d8488]">
          Your saved items will appear here.
        </p>
      )}
    </section>
  );
}

function NewsletterPanel() {
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubscribed(true);
  };

  return (
    <section className="relative mx-auto mt-16 flex min-h-80 w-full max-w-304.75 items-center justify-center overflow-hidden rounded-2xl border border-[#d5e5e5] p-5 sm:min-h-96 sm:p-6 2xl:mt-24 2xl:min-h-102.25 2xl:p-8">
      <Image src={figmaExploreUiAssets.newsletter.glow} alt="" fill className="object-cover" />
      <Image
        src={figmaExploreUiAssets.newsletter.top}
        alt=""
        width={358}
        height={344}
        className="absolute left-1/2 -top-44 w-72 -translate-x-1/2 sm:-top-42 sm:w-89.5"
      />
      <Image
        src={figmaExploreUiAssets.newsletter.right}
        alt=""
        width={237}
        height={227}
        className="absolute -right-6 -bottom-9.5 max-sm:hidden"
      />
      <Image
        src={figmaExploreUiAssets.newsletter.left}
        alt=""
        width={358}
        height={344}
        className="absolute -bottom-28 -left-20 max-sm:hidden"
      />
      <div className="relative z-10 flex w-full max-w-110.5 flex-col items-center gap-3 text-center">
        <h2 className="font-nunito text-[28px] font-medium leading-9 tracking-[-0.16px] text-[#2f7d7e] sm:text-[32px] sm:leading-10">
          Get Weekly Learning Updates
        </h2>
        <p className="font-manrope text-sm leading-5.5 tracking-[-0.084px] text-[#7d8488]">
          Join 5,000+ parents receiving research-backed tips and new resource alerts tailored to
          their child&apos;s development.
        </p>
        <form
          onSubmit={handleSubmit}
          className="mt-1 flex w-full max-w-96 flex-col items-stretch gap-2 sm:flex-row"
        >
          <input
            type="email"
            required
            aria-label="Email address"
            placeholder="Enter your email address"
            className="min-h-11 min-w-0 flex-1 rounded-full border border-[#e2e8f0] bg-white px-3 py-2.5 font-manrope text-xs leading-4.5 text-[#263238] outline-none placeholder:text-[#64748b] focus:border-[#2f7d7e]"
          />
          <button
            type="submit"
            className="min-h-11 min-w-20 rounded-full bg-[#f2b59f] px-4 py-2 font-nunito text-sm font-medium leading-5 tracking-[-0.084px] text-white outline-none focus-visible:ring-2 focus-visible:ring-[#2f7d7e] focus-visible:ring-offset-2"
          >
            {subscribed ? 'Subscribed' : 'Subscribe'}
          </button>
        </form>
      </div>
    </section>
  );
}

const DESKTOP_TOY_HEIGHT = 540;
const DESKTOP_SECOND_TOY_HEIGHT = 460;

function TherapyToyColumns({
  items,
  savingItemId,
  onSavedChange,
  onOpenTherapyToy,
}: {
  items: ExploreItem[];
  savingItemId: string | null;
  onSavedChange: (item: ExploreCardItem, saved: boolean) => void;
  onOpenTherapyToy: (
    item: import('@/features/explore/model/explore-types').TherapyToyExploreItem
  ) => void;
}) {
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#d8dfdf] bg-white px-6 py-16 text-center">
        <p className="font-nunito text-lg font-semibold text-[#263238]">No items found</p>
        <p className="mt-1 max-w-md font-manrope text-sm text-[#65758a]">
          No items match your current filter criteria. Try adjusting or clearing your filters.
        </p>
      </div>
    );
  }

  const columns: Array<Array<{ item: ExploreItem; index: number }>> = [[], [], []];
  items.forEach((item, index) => {
    columns[index % 3].push({ item, index });
  });

  return (
    <>
      <div className="hidden xl:grid xl:grid-cols-3 xl:items-start xl:gap-6">
        {columns.map((columnItems, colIndex) => (
          <div key={colIndex} className="flex flex-col gap-6">
            {columnItems.map(({ item, index }) => (
              <ExploreCard
                key={item.id}
                item={item}
                height={index === 1 ? DESKTOP_SECOND_TOY_HEIGHT : DESKTOP_TOY_HEIGHT}
                saving={savingItemId === item.id}
                onSavedChange={onSavedChange}
                onOpenTherapyToy={onOpenTherapyToy}
              />
            ))}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:hidden">
        {items.map((item) => (
          <ExploreCard
            key={item.id}
            item={item}
            height={440}
            saving={savingItemId === item.id}
            onSavedChange={onSavedChange}
            onOpenTherapyToy={onOpenTherapyToy}
          />
        ))}
      </div>
    </>
  );
}

export function DashboardExplorePage({ initialTab }: { initialTab: ExploreTab }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const [selectedToy, setSelectedToy] = useState<TherapyToyModalToy | null>(null);
  const [searchQuery, setSearchQuery] = useState(() => searchParams?.get('search') ?? '');
  const [filters, setFilters] = useState<ExploreFilters>(() => {
    const getParamValues = (name: string): string[] => {
      const val = searchParams?.get(name);
      return val ? val.split(',').filter(Boolean) : [];
    };
    return {
      age: getParamValues('age'),
      developmentalSkill: getParamValues('skill'),
      category: getParamValues('category'),
      collection: getParamValues('collection'),
      difficulty: getParamValues('difficulty'),
    };
  });
  const [sortOrder, setSortOrder] = useState<ExploreSortOrder>(() => {
    const sort = searchParams?.get('sort');
    return sort === 'old-to-new' || sort === 'oldest' ? 'old-to-new' : 'new-to-old';
  });
  const { data, isLoading, setSaved, savingItemId } = useExploreCatalog(
    initialTab,
    filters,
    sortOrder,
    searchQuery
  );

  const { selectedChildId } = useAppStore();
  const { data: children = [] } = useChildProfiles();
  const activeChild = useMemo(() => {
    return children.find((c) => c.id === selectedChildId) || children[0] || null;
  }, [children, selectedChildId]);

  const { data: completedData } = useChildCompletedActivities(activeChild?.id);
  const completedActivityIds = useMemo(
    () => new Set(completedData?.completedActivityIds ?? []),
    [completedData]
  );

  const toggleCompleteMutation = useToggleActivityComplete();

  const handleToggleComplete = (item: ActivityExploreItem) => {
    if (!activeChild) {
      toast.error('Please select a child profile first.');
      return;
    }

    const willComplete = !completedActivityIds.has(item.id);
    toggleCompleteMutation.mutate(
      { id: item.id, childId: activeChild.id },
      {
        onSuccess: () => {
          toast.success(
            willComplete
              ? `Marked "${item.title}" as completed for ${activeChild.name}`
              : `Marked "${item.title}" as incomplete for ${activeChild.name}`
          );
        },
        onError: () => {
          toast.error('Failed to update completion status');
        },
      }
    );
  };

  const enrichedItems = useMemo(() => {
    if (!data?.items) return [];
    if (initialTab !== 'activities') return data.items;
    return data.items.map((item) => {
      if (item.kind === 'activity') {
        return {
          ...item,
          isCompleted: completedActivityIds.has(item.id),
        };
      }
      return item;
    });
  }, [data, initialTab, completedActivityIds]);

  const enrichedSavedItems = useMemo(() => {
    if (!data?.savedItems) return [];
    if (initialTab !== 'activities') return data.savedItems;
    return data.savedItems.map((item) => {
      if (item.kind === 'activity') {
        return {
          ...item,
          isCompleted: completedActivityIds.has(item.id),
        };
      }
      return item;
    });
  }, [data, initialTab, completedActivityIds]);

  const completingItemId =
    typeof toggleCompleteMutation.variables === 'object'
      ? toggleCompleteMutation.variables?.id
      : typeof toggleCompleteMutation.variables === 'string'
        ? toggleCompleteMutation.variables
        : null;

  const handleFilterToggle = (key: ExploreFilterKey, value: string) => {
    setFilters((current) => {
      const updatedValues = current[key].includes(value)
        ? current[key].filter((option) => option !== value)
        : [...current[key], value];
      const next = {
        ...current,
        [key]: updatedValues,
      };

      const params = new URLSearchParams(searchParams?.toString() ?? '');
      const paramKey = key === 'developmentalSkill' ? 'skill' : key;
      if (updatedValues.length > 0) {
        params.set(paramKey, updatedValues.join(','));
      } else {
        params.delete(paramKey);
      }
      if (sortOrder === 'old-to-new') {
        params.set('sort', sortOrder);
      } else {
        params.delete('sort');
      }
      params.set('tab', initialTab);
      router.replace(`${pathname}?${params.toString()}`, { scroll: false });

      return next;
    });
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    const params = new URLSearchParams(searchParams?.toString() ?? '');
    if (value.trim()) {
      params.set('search', value);
    } else {
      params.delete('search');
    }
    params.set('tab', initialTab);
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const handleClearAll = () => {
    setSearchQuery('');
    setFilters(emptyExploreFilters);
    setSortOrder('new-to-old');
    router.replace(`${pathname}?tab=${initialTab}`, { scroll: false });
  };

  const hasActiveFilters = Boolean(
    searchQuery.trim() ||
    sortOrder !== 'new-to-old' ||
    Object.values(filters).some((vals) => vals.length > 0)
  );

  const handleSortChange = (newOrder: ExploreSortOrder) => {
    setSortOrder(newOrder);
    const params = new URLSearchParams(searchParams?.toString() ?? '');
    if (newOrder === 'old-to-new') {
      params.set('sort', newOrder);
    } else {
      params.delete('sort');
    }
    params.set('tab', initialTab);
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const handleSavedChange = (item: ExploreCardItem, saved: boolean) => {
    setSaved(
      { itemId: item.id, saved },
      {
        onSuccess: () => {
          toast.success(
            saved ? `Saved "${item.title}" to favorites` : `Removed "${item.title}" from favorites`
          );
        },
        onError: () => {
          toast.error('Failed to update favorite status');
        },
      }
    );
  };

  const handleOpenTherapyToy = (
    item: import('@/features/explore/model/explore-types').TherapyToyExploreItem
  ) => {
    const ageMatch = item.age.match(/(\d+)/g)?.map(Number) ?? [0, 36];
    setSelectedToy({
      id: item.id,
      name: item.title,
      imageUrl: item.imageSrc,
      minAgeMonths: ageMatch[0] ?? 0,
      maxAgeMonths: ageMatch[1] ?? 2160,
      developmentAreas: item.skills,
      badge: item.badge,
      price: item.price ?? null,
      description:
        item.description ??
        'A therapist-selected therapy toy recommendation to support playful developmental practice at home.',
      affiliateLink: item.affiliateLink ?? null,
      showAffiliateDisclosure: item.showAffiliateDisclosure,
      relatedActivitiesIds: item.relatedActivitiesIds,
      relatedResourcesIds: item.relatedResourcesIds,
      galleryImages: item.galleryImages,
    });
  };

  const title =
    initialTab === 'therapy-toys' ? 'Explore Therapy Toys' : 'Little moments. Meaningful play.';
  const description =
    initialTab === 'therapy-toys'
      ? 'Therapist-selected therapy toy recommendations to support purposeful developmental play at home.'
      : 'Free therapist-designed activities to support your child’s development through play.';

  return (
    <div className="min-w-0 bg-(--explore-background) pb-12 2xl:px-2">
      <header className="relative overflow-hidden rounded-3xl bg-[#dff1fd] px-5 py-6 text-[#263238] sm:px-7 sm:py-7">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="flex max-w-2xl flex-col gap-1.5">
            <h1 className="font-nunito text-[26px] font-semibold leading-tight tracking-[-0.16px] text-[#263238] sm:text-[32px]">
              {title}
            </h1>
            <p className="font-manrope text-sm leading-5.5 tracking-[-0.084px] text-[#515b60]">
              {description}
            </p>
          </div>

          <form
            onSubmit={(event) => event.preventDefault()}
            className="flex w-full items-center gap-2 rounded-full border border-[#CBE4F6] bg-white p-1.5 pl-4 shadow-[0_4px_16px_rgba(23,74,77,0.06)] focus-within:border-[#2F7D7E] lg:max-w-md"
          >
            <Search aria-hidden="true" className="size-4.5 shrink-0 text-[#7D8488]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(event) => handleSearchChange(event.target.value)}
              placeholder={
                initialTab === 'therapy-toys'
                  ? 'Search toys by skill or age...'
                  : 'Search free activities, materials, skills...'
              }
              aria-label="Search explore library"
              className="min-w-0 flex-1 bg-transparent py-1.5 font-nunito text-sm text-[#263238] outline-none placeholder:text-[#7D8488]"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => handleSearchChange('')}
                className="flex size-7 shrink-0 items-center justify-center rounded-full text-[#7D8488] transition-colors hover:bg-[#F4F8F6] hover:text-[#263238]"
              >
                <X className="size-3.5" />
              </button>
            )}
          </form>
        </div>
      </header>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 sm:mt-8">
        <nav
          aria-label="Explore categories"
          className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto"
        >
          {tabOrder
            .filter((tab) => tab !== 'parent-resources')
            .map((tab) => {
              const active = tab === initialTab;
              const href =
                sortOrder === 'old-to-new'
                  ? `/dashboard/explore?tab=${tab}&sort=old-to-new`
                  : `/dashboard/explore?tab=${tab}`;
              return (
                <Link
                  key={tab}
                  href={href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'flex min-h-11 items-center justify-center rounded-full px-3 text-center font-nunito text-xs font-medium leading-4 tracking-[-0.084px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[#2f7d7e] focus-visible:ring-offset-2 sm:px-5 sm:text-sm sm:leading-5',
                    active
                      ? 'bg-[#2f7d7e] text-white'
                      : 'bg-[#EFEFEF]/80 text-[#64748b] hover:bg-[#e9f1ee]'
                  )}
                >
                  {tabLabels[tab]}
                </Link>
              );
            })}
        </nav>

        <div className="flex items-center gap-3">
          {!isLoading && data && (
            <span className="font-manrope text-xs text-[#607077] sm:text-sm">
              Showing {data.items.length}{' '}
              {initialTab === 'therapy-toys'
                ? data.items.length === 1
                  ? 'therapy toy'
                  : 'therapy toys'
                : data.items.length === 1
                  ? 'free activity'
                  : 'free activities'}
            </span>
          )}
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleClearAll}
              className="hidden md:inline-flex h-10 items-center rounded-full border border-[#accbcb] bg-white px-4 font-nunito text-xs font-semibold text-[#174a4d] transition-colors hover:bg-[#edf6f2]"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      <div className="relative z-30 mt-5 sm:mt-6">
        <ExploreFiltersBar
          filters={filters}
          onToggle={handleFilterToggle}
          sortOrder={sortOrder}
          onSortChange={handleSortChange}
          onClearAll={handleClearAll}
          hasActiveFilters={hasActiveFilters}
        />
      </div>

      <div className="relative z-10 mt-8 sm:mt-10">
        {isLoading || !data ? (
          initialTab === 'therapy-toys' ? (
            <div aria-label="Loading therapy toys">
              <div className="hidden xl:grid xl:grid-cols-3 xl:items-start xl:gap-6">
                {[0, 1, 2].map((col) => (
                  <div key={col} className="flex flex-col gap-6">
                    {[0, 1].map((row) => {
                      const idx = row * 3 + col;
                      return (
                        <div
                          key={idx}
                          className="animate-pulse rounded-2xl bg-[#edf4f1]"
                          style={{
                            height: idx === 1 ? DESKTOP_SECOND_TOY_HEIGHT : DESKTOP_TOY_HEIGHT,
                          }}
                        />
                      );
                    })}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:hidden">
                {Array.from({ length: 6 }, (_, index) => (
                  <div key={index} className="h-110 animate-pulse rounded-2xl bg-[#edf4f1]" />
                ))}
              </div>
            </div>
          ) : (
            <div
              className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4"
              aria-label="Loading explore items"
            >
              {Array.from({ length: 8 }, (_, index) => (
                <div key={index} className="h-108.5 animate-pulse rounded-3xl bg-[#e9f1ee]" />
              ))}
            </div>
          )
        ) : initialTab === 'therapy-toys' ? (
          <TherapyToyColumns
            items={data.items}
            savingItemId={savingItemId}
            onSavedChange={handleSavedChange}
            onOpenTherapyToy={handleOpenTherapyToy}
          />
        ) : (
          <CardsGrid
            items={enrichedItems}
            savingItemId={savingItemId}
            completingItemId={completingItemId}
            childName={activeChild?.name}
            onSavedChange={handleSavedChange}
            onToggleComplete={initialTab === 'activities' ? handleToggleComplete : undefined}
          />
        )}
      </div>

      {data && initialTab === 'activities' ? (
        <SavedPanel
          title="Saved Activities"
          items={enrichedSavedItems}
          columns={4}
          className="mt-12 sm:mt-20"
          savingItemId={savingItemId}
          completingItemId={completingItemId}
          childName={activeChild?.name}
          onSavedChange={handleSavedChange}
          onToggleComplete={handleToggleComplete}
        />
      ) : null}

      {data && initialTab === 'parent-resources' ? (
        <>
          {data.printableItems.length > 0 ? (
            <section className="mt-12 rounded-2xl border border-[#e8ebe8] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.05)] sm:mt-14 sm:p-6 2xl:p-8">
              <h2 className="mb-6 font-nunito text-xl font-medium leading-7 text-[#263238] sm:text-2xl sm:leading-8">
                Printable Resources
              </h2>
              <div className="grid grid-cols-1 gap-8 2xl:grid-cols-2">
                {data.printableItems.map((item) => (
                  <ExploreCard
                    key={item.id}
                    item={item}
                    saving={savingItemId === item.id}
                    onSavedChange={handleSavedChange}
                  />
                ))}
              </div>
            </section>
          ) : null}
          <SavedPanel
            title="Saved Resources"
            items={data.savedItems}
            columns={3}
            className="mt-12 sm:mt-14"
            savingItemId={savingItemId}
            onSavedChange={handleSavedChange}
          />
          <NewsletterPanel />
        </>
      ) : null}

      {data && initialTab === 'therapy-toys' ? (
        <SavedPanel
          title="Saved Therapy Toys"
          items={data.savedItems}
          columns={3}
          className="mt-12 sm:mt-16 2xl:mt-24"
          savingItemId={savingItemId}
          onSavedChange={handleSavedChange}
          onOpenTherapyToy={handleOpenTherapyToy}
        />
      ) : null}

      <TherapyToyModal
        toy={selectedToy}
        saved={
          selectedToy ? Boolean(data?.savedItems.some((item) => item.id === selectedToy.id)) : false
        }
        saving={selectedToy?.id === savingItemId}
        canSave
        onSavedChange={(saved) => {
          if (selectedToy) setSaved({ itemId: selectedToy.id, saved });
        }}
        onClose={(open) => !open && setSelectedToy(null)}
      />
    </div>
  );
}
