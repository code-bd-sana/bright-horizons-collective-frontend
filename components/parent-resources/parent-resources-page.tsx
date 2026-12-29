'use client';

import {
  ArrowRight,
  ArrowUpDown,
  Bookmark,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock3,
  FileText,
  Filter,
  LayoutGrid,
  Moon,
  Search,
  ShoppingCart,
  Utensils,
  X,
  type LucideIcon,
} from 'lucide-react';
import Image from 'next/image';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import {
  BACKEND_TO_UI_RESOURCE_TYPE,
  PARENT_RESOURCE_CATEGORY_DETAILS,
  parentResourceKeys,
  toggleParentResourceFavorite,
  useMyParentResourcePurchases,
  useParentResourceFavorites,
  useParentResources,
  type ParentResource,
  type ParentResourceCategory,
  type UiResourceType,
} from '@/features/parent-resources';
import type { ExploreSortOrder } from '@/features/explore/model/explore-types';
import { useCartStore, useHasMounted } from '@/features/cart/store/use-cart-store';
import { useSession } from '@/services/api/auth/auth.queries';

type AccessFilter = 'all' | 'free' | 'paid';
type ReadTimeFilter = 'all' | 'quick' | 'medium' | 'deep';

const RESOURCE_FORMAT_OPTIONS: UiResourceType[] = [
  'Article',
  'Worksheet',
  'Checklist',
  'Printable',
  'Guide',
  'Toolkit',
  'Bundle',
];

const READ_TIME_OPTIONS: Array<{ value: ReadTimeFilter; label: string }> = [
  { value: 'all', label: 'Any length' },
  { value: 'quick', label: 'Quick Read (≤ 5 min)' },
  { value: 'medium', label: 'Standard (6–15 min)' },
  { value: 'deep', label: 'Deep Dive (15+ min)' },
];

type CategoryCardTheme = {
  cardBg: string;
  cardBorder: string;
  iconBg: string;
  svgSrc?: string;
  LucideIcon?: LucideIcon;
  iconColor?: string;
};

const CATEGORY_CARD_THEMES: Record<ParentResourceCategory, CategoryCardTheme> = {
  'Big Emotions & Emotional Regulation': {
    cardBg: 'bg-[#FFF2EC]',
    cardBorder: 'border-[#FAD9CA]',
    iconBg: 'bg-white',
    svgSrc: '/About/figma-about-739-34022-icon5.svg',
  },
  'Sensory Processing': {
    cardBg: 'bg-[#FFF9E3]',
    cardBorder: 'border-[#F3E2AC]',
    iconBg: 'bg-white',
    svgSrc: '/About/figma-about-739-34022-icon3.svg',
  },
  'Picky Eating & Mealtime': {
    cardBg: 'bg-[#EEF8EC]',
    cardBorder: 'border-[#CBE6C5]',
    iconBg: 'bg-white',
    LucideIcon: Utensils,
    iconColor: 'text-[#2E7D32]',
  },
  'Sleep & Daily Routines': {
    cardBg: 'bg-[#EDF5FF]',
    cardBorder: 'border-[#C9DFFA]',
    iconBg: 'bg-white',
    LucideIcon: Moon,
    iconColor: 'text-[#2B6CB0]',
  },
  'Developmental Milestones': {
    cardBg: 'bg-[#FFF0DF]',
    cardBorder: 'border-[#F6D3AE]',
    iconBg: 'bg-white',
    svgSrc: '/About/figma-about-739-34022-icon4.svg',
  },
  'Potty Training & Self-Care': {
    cardBg: 'bg-[#F4EEFC]',
    cardBorder: 'border-[#DECFF5]',
    iconBg: 'bg-white',
    LucideIcon: CheckCircle2,
    iconColor: 'text-[#6B46C1]',
  },
  'School Readiness': {
    cardBg: 'bg-[#EBF7F6]',
    cardBorder: 'border-[#C2E2DF]',
    iconBg: 'bg-white',
    svgSrc: '/About/figma-about-739-34022-icon2.svg',
  },
  'Independent & Purposeful Play': {
    cardBg: 'bg-[#FBFBE6]',
    cardBorder: 'border-[#EAE6AD]',
    iconBg: 'bg-white',
    svgSrc: '/About/figma-about-739-34022-icon1.svg',
  },
};

function parseMinutes(readTime?: string | null): number | null {
  if (!readTime) return null;
  const match = readTime.match(/\d+/);
  return match ? Number(match[0]) : null;
}

function getFallbackCoverImage(resource: ParentResource): string {
  const cat = (resource.category || '').toLowerCase();
  if (resource.resourceType === 'PRINTABLE' || resource.resourceType === 'PDF') {
    return '/Home/figma-home-1183-11479-img-image126.png';
  }
  if (resource.resourceType === 'GUIDE') {
    return '/Home/figma-home-1183-11479-img-image127.png';
  }
  if (cat.includes('milestone')) {
    return '/Home/figma-home-1183-11479-img-image125.png';
  }
  return '/Home/figma-home-1183-11479-img-image124.png';
}

function SortDropdown({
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

  const options = [
    { label: 'New to Old', sublabel: 'Newest first', value: 'new-to-old' as const },
    { label: 'Old to New', sublabel: 'Oldest first', value: 'old-to-new' as const },
  ];

  return (
    <div ref={ref} className={`relative shrink-0 ${isOpen ? 'z-50' : 'z-20'}`}>
      <button
        type="button"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        onClick={() => onOpenChange(!isOpen)}
        className={`flex h-11 items-center gap-2 rounded-2xl border px-3.5 font-nunito text-sm font-medium transition-colors ${
          isOpen || value === 'old-to-new'
            ? 'border-[#2F7D7E] bg-[#EDF6F2] text-[#174A4D]'
            : 'border-[#E8EBE8] bg-white text-[#263238] hover:border-[#ACCBCB]'
        }`}
      >
        <ArrowUpDown aria-hidden="true" className="size-4 text-[#2F7D7E]" strokeWidth={1.8} />
        <span className="whitespace-nowrap">
          {value === 'old-to-new' ? 'Old to New' : 'New to Old'}
        </span>
        <ChevronDown
          aria-hidden="true"
          className={`size-4 text-[#2F7D7E] transition-transform ${isOpen ? 'rotate-180' : ''}`}
          strokeWidth={1.8}
        />
      </button>

      {isOpen && (
        <div
          role="listbox"
          aria-label="Sort resources by date"
          className="absolute right-0 top-[calc(100%+8px)] z-50 w-56 rounded-2xl border border-[#E8EBE8] bg-white p-2.5 shadow-[0_12px_28px_rgba(38,50,56,0.14)]"
        >
          <p className="px-2 pb-1.5 font-manrope text-[11px] font-semibold uppercase tracking-wider text-[#7D8488]">
            Sort by Date
          </p>
          <div className="flex flex-col gap-1">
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
                  className={`flex items-center justify-between rounded-xl px-2.5 py-2 text-left font-nunito text-sm font-medium transition-colors ${
                    selected ? 'bg-[#EDF6F2] text-[#174A4D]' : 'text-[#263238] hover:bg-[#F4F8F6]'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span
                      className={`grid size-4 place-items-center rounded border ${
                        selected ? 'border-[#2F7D7E] bg-[#2F7D7E]' : 'border-[#CBD5D1] bg-white'
                      }`}
                    >
                      {selected && <Check aria-hidden="true" className="size-3 text-white" />}
                    </span>
                    {opt.label}
                  </span>
                  <span className="font-manrope text-xs text-[#7D8488]">{opt.sublabel}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function FormatDropdown({
  selectedFormats,
  isOpen,
  onOpenChange,
  onToggleFormat,
}: {
  selectedFormats: UiResourceType[];
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onToggleFormat: (format: UiResourceType) => void;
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
    <div ref={ref} className={`relative shrink-0 ${isOpen ? 'z-50' : 'z-20'}`}>
      <button
        type="button"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        onClick={() => onOpenChange(!isOpen)}
        className={`flex h-11 items-center gap-2 rounded-2xl border px-3.5 font-nunito text-sm font-medium transition-colors ${
          isOpen || selectedFormats.length > 0
            ? 'border-[#2F7D7E] bg-[#EDF6F2] text-[#174A4D]'
            : 'border-[#E8EBE8] bg-white text-[#263238] hover:border-[#ACCBCB]'
        }`}
      >
        <FileText aria-hidden="true" className="size-4 text-[#2F7D7E]" strokeWidth={1.8} />
        <span className="whitespace-nowrap">
          {selectedFormats.length > 0 ? `Format (${selectedFormats.length})` : 'Resource Format'}
        </span>
        <ChevronDown
          aria-hidden="true"
          className={`size-4 text-[#2F7D7E] transition-transform ${isOpen ? 'rotate-180' : ''}`}
          strokeWidth={1.8}
        />
      </button>

      {isOpen && (
        <div
          role="listbox"
          aria-label="Filter by resource format"
          className="absolute left-0 top-[calc(100%+8px)] z-50 w-56 rounded-2xl border border-[#E8EBE8] bg-white p-2.5 shadow-[0_12px_28px_rgba(38,50,56,0.14)] sm:right-0 sm:left-auto"
        >
          <p className="px-2 pb-1.5 font-manrope text-[11px] font-semibold uppercase tracking-wider text-[#7D8488]">
            Format
          </p>
          <div className="flex flex-col gap-1">
            {RESOURCE_FORMAT_OPTIONS.map((format) => {
              const checked = selectedFormats.includes(format);
              return (
                <button
                  key={format}
                  type="button"
                  role="option"
                  aria-selected={checked}
                  onClick={() => onToggleFormat(format)}
                  className={`flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-left font-nunito text-sm font-medium transition-colors ${
                    checked ? 'bg-[#EDF6F2] text-[#174A4D]' : 'text-[#263238] hover:bg-[#F4F8F6]'
                  }`}
                >
                  <span
                    className={`grid size-4 shrink-0 place-items-center rounded border ${
                      checked ? 'border-[#2F7D7E] bg-[#2F7D7E]' : 'border-[#CBD5D1] bg-white'
                    }`}
                  >
                    {checked && <Check aria-hidden="true" className="size-3 text-white" />}
                  </span>
                  <span>{format}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function ReadTimeDropdown({
  value,
  isOpen,
  onOpenChange,
  onChange,
}: {
  value: ReadTimeFilter;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onChange: (next: ReadTimeFilter) => void;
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

  const activeLabel = READ_TIME_OPTIONS.find((opt) => opt.value === value)?.label ?? 'Any length';

  return (
    <div ref={ref} className={`relative shrink-0 ${isOpen ? 'z-50' : 'z-20'}`}>
      <button
        type="button"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        onClick={() => onOpenChange(!isOpen)}
        className={`flex h-11 items-center gap-2 rounded-2xl border px-3.5 font-nunito text-sm font-medium transition-colors ${
          isOpen || value !== 'all'
            ? 'border-[#2F7D7E] bg-[#EDF6F2] text-[#174A4D]'
            : 'border-[#E8EBE8] bg-white text-[#263238] hover:border-[#ACCBCB]'
        }`}
      >
        <Clock3 aria-hidden="true" className="size-4 text-[#2F7D7E]" strokeWidth={1.8} />
        <span className="whitespace-nowrap">{value === 'all' ? 'Read Time' : activeLabel}</span>
        <ChevronDown
          aria-hidden="true"
          className={`size-4 text-[#2F7D7E] transition-transform ${isOpen ? 'rotate-180' : ''}`}
          strokeWidth={1.8}
        />
      </button>

      {isOpen && (
        <div
          role="listbox"
          aria-label="Filter by reading time"
          className="absolute left-0 top-[calc(100%+8px)] z-50 w-56 rounded-2xl border border-[#E8EBE8] bg-white p-2.5 shadow-[0_12px_28px_rgba(38,50,56,0.14)] sm:right-0 sm:left-auto"
        >
          <p className="px-2 pb-1.5 font-manrope text-[11px] font-semibold uppercase tracking-wider text-[#7D8488]">
            Estimated Time
          </p>
          <div className="flex flex-col gap-1">
            {READ_TIME_OPTIONS.map((opt) => {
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
                  className={`flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-left font-nunito text-sm font-medium transition-colors ${
                    selected ? 'bg-[#EDF6F2] text-[#174A4D]' : 'text-[#263238] hover:bg-[#F4F8F6]'
                  }`}
                >
                  <span
                    className={`grid size-4 shrink-0 place-items-center rounded border ${
                      selected ? 'border-[#2F7D7E] bg-[#2F7D7E]' : 'border-[#CBD5D1] bg-white'
                    }`}
                  >
                    {selected && <Check aria-hidden="true" className="size-3 text-white" />}
                  </span>
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function getMasonryCardHeight(index: number, total: number): number {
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

function CategoryDropdown({
  selectedCategories,
  isOpen,
  onOpenChange,
  onToggleCategory,
  onClearCategories,
}: {
  selectedCategories: string[];
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onToggleCategory: (category: string) => void;
  onClearCategories: () => void;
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

  const isAllSelected = selectedCategories.length === 0;
  const triggerLabel = isAllSelected
    ? 'All Categories'
    : selectedCategories.length === 1
      ? selectedCategories[0]
      : `Categories (${selectedCategories.length})`;

  return (
    <div ref={ref} className={`relative shrink-0 ${isOpen ? 'z-50' : 'z-20'}`}>
      <button
        type="button"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        onClick={() => onOpenChange(!isOpen)}
        className={`flex h-11 items-center gap-2 rounded-2xl border px-3.5 font-nunito text-sm font-medium transition-colors ${
          isOpen || !isAllSelected
            ? 'border-[#2F7D7E] bg-[#EDF6F2] text-[#174A4D]'
            : 'border-[#E8EBE8] bg-white text-[#263238] hover:border-[#ACCBCB]'
        }`}
      >
        <LayoutGrid aria-hidden="true" className="size-4 text-[#2F7D7E]" strokeWidth={1.8} />
        <span className="max-w-44 truncate">{triggerLabel}</span>
        <ChevronDown
          aria-hidden="true"
          className={`size-4 shrink-0 text-[#2F7D7E] transition-transform ${isOpen ? 'rotate-180' : ''}`}
          strokeWidth={1.8}
        />
      </button>

      {isOpen && (
        <div
          role="listbox"
          aria-multiselectable="true"
          aria-label="Filter by categories"
          className="absolute left-0 top-[calc(100%+8px)] z-50 w-76 rounded-2xl border border-[#E8EBE8] bg-white p-2.5 shadow-[0_12px_28px_rgba(38,50,56,0.14)]"
        >
          <p className="px-2 pb-1.5 font-manrope text-[11px] font-semibold uppercase tracking-wider text-[#7D8488]">
            Categories
          </p>
          <div className="flex flex-col gap-1">
            <button
              type="button"
              role="option"
              aria-selected={isAllSelected}
              onClick={onClearCategories}
              className={`flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-left font-nunito text-sm font-semibold transition-colors ${
                isAllSelected ? 'bg-[#EDF6F2] text-[#174A4D]' : 'text-[#263238] hover:bg-[#F4F8F6]'
              }`}
            >
              <span
                className={`grid size-4 shrink-0 place-items-center rounded border ${
                  isAllSelected ? 'border-[#2F7D7E] bg-[#2F7D7E]' : 'border-[#CBD5D1] bg-white'
                }`}
              >
                {isAllSelected && <Check aria-hidden="true" className="size-3 text-white" />}
              </span>
              <span>All Categories</span>
            </button>

            <div className="my-1 h-px bg-[#E8EBE8]" />

            {PARENT_RESOURCE_CATEGORY_DETAILS.map((category) => {
              const checked = selectedCategories.some(
                (selected) => selected.toLowerCase() === category.name.toLowerCase()
              );
              return (
                <button
                  key={category.name}
                  type="button"
                  role="option"
                  aria-selected={checked}
                  onClick={() => onToggleCategory(category.name)}
                  className={`flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-left font-nunito text-sm font-medium transition-colors ${
                    checked ? 'bg-[#EDF6F2] text-[#174A4D]' : 'text-[#263238] hover:bg-[#F4F8F6]'
                  }`}
                >
                  <span
                    className={`grid size-4 shrink-0 place-items-center rounded border ${
                      checked ? 'border-[#2F7D7E] bg-[#2F7D7E]' : 'border-[#CBD5D1] bg-white'
                    }`}
                  >
                    {checked && <Check aria-hidden="true" className="size-3 text-white" />}
                  </span>
                  <span className="leading-snug">{category.name}</span>
                </button>
              );
            })}
          </div>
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

function ResourceCatalogCard({
  resource,
  height,
  saved,
  isOwned,
  isAuthenticated,
  onSave,
}: {
  resource: ParentResource;
  height: number;
  saved: boolean;
  isOwned: boolean;
  isAuthenticated: boolean;
  onSave: () => void;
}) {
  const router = useRouter();
  const mounted = useHasMounted();
  const addItem = useCartStore((state) => state.addItem);
  const removeItem = useCartStore((state) => state.removeItem);
  const cartItems = useCartStore((state) => state.items);
  const isInCart = mounted && cartItems.some((item) => item.id === resource.id);

  const imageSrc = resource.coverImageUrl || getFallbackCoverImage(resource);
  const typeLabel = BACKEND_TO_UI_RESOURCE_TYPE[resource.resourceType] || resource.resourceType;
  const ageRange = getResourceAgeRange(resource);
  const numericPrice = resource.price;
  const hasNumericPrice = !resource.isFree && typeof numericPrice === 'number' && numericPrice > 0;
  const isFree = resource.isFree || numericPrice === 0;
  const priceText = isFree ? 'Free' : hasNumericPrice ? `$${numericPrice.toFixed(2)}` : 'Paid';
  const detailHref = `/parent-resources/${resource.id}`;

  const handleOpenResource = (event?: React.MouseEvent) => {
    event?.stopPropagation();
    if (!isAuthenticated) {
      toast.info('Please log in first to view resource details.');
      router.push(`/login?redirect=${encodeURIComponent(detailHref)}`);
      return;
    }
    router.push(detailHref);
  };

  const handleCartClick = (event: React.MouseEvent) => {
    event.stopPropagation();
    if (isInCart) {
      removeItem(resource.id);
      toast.info(`Removed “${resource.title}” from cart.`);
      return;
    }
    addItem({
      id: resource.id,
      title: resource.title,
      price: hasNumericPrice ? numericPrice : 0,
      category: resource.category,
      resourceType: typeLabel,
      imageUrl: imageSrc,
      href: detailHref,
    });
    toast.success(`Added “${resource.title}” to cart.`, {
      action: {
        label: 'View Cart',
        onClick: () => router.push('/cart'),
      },
    });
  };

  return (
    <article
      onClick={() => handleOpenResource()}
      className="relative cursor-pointer overflow-hidden rounded-2xl border border-[#EDEEF0] bg-white p-4 text-white shadow-[0px_2px_16px_rgba(198,202,209,0.22)] transition-transform hover:-translate-y-0.5"
      style={{ height: height || 540 }}
    >
      <Image
        src={imageSrc}
        alt={resource.title}
        fill
        sizes="(min-width: 1280px) 28vw, (min-width: 768px) 46vw, 94vw"
        className="object-cover"
        unoptimized={Boolean(imageSrc.startsWith('http') || imageSrc.startsWith('/uploads'))}
      />
      <div className="absolute inset-x-0 bottom-0 h-[58%] bg-linear-to-t from-[#242424]/90 via-[#242424]/50 to-transparent" />

      <div className="relative flex h-full flex-col justify-between">
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center rounded-full border-2 border-white px-4 py-1.5 font-nunito text-base font-extrabold leading-tight shadow-md ${
                isFree ? 'bg-[#E3F7EC] text-[#16643B]' : 'bg-[#FCE9E3] text-[#614840]'
              }`}
            >
              {priceText}
            </span>
            {isOwned && !isFree && (
              <span className="inline-flex items-center gap-1 rounded-full border border-white bg-[#2F7D7E] px-2.5 py-1 font-nunito text-xs font-bold text-white shadow-md">
                <Check className="size-3" strokeWidth={2.5} />
                Purchased
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {!isFree && !isOwned && (
              <button
                type="button"
                aria-label={
                  isInCart ? `Remove ${resource.title} from cart` : `Add ${resource.title} to cart`
                }
                title={isInCart ? 'In cart (click to remove)' : 'Add to cart'}
                onClick={handleCartClick}
                className={`flex size-9 items-center justify-center rounded-full shadow-md transition-colors ${
                  isInCart
                    ? 'bg-[#2F7D7E] text-white hover:bg-[#174A4D]'
                    : 'bg-white/95 text-[#263238] hover:bg-white hover:text-[#2F7D7E]'
                }`}
              >
                {isInCart ? (
                  <Check className="size-4.5" strokeWidth={2.2} />
                ) : (
                  <ShoppingCart className="size-4.5" strokeWidth={1.9} />
                )}
              </button>
            )}

            <button
              type="button"
              aria-label={saved ? `Remove ${resource.title} from saved` : `Save ${resource.title}`}
              title={saved ? 'Remove from favorites' : 'Save to favorites'}
              onClick={(event) => {
                event.stopPropagation();
                onSave();
              }}
              className="flex size-9 items-center justify-center rounded-full bg-white/95 text-[#607077] shadow-md transition-colors hover:bg-white hover:text-[#2F7D7E]"
            >
              <Bookmark className={saved ? 'size-4.5 fill-[#2F7D7E] text-[#2F7D7E]' : 'size-4.5'} />
            </button>
          </div>
        </div>

        <div className="flex flex-col items-start gap-4">
          <div>
            <h3 className="font-nunito text-xl font-medium leading-7 line-clamp-2">
              {resource.title}
            </h3>
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <span className="rounded-full bg-[#DCEEEE] px-2.5 py-0.5 font-nunito text-xs leading-4 text-[#174A4D]">
                {ageRange}
              </span>
              <span className="rounded-full bg-[#DCEEEE] px-2.5 py-0.5 font-nunito text-xs leading-4 text-[#174A4D]">
                {typeLabel}
              </span>
              {(resource.categories?.length
                ? resource.categories
                : resource.category
                  ? [resource.category]
                  : []
              )
                .slice(0, 2)
                .map((cat) => (
                  <span
                    key={cat}
                    className="rounded-full bg-white/90 px-2.5 py-0.5 font-nunito text-xs leading-4 text-[#263238]"
                  >
                    {cat}
                  </span>
                ))}
              {resource.estimatedReadTime && (
                <span className="flex items-center gap-1 px-1 font-nunito text-xs leading-4 text-white">
                  <Clock3 className="size-3" />
                  {resource.estimatedReadTime}
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={handleOpenResource}
            className="flex items-center gap-1 px-2.5 py-2 font-manrope text-base font-semibold leading-6.75 tracking-[-0.24px] text-[#F2B59F] transition-colors hover:text-[#f7cbba]"
          >
            View Resource
            <ArrowRight className="size-5" />
          </button>
        </div>
      </div>
    </article>
  );
}

export function ParentResourcesPage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const { data: session } = useSession();
  const isAuthenticated = Boolean(session?.user);

  const browseSectionRef = useRef<HTMLElement>(null);

  const [searchQuery, setSearchQuery] = useState(() => searchParams?.get('search') ?? '');
  const categoryParam = searchParams?.get('category') ?? '';
  const selectedCategories = categoryParam
    ? categoryParam
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean)
    : [];
  const [accessFilter, setAccessFilter] = useState<AccessFilter>(() => {
    const param = searchParams?.get('access')?.toLowerCase();
    return param === 'free' || param === 'paid' ? param : 'all';
  });
  const [selectedFormats, setSelectedFormats] = useState<UiResourceType[]>([]);
  const [readTimeFilter, setReadTimeFilter] = useState<ReadTimeFilter>('all');
  const [savedOnly, setSavedOnly] = useState(false);
  const [sortOrder, setSortOrder] = useState<ExploreSortOrder>(() => {
    const sort = searchParams?.get('sort');
    return sort === 'old-to-new' || sort === 'oldest' ? 'old-to-new' : 'new-to-old';
  });

  const [openDropdown, setOpenDropdown] = useState<
    'category' | 'format' | 'readTime' | 'sort' | null
  >(null);
  const [savedOverrides, setSavedOverrides] = useState<Record<string, boolean>>({});

  const updateUrlParam = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams?.toString() ?? '');
    if (value && value.trim()) {
      params.set(key, value.trim());
    } else {
      params.delete(key);
    }
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const scrollToBrowse = () => {
    browseSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSelectCategory = (categoryName: string, shouldScroll = false) => {
    const exists = selectedCategories.some(
      (item) => item.toLowerCase() === categoryName.toLowerCase()
    );
    const nextCategories = exists
      ? selectedCategories.filter((item) => item.toLowerCase() !== categoryName.toLowerCase())
      : [...selectedCategories, categoryName];
    updateUrlParam('category', nextCategories.length > 0 ? nextCategories.join(',') : null);
    if (shouldScroll) {
      scrollToBrowse();
    }
  };

  const handleClearCategories = () => {
    updateUrlParam('category', null);
  };

  const handleHeroSearchSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    updateUrlParam('search', searchQuery);
    scrollToBrowse();
  };

  const handleClearAll = () => {
    setSearchQuery('');
    setAccessFilter('all');
    setSelectedFormats([]);
    setReadTimeFilter('all');
    setSavedOnly(false);
    setSortOrder('new-to-old');
    router.replace(pathname, { scroll: false });
  };

  const toggleFormat = (format: UiResourceType) => {
    setSelectedFormats((prev) =>
      prev.includes(format) ? prev.filter((item) => item !== format) : [...prev, format]
    );
  };

  const resourcesQuery = useParentResources({
    status: 'PUBLISHED',
    limit: 100,
  });

  const favoritesQuery = useParentResourceFavorites({
    enabled: isAuthenticated,
  });

  const purchasesQuery = useMyParentResourcePurchases({
    enabled: isAuthenticated,
  });

  const ownedResourceIds = new Set(isAuthenticated ? (purchasesQuery.data ?? []) : []);

  const savedResourceIds = useMemo(() => {
    if (!isAuthenticated) return new Set<string>();
    const baseIds = favoritesQuery.data?.resourceIds ?? [];
    const ids = new Set(baseIds.filter((id) => savedOverrides[id] !== false));
    for (const [id, saved] of Object.entries(savedOverrides)) {
      if (saved) ids.add(id);
      else ids.delete(id);
    }
    return ids;
  }, [favoritesQuery.data, isAuthenticated, savedOverrides]);

  const toggleFavoriteMutation = useMutation({
    mutationFn: toggleParentResourceFavorite,
    onMutate: async (resourceId: string) => {
      const willBeSaved = !savedResourceIds.has(resourceId);
      setSavedOverrides((prev) => ({ ...prev, [resourceId]: willBeSaved }));
      return { resourceId, previousSaved: !willBeSaved };
    },
    onSuccess: (result) => {
      toast.success(
        result.status === 'favorited' ? 'Added to favorites.' : 'Removed from favorites.'
      );
    },
    onError: (_error, resourceId, context) => {
      if (context) {
        setSavedOverrides((prev) => ({ ...prev, [resourceId]: context.previousSaved }));
      }
      toast.error('Failed to update favorite. Please try again.');
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: [...parentResourceKeys.all, 'favorites'] });
    },
  });

  const handleToggleSave = (resourceId: string) => {
    if (!isAuthenticated) {
      toast.info('Please log in to save favorites.');
      router.push('/login');
      return;
    }
    toggleFavoriteMutation.mutate(resourceId);
  };

  const publishedResources = ((resourcesQuery.data?.data ?? []) as ParentResource[]).filter(
    (item) => item.status === 'PUBLISHED'
  );

  const normalizedSearch = searchQuery.trim().toLowerCase();
  const filteredResources = publishedResources
    .filter((resource) => {
      const resourceCategories = resource.categories?.length
        ? resource.categories
        : resource.category
          ? [resource.category]
          : [];

      const matchesSearch =
        !normalizedSearch ||
        [
          resource.title,
          resource.summary,
          ...resourceCategories,
          resource.resourceType,
          resource.author,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
          .includes(normalizedSearch);

      const matchesCategory =
        selectedCategories.length === 0 ||
        selectedCategories.some((cat) =>
          resourceCategories.some((rc) => rc.toLowerCase().includes(cat.toLowerCase()))
        );

      const isFree = resource.isFree;
      const matchesAccess =
        accessFilter === 'all' ||
        (accessFilter === 'free' && isFree) ||
        (accessFilter === 'paid' && !isFree);

      const uiType = BACKEND_TO_UI_RESOURCE_TYPE[resource.resourceType];
      const matchesFormat =
        selectedFormats.length === 0 || (uiType && selectedFormats.includes(uiType));

      const mins = parseMinutes(resource.estimatedReadTime);
      const matchesReadTime =
        readTimeFilter === 'all' ||
        (readTimeFilter === 'quick' && mins !== null && mins <= 5) ||
        (readTimeFilter === 'medium' && mins !== null && mins > 5 && mins <= 15) ||
        (readTimeFilter === 'deep' && mins !== null && mins > 15);

      const matchesSaved = !savedOnly || savedResourceIds.has(resource.id);

      return (
        matchesSearch &&
        matchesCategory &&
        matchesAccess &&
        matchesFormat &&
        matchesReadTime &&
        matchesSaved
      );
    })
    .sort((a, b) => {
      const getTime = (item: ParentResource) => {
        const raw = item.resourceDate || item.createdAt;
        if (!raw) return 0;
        const t = new Date(raw).getTime();
        return Number.isNaN(t) ? 0 : t;
      };
      const timeA = getTime(a);
      const timeB = getTime(b);
      if (timeA !== timeB) {
        return sortOrder === 'new-to-old' ? timeB - timeA : timeA - timeB;
      }
      return sortOrder === 'new-to-old' ? b.id.localeCompare(a.id) : a.id.localeCompare(b.id);
    });

  const hasActiveFilters = Boolean(
    searchQuery.trim() ||
    selectedCategories.length > 0 ||
    accessFilter !== 'all' ||
    selectedFormats.length > 0 ||
    readTimeFilter !== 'all' ||
    savedOnly ||
    sortOrder !== 'new-to-old'
  );

  return (
    <main className="min-h-screen bg-[#FDFDFC] text-[#263238]">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-linear-to-b from-[#FFFDF9] via-[#FDFDFC] to-[#F7FBF9] pb-10 pt-24 sm:pb-12 sm:pt-28 lg:pb-14 lg:pt-32">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 top-10 size-72 rounded-full bg-[#FCE9E3]/55 blur-3xl sm:size-96"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 top-16 size-72 rounded-full bg-[#DCEEEE]/65 blur-3xl sm:size-96"
        />

        <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center px-4 text-center sm:px-8">
          <h1 className="font-nunito text-[clamp(28px,5vw,50px)] font-semibold leading-[1.14] tracking-[-0.56px] text-[#263238]">
            Practical support for <span className="text-[#F2985E]">real-life parenting.</span>
          </h1>

          <p className="mt-3 max-w-2xl font-manrope text-sm leading-relaxed tracking-[-0.176px] text-[#607077] sm:text-base">
            OT-designed resources to help you better understand your child.
          </p>

          <form
            onSubmit={handleHeroSearchSubmit}
            className="mt-6 flex w-full max-w-2xl items-center gap-2 rounded-full border border-[#DCE8E4] bg-white p-1.5 pl-4 shadow-[0_8px_28px_rgba(23,74,77,0.08)] transition-colors focus-within:border-[#2F7D7E] sm:pl-5"
          >
            <Search
              aria-hidden="true"
              className="size-5 shrink-0 text-[#7D8488]"
              strokeWidth={1.8}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(event) => {
                const value = event.target.value;
                setSearchQuery(value);
                updateUrlParam('search', value);
              }}
              placeholder="Search guides, big emotions, sensory play, sleep routines..."
              aria-label="Search parent resources"
              className="min-w-0 flex-1 bg-transparent py-2 font-nunito text-sm text-[#263238] outline-none placeholder:text-[#7D8488] sm:text-base"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  setSearchQuery('');
                  updateUrlParam('search', null);
                }}
                className="flex size-8 shrink-0 items-center justify-center rounded-full text-[#7D8488] transition-colors hover:bg-[#F4F8F6] hover:text-[#263238]"
              >
                <X className="size-4" />
              </button>
            )}
            <button
              type="submit"
              className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#2F7D7E] px-4 font-nunito text-sm font-semibold text-white transition-colors hover:bg-[#174A4D] sm:h-11 sm:px-6"
            >
              <span>Search</span>
            </button>
          </form>
        </div>
      </section>

      {/* Section 2: What can we help you with? (8 Compact Category Cards with different light backgrounds) */}
      <section className="relative bg-[#FDFDFC] px-3 py-10 sm:px-8 sm:py-14">
        <div className="mx-auto max-w-340">
          <header className="flex flex-col items-center px-2 text-center">
            <h2 className="font-nunito text-[clamp(24px,4vw,40px)] font-semibold leading-[1.16] tracking-[-0.44px] text-[#263238]">
              What can we help you with?
            </h2>
          </header>

          <div className="mt-7 grid grid-cols-2 gap-2.5 sm:mt-10 sm:gap-4 lg:grid-cols-4">
            {PARENT_RESOURCE_CATEGORY_DETAILS.map((category) => {
              const theme = CATEGORY_CARD_THEMES[category.name];
              const IconComponent = theme.LucideIcon;
              const isSelected = selectedCategories.some(
                (item) => item.toLowerCase() === category.name.toLowerCase()
              );

              return (
                <button
                  key={category.name}
                  type="button"
                  onClick={() => handleSelectCategory(category.name, true)}
                  className={`group flex h-full flex-col justify-start gap-2 rounded-2xl border p-3 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_8px_20px_rgba(23,74,77,0.08)] sm:p-4 ${
                    theme.cardBg
                  } ${
                    isSelected
                      ? 'border-[#2F7D7E] ring-2 ring-[#2F7D7E]/30 shadow-[0_8px_20px_rgba(47,125,126,0.12)]'
                      : `${theme.cardBorder} hover:border-[#2F7D7E]/50`
                  }`}
                >
                  <div className="flex items-center gap-2.5 sm:gap-3">
                    <span
                      className={`flex size-9 shrink-0 items-center justify-center rounded-xl shadow-2xs sm:size-10 ${theme.iconBg}`}
                    >
                      {theme.svgSrc ? (
                        <Image
                          src={theme.svgSrc}
                          alt=""
                          width={20}
                          height={20}
                          className="size-4.5 sm:size-5"
                        />
                      ) : IconComponent ? (
                        <IconComponent
                          aria-hidden="true"
                          className={`size-4.5 sm:size-5 ${theme.iconColor || 'text-[#F4845F]'}`}
                          strokeWidth={2}
                        />
                      ) : null}
                    </span>

                    <h3 className="font-nunito text-xs font-semibold leading-snug tracking-[-0.15px] text-[#263238] sm:text-base">
                      {category.name}
                    </h3>
                  </div>

                  <p className="font-manrope text-[11px] leading-4 tracking-[-0.084px] text-[#515B60] line-clamp-2 sm:text-xs sm:leading-4.5">
                    {category.shortDescription}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 3: Browse Parent Resources + Advanced Filtering */}
      <section
        id="browse-parent-resources"
        ref={browseSectionRef}
        className="scroll-mt-24 bg-[#F9FBF9] px-4 py-12 sm:px-8 sm:py-16"
      >
        <div className="mx-auto max-w-340">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-nunito text-[clamp(24px,4vw,38px)] font-semibold leading-tight tracking-[-0.4px] text-[#263238]">
                Browse parent resources
              </h2>
              <p className="mt-1 font-manrope text-sm text-[#515B60]">
                {resourcesQuery.isLoading
                  ? 'Loading resources...'
                  : `Showing ${filteredResources.length} ${filteredResources.length === 1 ? 'resource' : 'resources'}${
                      selectedCategories.length > 0 ? ` in ${selectedCategories.join(', ')}` : ''
                    }`}
              </p>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleClearAll}
                className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[#ACCBCB] bg-white px-4 py-2 font-nunito text-xs font-semibold text-[#174A4D] transition-colors hover:border-[#2F7D7E] hover:bg-[#EDF6F2] sm:text-sm"
              >
                <X className="size-3.5" />
                <span>Clear all filters</span>
              </button>
            )}
          </div>

          {/* Advanced Filter Controls */}
          <div className="relative z-30 mt-6 flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[#E8EBE8] bg-white p-4 shadow-[0_2px_12px_rgba(23,74,77,0.04)] sm:p-5">
            {/* Access / Pricing Segmented Toggle */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 pr-1 font-manrope text-xs font-semibold text-[#7D8488]">
                <Filter className="size-3.5 text-[#2F7D7E]" />
                Access:
              </span>
              {(
                [
                  { value: 'all', label: 'All' },
                  { value: 'free', label: 'Free' },
                  { value: 'paid', label: 'Paid' },
                ] as const
              ).map((item) => {
                const active = accessFilter === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => {
                      setAccessFilter(item.value);
                      updateUrlParam('access', item.value === 'all' ? null : item.value);
                    }}
                    className={`rounded-full border px-3 py-1.5 font-nunito text-xs font-semibold transition-colors sm:text-sm ${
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

            {/* Advanced Filter Dropdowns (Category, Format, Read Time, Saved, Sort) */}
            <div className="flex flex-wrap items-center gap-2.5">
              <CategoryDropdown
                selectedCategories={selectedCategories}
                isOpen={openDropdown === 'category'}
                onOpenChange={(open) => setOpenDropdown(open ? 'category' : null)}
                onToggleCategory={(cat) => handleSelectCategory(cat)}
                onClearCategories={handleClearCategories}
              />

              <FormatDropdown
                selectedFormats={selectedFormats}
                isOpen={openDropdown === 'format'}
                onOpenChange={(open) => setOpenDropdown(open ? 'format' : null)}
                onToggleFormat={toggleFormat}
              />

              <ReadTimeDropdown
                value={readTimeFilter}
                isOpen={openDropdown === 'readTime'}
                onOpenChange={(open) => setOpenDropdown(open ? 'readTime' : null)}
                onChange={setReadTimeFilter}
              />

              {isAuthenticated && (
                <button
                  type="button"
                  onClick={() => setSavedOnly((prev) => !prev)}
                  className={`flex h-11 items-center gap-2 rounded-2xl border px-3.5 font-nunito text-sm font-medium transition-colors ${
                    savedOnly
                      ? 'border-[#2F7D7E] bg-[#EDF6F2] text-[#174A4D]'
                      : 'border-[#E8EBE8] bg-white text-[#263238] hover:border-[#ACCBCB]'
                  }`}
                >
                  <Bookmark
                    className={`size-4 ${
                      savedOnly ? 'fill-[#2F7D7E] text-[#2F7D7E]' : 'text-[#2F7D7E]'
                    }`}
                    strokeWidth={1.8}
                  />
                  <span className="whitespace-nowrap">Saved</span>
                </button>
              )}

              <SortDropdown
                value={sortOrder}
                isOpen={openDropdown === 'sort'}
                onOpenChange={(open) => setOpenDropdown(open ? 'sort' : null)}
                onChange={(order) => {
                  setSortOrder(order);
                  updateUrlParam('sort', order === 'old-to-new' ? 'old-to-new' : null);
                }}
              />
            </div>
          </div>

          {/* Results Masonry Grid (matching Explore card style) */}
          <div className="relative z-10 mt-8">
            {resourcesQuery.isLoading ? (
              <div className="columns-1 gap-6 md:columns-2 xl:columns-3">
                {Array.from({ length: 6 }, (_, index) => (
                  <div
                    key={index}
                    className="mb-6 break-inside-avoid animate-pulse rounded-2xl bg-[#edf4f1]"
                    style={{ height: getMasonryCardHeight(index, 6) }}
                  />
                ))}
              </div>
            ) : resourcesQuery.isError ? (
              <div className="rounded-3xl border border-[#F2C7C2] bg-[#FFF8F7] p-10 text-center font-manrope text-sm text-[#B24B4B]">
                Unable to load parent resources right now. Please try refreshing the page.
              </div>
            ) : filteredResources.length > 0 ? (
              <div className="columns-1 gap-6 md:columns-2 xl:columns-3">
                {filteredResources.map((resource, index) => (
                  <div key={resource.id} className="mb-6 break-inside-avoid">
                    <ResourceCatalogCard
                      resource={resource}
                      height={getMasonryCardHeight(index, filteredResources.length)}
                      saved={isAuthenticated && savedResourceIds.has(resource.id)}
                      isOwned={isAuthenticated && ownedResourceIds.has(resource.id)}
                      isAuthenticated={isAuthenticated}
                      onSave={() => handleToggleSave(resource.id)}
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex min-h-72 flex-col items-center justify-center rounded-3xl border border-dashed border-[#ACCBCB] bg-white px-6 py-12 text-center">
                <p className="font-nunito text-xl font-semibold text-[#263238]">
                  No parent resources match your filters.
                </p>
                <p className="mt-2 max-w-md font-manrope text-sm text-[#607077]">
                  Try adjusting your search keywords, switching categories, or clearing filters to
                  view all available guides and printables.
                </p>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={handleClearAll}
                    className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-[#2F7D7E] px-5 py-2.5 font-nunito text-sm font-semibold text-white transition-colors hover:bg-[#174A4D]"
                  >
                    <span>Reset all filters</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}

export default ParentResourcesPage;
