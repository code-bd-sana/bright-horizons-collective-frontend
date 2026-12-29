'use client';

import {
  ArrowUpDown,
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronDown,
  Clock3,
  Compass,
  Filter,
  FolderOpen,
  Paperclip,
  RefreshCw,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';

import {
  UniversalCard,
  UniversalCardArtwork,
  UniversalCardBadge,
  UniversalCardBody,
  UniversalCardMedia,
  UniversalCardOverlay,
  UniversalCardSaveButton,
} from '@/components/dashboard/explore/universal-card';
import { figmaExploreUiAssets } from '@/features/explore/data/figma-explore-assets';
import {
  BACKEND_TO_UI_RESOURCE_TYPE,
  mapParentResourceToExploreItem,
  PARENT_RESOURCE_CATEGORIES,
  useMyParentResourceLibrary,
  useParentResourceFavorites,
  useToggleParentResourceFavorite,
  type ParentResource,
  type ParentResourcePurchaseRecord,
} from '@/features/parent-resources';
import { useSession } from '@/services/api/auth/auth.queries';

type OwnershipFilter = 'all' | 'free' | 'paid';
type SortOrder = 'new-to-old' | 'old-to-new';

function isFreeClaimEntry(entry: ParentResourcePurchaseRecord): boolean {
  if (entry.claimType === 'FREE_CLAIM') return true;
  if (entry.claimType === 'PAID_PURCHASE') return false;
  return Boolean(entry.resource.isFree || entry.amountPaid === 0);
}

function CategoryFilterDropdown({
  categories,
  selectedCategory,
  isOpen,
  onOpenChange,
  onSelect,
}: {
  categories: string[];
  selectedCategory: string;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (category: string) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (!ref.current?.contains(event.target as Node)) onOpenChange(false);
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

  return (
    <div ref={ref} className={`relative ${isOpen ? 'z-40' : 'z-10'}`}>
      <button
        type="button"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        onClick={() => onOpenChange(!isOpen)}
        className={`flex h-10 items-center gap-2 rounded-xl border px-3.5 font-manrope text-xs font-medium transition-colors sm:text-sm ${
          isOpen || selectedCategory !== 'all'
            ? 'border-[#2F7D7E] bg-[#EDF6F2] text-[#174A4D]'
            : 'border-[#E7ECEB] bg-[#F8FAF9] text-[#515B60] hover:border-[#ACCBCB]'
        }`}
      >
        <FolderOpen className="size-4 shrink-0 text-[#2F7D7E]" />
        <span className="max-w-44 truncate">
          {selectedCategory === 'all' ? 'All Categories' : selectedCategory}
        </span>
        <ChevronDown
          className={`size-4 shrink-0 text-[#2F7D7E] transition-transform ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {isOpen && (
        <div
          role="listbox"
          aria-label="Filter by category"
          className="absolute left-0 top-[calc(100%+8px)] z-50 w-68 rounded-2xl border border-[#E8EBE8] bg-white p-2 shadow-[0_12px_28px_rgba(38,50,56,0.14)] sm:right-0 sm:left-auto"
        >
          <button
            type="button"
            role="option"
            aria-selected={selectedCategory === 'all'}
            onClick={() => {
              onSelect('all');
              onOpenChange(false);
            }}
            className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left font-nunito text-sm transition-colors ${
              selectedCategory === 'all'
                ? 'bg-[#EDF6F2] font-semibold text-[#174A4D]'
                : 'text-[#263238] hover:bg-[#F4F8F6]'
            }`}
          >
            <span>All Categories</span>
            {selectedCategory === 'all' && <Check className="size-4 text-[#2F7D7E]" />}
          </button>

          <div className="my-1 h-px bg-[#E8EBE8]" />

          <div className="max-h-64 overflow-y-auto">
            {categories.map((category) => {
              const selected = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => {
                    onSelect(category);
                    onOpenChange(false);
                  }}
                  className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left font-nunito text-sm transition-colors ${
                    selected
                      ? 'bg-[#EDF6F2] font-semibold text-[#174A4D]'
                      : 'text-[#263238] hover:bg-[#F4F8F6]'
                  }`}
                >
                  <span className="truncate">{category}</span>
                  {selected && <Check className="size-4 shrink-0 text-[#2F7D7E]" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function SortFilterDropdown({
  value,
  isOpen,
  onOpenChange,
  onChange,
}: {
  value: SortOrder;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onChange: (next: SortOrder) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (!ref.current?.contains(event.target as Node)) onOpenChange(false);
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

  const options: Array<{ value: SortOrder; label: string; sublabel: string }> = [
    { value: 'new-to-old', label: 'New to Old', sublabel: 'Recently added first' },
    { value: 'old-to-new', label: 'Old to New', sublabel: 'Earliest added first' },
  ];

  return (
    <div ref={ref} className={`relative ${isOpen ? 'z-40' : 'z-10'}`}>
      <button
        type="button"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        onClick={() => onOpenChange(!isOpen)}
        className={`flex h-10 items-center gap-2 rounded-xl border px-3.5 font-manrope text-xs font-medium transition-colors sm:text-sm ${
          isOpen
            ? 'border-[#2F7D7E] bg-[#EDF6F2] text-[#174A4D]'
            : 'border-[#E7ECEB] bg-[#F8FAF9] text-[#515B60] hover:border-[#ACCBCB]'
        }`}
      >
        <ArrowUpDown className="size-4 shrink-0 text-[#2F7D7E]" />
        <span>{value === 'new-to-old' ? 'New to Old' : 'Old to New'}</span>
        <ChevronDown
          className={`size-4 shrink-0 text-[#2F7D7E] transition-transform ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {isOpen && (
        <div
          role="listbox"
          aria-label="Sort resources"
          className="absolute right-0 top-[calc(100%+8px)] z-50 w-56 rounded-2xl border border-[#E8EBE8] bg-white p-2 shadow-[0_12px_28px_rgba(38,50,56,0.14)]"
        >
          {options.map((opt) => {
            const selected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => {
                  onChange(opt.value);
                  onOpenChange(false);
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left font-nunito text-sm transition-colors ${
                  selected ? 'bg-[#EDF6F2] text-[#174A4D]' : 'text-[#263238] hover:bg-[#F4F8F6]'
                }`}
              >
                <div>
                  <p className={selected ? 'font-semibold' : 'font-medium'}>{opt.label}</p>
                  <p className="font-manrope text-[11px] text-[#7D8488]">{opt.sublabel}</p>
                </div>
                {selected && <Check className="size-4 shrink-0 text-[#2F7D7E]" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function getResourceAgeRange(resource: ParentResource): string {
  const extended = resource as ParentResource & {
    ageRange?: string | null;
    minAgeMonths?: number | null;
    maxAgeMonths?: number | null;
  };
  if (extended.ageRange?.trim()) return extended.ageRange.trim();
  if (typeof extended.minAgeMonths === 'number' || typeof extended.maxAgeMonths === 'number') {
    const min = extended.minAgeMonths ?? 0;
    const max = extended.maxAgeMonths ?? 96;
    if (max <= 24) return `${min}–${max} mo`;
    const minYr = Math.floor(min / 12);
    const maxYr = Math.ceil(max / 12);
    return minYr === maxYr ? `Age ${minYr}` : `Ages ${minYr}–${maxYr}`;
  }
  const cat = (resource.category || '').toLowerCase();
  if (cat.includes('school')) return 'Ages 3–6';
  if (cat.includes('potty')) return 'Ages 1–5';
  return 'Ages 0–8';
}

function OwnedResourceExploreCard({
  entry,
  saved,
  saving,
  onSavedChange,
}: {
  entry: ParentResourcePurchaseRecord;
  saved: boolean;
  saving: boolean;
  onSavedChange: (resourceId: string, title: string) => void;
}) {
  const { resource } = entry;
  const mapped = mapParentResourceToExploreItem(resource, saved);
  const isFreeClaim = isFreeClaimEntry(entry);
  const pricePaid = Number(entry.amountPaid || resource.price || 0);
  const ownershipBadge = isFreeClaim
    ? 'Free Claimed'
    : pricePaid > 0
      ? `Purchased • $${pricePaid.toFixed(2)}`
      : 'Purchased';
  const typeLabel = BACKEND_TO_UI_RESOURCE_TYPE[resource.resourceType] || resource.resourceType;
  const ageRange = getResourceAgeRange(resource);
  const attachmentsCount = Array.isArray(resource.attachments) ? resource.attachments.length : 0;
  const detailHref = `/dashboard/parent-resources/${resource.id}`;

  return (
    <UniversalCard
      recipe="resource"
      state={saved ? 'saved' : 'default'}
      className="cursor-pointer transition-transform duration-200 hover:-translate-y-0.5"
    >
      <UniversalCardMedia recipe="resource">
        <UniversalCardArtwork
          src={mapped.imageSrc}
          alt={resource.title}
          maskSrc={figmaExploreUiAssets.resource.mask}
          maskPosition="19.221px 68.953px"
          maskSize="255.559px 245.637px"
          frameClassName="left-1/2 top-[-58px] h-[403px] w-[294px] -translate-x-1/2"
          sizes="(min-width: 1536px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          unoptimized={Boolean(
            mapped.imageSrc?.startsWith('http') || mapped.imageSrc?.startsWith('/uploads')
          )}
        />
        <UniversalCardOverlay className="pointer-events-none z-30">
          <UniversalCardBadge>{ownershipBadge}</UniversalCardBadge>
          <UniversalCardSaveButton
            label={resource.title}
            saved={saved}
            disabled={saving}
            onSavedChange={() => onSavedChange(resource.id, resource.title)}
            iconSrc={figmaExploreUiAssets.resource.bookmark}
            savedIconSrc={figmaExploreUiAssets.resource.bookmarkSaved}
            className="pointer-events-auto"
          />
        </UniversalCardOverlay>
      </UniversalCardMedia>

      <UniversalCardBody recipe="resource" className="gap-2">
        <div className="flex w-full items-start justify-between gap-2.5">
          <h3 className="min-w-0 flex-1 truncate font-nunito text-xl font-medium leading-7 text-(--explore-text-primary) max-xl:text-base">
            {resource.title}
          </h3>
          {mapped.readTime && (
            <span className="inline-flex shrink-0 items-center gap-1 font-manrope text-xs leading-7 whitespace-nowrap text-(--explore-text-secondary)">
              <Clock3 className="size-3.5 text-[#2F7D7E]" />
              {mapped.readTime}
            </span>
          )}
        </div>

        <p className="line-clamp-2 font-manrope text-sm leading-5 tracking-[-0.084px] text-(--explore-text-secondary) max-xl:text-xs max-xl:leading-4.5">
          {resource.summary}
        </p>

        <div className="flex max-h-7.5 max-w-full flex-wrap items-center gap-1.5 overflow-hidden pt-0.5">
          <span className="inline-flex h-6.5 items-center rounded-full border border-[#accbcb] bg-white px-2.5 font-nunito text-[11px] font-medium whitespace-nowrap text-(--explore-primary)">
            {ageRange}
          </span>
          <span className="inline-flex h-6.5 items-center rounded-full bg-[#DCEEEE] px-2.5 font-nunito text-[11px] font-medium whitespace-nowrap text-[#174A4D]">
            {typeLabel}
          </span>
          {(resource.categories?.length
            ? resource.categories
            : resource.category
              ? [resource.category]
              : []
          ).map((cat) => (
            <span
              key={cat}
              className="inline-flex h-6.5 max-w-44 items-center truncate rounded-full border border-[#e7eceb] bg-[#f4f8f6] px-2.5 font-nunito text-[11px] font-medium text-[#515b60]"
            >
              {cat}
            </span>
          ))}
          {attachmentsCount > 0 && (
            <span className="inline-flex h-6.5 items-center gap-1 rounded-full bg-[#E3F7EC] px-2.5 font-nunito text-[11px] font-medium whitespace-nowrap text-[#16643B]">
              <Paperclip className="size-3" />
              {attachmentsCount} {attachmentsCount === 1 ? 'file' : 'files'}
            </span>
          )}
        </div>
      </UniversalCardBody>

      <Link
        href={detailHref}
        aria-label={`View ${resource.title}`}
        className="absolute inset-0 z-20 rounded-3xl outline-none focus-visible:ring-2 focus-visible:ring-(--explore-primary) focus-visible:ring-inset"
      />
    </UniversalCard>
  );
}

export function DashboardParentResourcesPage() {
  const { data: session } = useSession();
  const isAuthenticated = Boolean(session?.user);

  const libraryQuery = useMyParentResourceLibrary({ enabled: isAuthenticated });
  const favoritesQuery = useParentResourceFavorites({ enabled: isAuthenticated });
  const toggleFavoriteMutation = useToggleParentResourceFavorite();

  const [savedOverrides, setSavedOverrides] = useState<Record<string, boolean>>({});

  const [searchQuery, setSearchQuery] = useState('');
  const [ownershipFilter, setOwnershipFilter] = useState<OwnershipFilter>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sortOrder, setSortOrder] = useState<SortOrder>('new-to-old');
  const [openDropdown, setOpenDropdown] = useState<'category' | 'sort' | null>(null);

  const savedIds = useMemo(
    () => new Set(favoritesQuery.data?.resourceIds ?? []),
    [favoritesQuery.data?.resourceIds]
  );

  const allEntries = useMemo(() => libraryQuery.data ?? [], [libraryQuery.data]);

  const counts = useMemo(() => {
    let free = 0;
    let paid = 0;
    for (const entry of allEntries) {
      if (isFreeClaimEntry(entry)) free += 1;
      else paid += 1;
    }
    return { total: allEntries.length, free, paid };
  }, [allEntries]);

  const availableCategories = useMemo(() => {
    const set = new Set<string>(PARENT_RESOURCE_CATEGORIES);
    for (const entry of allEntries) {
      const cats = entry.resource.categories?.length
        ? entry.resource.categories
        : entry.resource.category
          ? [entry.resource.category]
          : [];
      for (const cat of cats) {
        if (cat) set.add(cat);
      }
    }
    return Array.from(set);
  }, [allEntries]);

  const filteredEntries = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return [...allEntries]
      .filter((entry) => {
        const res = entry.resource;
        if (ownershipFilter === 'free' && !isFreeClaimEntry(entry)) return false;
        if (ownershipFilter === 'paid' && isFreeClaimEntry(entry)) return false;

        const resCategories = res.categories?.length
          ? res.categories
          : res.category
            ? [res.category]
            : [];

        if (
          selectedCategory !== 'all' &&
          !resCategories.some((cat) => cat.toLowerCase().includes(selectedCategory.toLowerCase()))
        ) {
          return false;
        }

        if (query) {
          const haystack = [res.title, res.summary, ...resCategories, res.resourceType, res.author]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();
          if (!haystack.includes(query)) return false;
        }

        return true;
      })
      .sort((a, b) => {
        const getTime = (item: ParentResourcePurchaseRecord) => {
          const raw = item.createdAt || item.resource.resourceDate || item.resource.createdAt;
          const t = raw ? new Date(raw).getTime() : 0;
          return Number.isNaN(t) ? 0 : t;
        };
        const diff = getTime(a) - getTime(b);
        if (diff !== 0) return sortOrder === 'new-to-old' ? -diff : diff;
        return sortOrder === 'new-to-old' ? b.id.localeCompare(a.id) : a.id.localeCompare(b.id);
      });
  }, [allEntries, ownershipFilter, searchQuery, selectedCategory, sortOrder]);

  const hasActiveFilters = Boolean(
    searchQuery.trim() ||
    ownershipFilter !== 'all' ||
    selectedCategory !== 'all' ||
    sortOrder !== 'new-to-old'
  );

  const handleClearFilters = () => {
    setSearchQuery('');
    setOwnershipFilter('all');
    setSelectedCategory('all');
    setSortOrder('new-to-old');
  };

  const handleToggleFavorite = (resourceId: string, resourceTitle?: string) => {
    const currentlySaved =
      resourceId in savedOverrides ? savedOverrides[resourceId] : savedIds.has(resourceId);
    const nextSaved = !currentlySaved;
    setSavedOverrides((prev) => ({ ...prev, [resourceId]: nextSaved }));

    toggleFavoriteMutation.mutate(resourceId, {
      onSuccess: () => {
        toast.success(
          nextSaved
            ? `Saved${resourceTitle ? ` "${resourceTitle}"` : ''} to favorites`
            : `Removed${resourceTitle ? ` "${resourceTitle}"` : ''} from favorites`
        );
      },
      onError: () => {
        setSavedOverrides((prev) => ({ ...prev, [resourceId]: currentlySaved }));
        toast.error('Failed to update favorite status');
      },
    });
  };

  return (
    <div className="min-w-0 bg-(--explore-background) pb-12 2xl:px-2">
      {/* Top Header with Explore More button */}
      <header className="flex flex-col justify-between gap-4 rounded-3xl border border-[#E8EBE8] bg-white p-5 shadow-[0_2px_12px_rgba(23,74,77,0.04)] sm:flex-row sm:items-center sm:p-6">
        <div className="flex max-w-2xl flex-col gap-1.5">
          <div className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#EDF6F2] px-3 py-1 font-nunito text-xs font-semibold text-[#174A4D]">
            <Sparkles className="size-3.5 text-[#2F7D7E]" />
            <span>My Resource Library</span>
          </div>
          <h1 className="font-nunito text-[26px] font-semibold leading-tight tracking-[-0.16px] text-[#263238] sm:text-[32px]">
            Parent Resources
          </h1>
          <p className="font-manrope text-sm leading-5.5 tracking-[-0.084px] text-[#515B60]">
            View and download all OT-designed guides, checklists, and toolkits you&apos;ve claimed
            for free or purchased.
          </p>
        </div>

        <Link
          href="/parent-resources"
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-[#2F7D7E] px-5 font-nunito text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#174A4D]"
        >
          <Compass className="size-4" />
          <span>Explore More Resources</span>
          <ArrowUpRight className="size-4" />
        </Link>
      </header>

      {/* Filter & Search Toolbar */}
      <section className="relative z-30 mt-6 flex flex-col gap-4 rounded-2xl border border-[#E8EBE8] bg-white p-4 shadow-[0_1px_6px_rgba(23,74,77,0.03)] sm:p-5">
        <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
          {/* Ownership filter pills */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 pr-1 font-manrope text-xs font-semibold text-[#7D8488]">
              <Filter className="size-3.5 text-[#2F7D7E]" />
              Show:
            </span>
            {(
              [
                { value: 'all', label: `All (${counts.total})` },
                { value: 'free', label: `Free Claimed (${counts.free})` },
                { value: 'paid', label: `Purchased (${counts.paid})` },
              ] as const
            ).map((item) => {
              const active = ownershipFilter === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setOwnershipFilter(item.value)}
                  className={`rounded-full border px-3.5 py-1.5 font-nunito text-xs font-semibold transition-colors sm:text-sm ${
                    active
                      ? 'border-[#2F7D7E] bg-[#2F7D7E] text-white'
                      : 'border-[#E8EBE8] bg-[#F8FAF9] text-[#515B60] hover:border-[#ACCBCB] hover:text-[#2F7D7E]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* Search, Category & Sort */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative min-w-0 flex-1 sm:w-64 sm:flex-initial">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#7D8488]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search my resources..."
                aria-label="Search my claimed or purchased parent resources"
                className="h-10 w-full rounded-xl border border-[#E7ECEB] bg-[#F8FAF9] pl-9 pr-8 font-manrope text-sm text-[#263238] outline-none transition-colors placeholder:text-[#7D8488] focus:border-[#2F7D7E] focus:bg-white"
              />
              {searchQuery && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-[#7D8488] hover:text-[#263238]"
                >
                  <X className="size-3.5" />
                </button>
              )}
            </div>

            <CategoryFilterDropdown
              categories={availableCategories}
              selectedCategory={selectedCategory}
              isOpen={openDropdown === 'category'}
              onOpenChange={(open) => setOpenDropdown(open ? 'category' : null)}
              onSelect={setSelectedCategory}
            />

            <SortFilterDropdown
              value={sortOrder}
              isOpen={openDropdown === 'sort'}
              onOpenChange={(open) => setOpenDropdown(open ? 'sort' : null)}
              onChange={setSortOrder}
            />

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="inline-flex h-10 items-center gap-1 rounded-xl border border-[#ACCBCB] bg-white px-3 font-nunito text-xs font-semibold text-[#174A4D] transition-colors hover:bg-[#EDF6F2]"
              >
                <X className="size-3.5" />
                <span>Clear</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="relative z-10 mt-6">
        {libraryQuery.isLoading ? (
          <div
            className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4"
            aria-label="Loading your parent resources"
          >
            {Array.from({ length: 8 }, (_, index) => (
              <div key={index} className="h-107 animate-pulse rounded-3xl bg-[#e9f1ee]" />
            ))}
          </div>
        ) : libraryQuery.isError ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-[#F2C7C2] bg-[#FFF8F7] px-6 py-12 text-center">
            <p className="font-nunito text-lg font-semibold text-[#B24B4B]">
              Unable to load your parent resources right now.
            </p>
            <p className="mt-1 font-manrope text-sm text-[#7D8488]">
              Please try refreshing the list below.
            </p>
            <button
              type="button"
              onClick={() => void libraryQuery.refetch()}
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#2F7D7E] px-5 py-2.5 font-nunito text-sm font-semibold text-white hover:bg-[#174A4D]"
            >
              <RefreshCw className="size-4" />
              <span>Retry</span>
            </button>
          </div>
        ) : allEntries.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#ACCBCB] bg-white px-6 py-16 text-center shadow-[0_2px_12px_rgba(23,74,77,0.03)]">
            <div className="flex size-16 items-center justify-center rounded-2xl bg-[#EDF6F2] text-[#2F7D7E]">
              <BookOpen className="size-8" />
            </div>
            <h2 className="mt-5 font-nunito text-xl font-semibold text-[#263238]">
              No claimed or purchased resources yet
            </h2>
            <p className="mt-2 max-w-md font-manrope text-sm leading-relaxed text-[#607077]">
              Explore our library of therapist-crafted parent guides, checklists, and toolkits. Any
              free resources you claim or paid resources you buy will appear right here.
            </p>
            <Link
              href="/parent-resources"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#2F7D7E] px-6 py-3 font-nunito text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#174A4D]"
            >
              <Compass className="size-4" />
              <span>Explore Parent Resources</span>
              <ArrowUpRight className="size-4" />
            </Link>
          </div>
        ) : filteredEntries.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#ACCBCB] bg-white px-6 py-14 text-center">
            <h2 className="font-nunito text-lg font-semibold text-[#263238]">
              No resources match your current filters
            </h2>
            <p className="mt-1.5 font-manrope text-sm text-[#607077]">
              Try clearing your search or switching filters to view all {counts.total} unlocked
              resources.
            </p>
            <button
              type="button"
              onClick={handleClearFilters}
              className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-[#2F7D7E] px-5 py-2.5 font-nunito text-sm font-semibold text-white transition-colors hover:bg-[#174A4D]"
            >
              <span>Show all unlocked resources</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
            {filteredEntries.map((entry) => {
              const resourceId = entry.resource.id;
              const isSaved =
                resourceId in savedOverrides
                  ? savedOverrides[resourceId]
                  : savedIds.has(resourceId) || Boolean(entry.resource.isFavorited);

              return (
                <OwnedResourceExploreCard
                  key={entry.id}
                  entry={entry}
                  saved={isSaved}
                  saving={
                    toggleFavoriteMutation.isPending &&
                    toggleFavoriteMutation.variables === resourceId
                  }
                  onSavedChange={handleToggleFavorite}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default DashboardParentResourcesPage;
