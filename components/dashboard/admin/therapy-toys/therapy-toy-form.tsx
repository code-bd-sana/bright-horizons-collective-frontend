'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Check, ChevronDown, Link2, Plus, Search, Sparkles, Upload, X } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { FormProvider, useForm, useFormContext, useWatch } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import { ScheduleActionBar } from '@/components/dashboard/admin/scheduling/schedule-action-controls';
import { useAdminActivities } from '@/features/activities/hooks/activities.queries';
import { useParentResources } from '@/features/parent-resources';
import {
  useCreateTherapyToy,
  useDeleteTherapyToyImage,
  useUpdateTherapyToy,
  useUploadTherapyToyImage,
} from '@/features/therapy-toys/hooks/therapy-toys.mutations';
import type { TherapyToy, TherapyToyStatus } from '@/features/therapy-toys/model/therapy-toy.types';

const PRESET_CATEGORIES = [
  'Fine Motor',
  'Gross Motor',
  'Sensory',
  'Visual Motor',
  'Coordination',
  'Speech & Language',
  'Social-Emotional',
  'Self Regulation',
  'Executive Functioning',
];

const ALWAYS_FREE_ACCESS = ['LITTLE_STEPS', 'GROW_TOGETHER', 'PERSONALIZED_PATHWAYS'] as const;

function parseAgeToken(
  token: string,
  fallbackUnit?: 'years' | 'months'
): { months: number; unit: 'years' | 'months' } | null {
  const cleaned = token.toLowerCase().replace(/\+/g, '').trim();
  if (!cleaned) return null;

  const yearMatch = cleaned.match(/(\d+(?:\.\d+)?)\s*(?:years?|yrs?|y)\b/);
  const monthMatch = cleaned.match(/(\d+)\s*(?:months?|mos?|mo|m)\b/);

  if (yearMatch || monthMatch) {
    const years = yearMatch ? Number.parseFloat(yearMatch[1]) : 0;
    const months = monthMatch ? Number.parseInt(monthMatch[1], 10) : 0;
    const total = Math.round(years * 12) + months;
    return {
      months: Math.max(0, Math.min(2160, total)),
      unit: yearMatch ? 'years' : 'months',
    };
  }

  const bareNumberMatch = cleaned.match(/^(\d+(?:\.\d+)?)$/);
  if (bareNumberMatch) {
    const value = Number.parseFloat(bareNumberMatch[1]);
    const unit = fallbackUnit ?? 'years';
    const total = unit === 'years' ? Math.round(value * 12) : Math.round(value);
    return {
      months: Math.max(0, Math.min(2160, total)),
      unit,
    };
  }

  return null;
}

function parseAgeRangeText(raw: string): { minAgeMonths: number; maxAgeMonths: number } | null {
  const normalized = raw.trim();
  if (!normalized) return null;

  const hasPlus = normalized.includes('+');
  const rangeParts = normalized
    .split(/\s*(?:–|—|-|\bto\b|~)\s*/i)
    .map((part) => part.trim())
    .filter(Boolean);

  if (rangeParts.length === 1) {
    const single = parseAgeToken(rangeParts[0]);
    if (!single) return null;
    return {
      minAgeMonths: single.months,
      maxAgeMonths: hasPlus ? 2160 : single.months,
    };
  }

  if (rangeParts.length === 2) {
    const rightParsed = parseAgeToken(rangeParts[1]);
    if (!rightParsed) return null;
    const leftParsed = parseAgeToken(rangeParts[0], rightParsed.unit);
    if (!leftParsed) return null;

    const minAgeMonths = leftParsed.months;
    const maxAgeMonths = hasPlus ? 2160 : rightParsed.months;
    if (maxAgeMonths < minAgeMonths) return null;

    return { minAgeMonths, maxAgeMonths };
  }

  return null;
}

function formatMonthsHuman(totalMonths: number): string {
  if (totalMonths >= 2160) return '18+ years';
  if (totalMonths === 0) return '0 months';
  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;
  const parts: string[] = [];
  if (years > 0) parts.push(`${years} ${years === 1 ? 'year' : 'years'}`);
  if (months > 0) parts.push(`${months} ${months === 1 ? 'month' : 'months'}`);
  return parts.join(' ');
}

function formatAgeRangeInput(minMonths?: number | null, maxMonths?: number | null): string {
  if (minMonths === undefined || minMonths === null) return '';
  const safeMin = Math.max(0, minMonths);
  const safeMax =
    maxMonths !== undefined && maxMonths !== null ? Math.max(safeMin, maxMonths) : safeMin;
  if (safeMax >= 2160) return `${formatMonthsHuman(safeMin)}+`;
  if (safeMin === safeMax) return formatMonthsHuman(safeMin);
  return `${formatMonthsHuman(safeMin)} - ${formatMonthsHuman(safeMax)}`;
}

const formSchema = z
  .object({
    name: z.string().trim().min(1, 'Please enter a toy name.').max(200),
    description: z.string().trim().min(1, 'Please enter a description.').max(5000),
    developmentAreas: z
      .array(z.string().trim().min(1).max(100))
      .min(1, 'Please select at least one category.'),
    ageRangeText: z.string().trim().min(1, 'Please enter the recommended age range.'),
    price: z
      .string()
      .trim()
      .refine((value) => {
        if (!value) return true;
        const cleaned = value.replace(/^\$/, '');
        const number = Number(cleaned);
        return Number.isFinite(number) && number >= 0 && /^\d+(?:\.\d{1,2})?$/.test(cleaned);
      }, 'Enter a valid US dollar amount or leave blank.'),
    affiliateLink: z
      .string()
      .trim()
      .refine((value) => {
        if (!value) return true;
        try {
          const parsed = new URL(value);
          return parsed.protocol === 'http:' || parsed.protocol === 'https:';
        } catch {
          return false;
        }
      }, 'Please enter a valid http(s) URL or leave blank.'),
    showAffiliateDisclosure: z.boolean(),
    relatedActivitiesIds: z.array(z.string()),
    relatedResourcesIds: z.array(z.string()),
    imageUrl: z.string().url().nullable(),
  })
  .refine((value) => Boolean(parseAgeRangeText(value.ageRangeText)), {
    message:
      'Enter a valid age range like "6 years 2 months" or "1 year 6 months - 6 years 2 months".',
    path: ['ageRangeText'],
  });

type FormValues = z.infer<typeof formSchema>;

const fieldLabelClassName =
  'block min-h-6.5 pb-1.5 font-nunito text-sm font-medium leading-5 tracking-[-0.084px] text-[#263238]';
const inputClassName =
  'h-10.5 w-full rounded-[20px] border border-[#ece8e2] bg-[#fcfaf7] px-3.25 py-2.75 font-nunito text-sm font-medium leading-5 text-[#171e22] outline-none transition-colors placeholder:text-[#a8adaf] focus:border-[#2f7d7e]';

function FieldError({ message }: { message?: string }) {
  return message ? (
    <span className="mt-1 block font-manrope text-xs text-[#b24b4b]">{message}</span>
  ) : null;
}

function SearchableCategoryMultiSelect({
  selected,
  error,
  onChange,
}: {
  selected: string[];
  error?: string;
  onChange: (next: string[]) => void;
}) {
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const allOptions = useMemo(
    () => Array.from(new Set([...PRESET_CATEGORIES, ...selected])),
    [selected]
  );

  const normalizedSearch = search.trim().toLowerCase();
  const filteredOptions = useMemo(
    () =>
      normalizedSearch
        ? allOptions.filter((cat) => cat.toLowerCase().includes(normalizedSearch))
        : allOptions,
    [allOptions, normalizedSearch]
  );

  const exactMatchExists = allOptions.some((cat) => cat.toLowerCase() === normalizedSearch);

  const toggleCategory = (cat: string) => {
    if (selected.includes(cat)) {
      onChange(selected.filter((item) => item !== cat));
    } else {
      onChange([...selected, cat]);
    }
  };

  const addCustomCategory = () => {
    const trimmed = search.trim();
    if (!trimmed) return;
    if (!selected.some((item) => item.toLowerCase() === trimmed.toLowerCase())) {
      onChange([...selected, trimmed]);
    }
    setSearch('');
  };

  return (
    <div ref={containerRef} className="relative">
      <span className={fieldLabelClassName}>
        Categories * <span className="font-normal text-[#607d8b]">(Searchable multi-select)</span>
      </span>

      <div
        onClick={() => setOpen(true)}
        className="min-h-11 rounded-[20px] border border-[#ece8e2] bg-[#fcfaf7] px-3 py-2 transition-colors focus-within:border-[#2f7d7e]"
      >
        {selected.length > 0 && (
          <div className="mb-2 flex flex-wrap gap-1.5">
            {selected.map((cat) => (
              <span
                key={cat}
                className="inline-flex items-center gap-1 rounded-full bg-[#dceeee] px-2.5 py-0.5 font-nunito text-xs font-semibold text-[#174a4d]"
              >
                {cat}
                <button
                  type="button"
                  aria-label={`Remove ${cat}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleCategory(cat);
                  }}
                  className="rounded-full p-0.5 text-[#174a4d] hover:bg-[#b8dada]"
                >
                  <X className="size-3" />
                </button>
              </span>
            ))}
          </div>
        )}

        <div className="flex items-center gap-2">
          <Search className="size-4 shrink-0 text-[#8b9598]" />
          <input
            type="text"
            value={search}
            onFocus={() => setOpen(true)}
            onChange={(e) => {
              setSearch(e.target.value);
              setOpen(true);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && search.trim()) {
                e.preventDefault();
                if (!exactMatchExists) addCustomCategory();
                else if (filteredOptions[0]) toggleCategory(filteredOptions[0]);
              }
            }}
            placeholder="Search categories or type a custom category..."
            className="min-w-0 flex-1 bg-transparent font-nunito text-sm font-medium text-[#171e22] outline-none placeholder:text-[#a8adaf]"
          />
          <ChevronDown
            className={`size-4 shrink-0 text-[#607d8b] transition-transform ${
              open ? 'rotate-180' : ''
            }`}
          />
        </div>
      </div>

      {open && (
        <div className="absolute left-0 top-[calc(100%+6px)] z-40 max-h-60 w-full overflow-y-auto rounded-2xl border border-[#e7eceb] bg-white p-2 shadow-[0_12px_28px_rgba(38,50,56,0.14)]">
          {filteredOptions.map((cat) => {
            const isSelected = selected.includes(cat);
            return (
              <button
                key={cat}
                type="button"
                onClick={() => toggleCategory(cat)}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left font-nunito text-sm font-medium transition-colors ${
                  isSelected ? 'bg-[#edf6f2] text-[#174a4d]' : 'text-[#263238] hover:bg-[#f4f8f6]'
                }`}
              >
                <span>{cat}</span>
                {isSelected && <Check className="size-4 text-[#2f7d7e]" />}
              </button>
            );
          })}

          {normalizedSearch && !exactMatchExists && (
            <button
              type="button"
              onClick={addCustomCategory}
              className="mt-1 flex w-full items-center gap-2 rounded-xl border border-dashed border-[#accbcb] bg-[#f4f9f7] px-3 py-2 text-left font-nunito text-sm font-semibold text-[#2f7d7e] hover:bg-[#e7f3ef]"
            >
              <Plus className="size-4" />
              Add &ldquo;{search.trim()}&rdquo;
            </button>
          )}
        </div>
      )}

      <FieldError message={error} />
    </div>
  );
}

function ImageField({
  initialUrl,
  selectedImage,
  onImageChange,
  onRemoveExisting,
}: {
  initialUrl: string | null;
  selectedImage: File | null;
  onImageChange: (file: File | null) => void;
  onRemoveExisting: () => void;
}) {
  const { control } = useFormContext<FormValues>();
  const imageUrl = useWatch({ control, name: 'imageUrl' });
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const objectUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    };
  }, []);

  const clearImage = () => {
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    objectUrlRef.current = null;
    setImagePreview(null);
    onImageChange(null);
    if (imageUrl) onRemoveExisting();
  };

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    objectUrlRef.current = file ? URL.createObjectURL(file) : null;
    setImagePreview(objectUrlRef.current);
    onImageChange(file);
  };

  const preview = imagePreview ?? imageUrl ?? initialUrl;

  return (
    <fieldset className="mt-4">
      <legend className="mb-1.5 font-nunito text-sm font-medium leading-5 text-[#263238]">
        Product Image *
      </legend>
      <div className="relative">
        <label className="flex min-h-31.5 cursor-pointer flex-col items-center justify-center gap-2 rounded-[14px] border-2 border-dashed border-[#e7eceb] p-5.5 font-manrope text-xs leading-4.5 text-[#607d8b] transition-colors hover:bg-[#fcfaf7]">
          {preview ? (
            preview.startsWith('blob:') ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={preview}
                alt="Therapy toy preview"
                className="h-24 max-w-full rounded-xl object-contain"
              />
            ) : (
              <Image
                src={preview}
                alt="Therapy toy preview"
                width={160}
                height={96}
                className="h-24 max-w-full rounded-xl object-contain"
              />
            )
          ) : (
            <Upload aria-hidden="true" size={24} strokeWidth={1.8} />
          )}
          <span className="max-w-full truncate">
            {selectedImage?.name ?? (preview ? 'Replace image' : 'Upload image')}
          </span>
          <input
            name="therapyToyImage"
            accept="image/png,image/jpeg,image/webp"
            className="sr-only"
            type="file"
            onChange={handleImageChange}
          />
        </label>
        {preview ? (
          <button
            type="button"
            onClick={clearImage}
            aria-label="Remove therapy toy image"
            className="absolute right-2 top-2 flex size-7 items-center justify-center rounded-full bg-white text-[#607d8b] shadow-sm hover:text-[#b24b4b]"
          >
            <X size={14} />
          </button>
        ) : null}
      </div>
      <p className="mt-1.5 font-manrope text-xs leading-4.5 text-[#607d8b]">
        One JPEG, PNG, or WebP image up to 5 MB.
      </p>
    </fieldset>
  );
}

function RelatedItemsPicker() {
  const { control, setValue } = useFormContext<FormValues>();
  const selectedActivities = useWatch({ control, name: 'relatedActivitiesIds' }) ?? [];
  const selectedResources = useWatch({ control, name: 'relatedResourcesIds' }) ?? [];

  const [activitySearch, setActivitySearch] = useState('');
  const [resourceSearch, setResourceSearch] = useState('');
  const [expanded, setExpanded] = useState(
    selectedActivities.length > 0 || selectedResources.length > 0
  );

  const activitiesQuery = useAdminActivities({ limit: 100 }, { enabled: expanded });
  const resourcesQuery = useParentResources({ limit: 100 }, { enabled: expanded });

  const activities = useMemo(
    () => (activitiesQuery.data?.data ?? []).filter((a) => a.status !== 'ARCHIVED'),
    [activitiesQuery.data?.data]
  );
  const resources = useMemo(
    () => (resourcesQuery.data?.data ?? []).filter((r) => r.status !== 'ARCHIVED'),
    [resourcesQuery.data?.data]
  );

  const filteredActivities = useMemo(() => {
    const q = activitySearch.trim().toLowerCase();
    return q ? activities.filter((a) => a.title.toLowerCase().includes(q)) : activities;
  }, [activities, activitySearch]);

  const filteredResources = useMemo(() => {
    const q = resourceSearch.trim().toLowerCase();
    return q ? resources.filter((r) => r.title.toLowerCase().includes(q)) : resources;
  }, [resources, resourceSearch]);

  const toggleId = (
    field: 'relatedActivitiesIds' | 'relatedResourcesIds',
    current: string[],
    id: string
  ) => {
    const next = current.includes(id) ? current.filter((item) => item !== id) : [...current, id];
    setValue(field, next, { shouldDirty: true });
  };

  return (
    <div className="mt-5 rounded-[20px] border border-[#ece8e2] bg-[#fcfaf7]">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3.5 text-left"
      >
        <div className="flex items-center gap-2.5">
          <Link2 className="size-4 shrink-0 text-[#2f7d7e]" />
          <div>
            <p className="font-nunito text-sm font-semibold text-[#263238]">
              Link Related Resources &amp; Activities{' '}
              <span className="font-normal text-[#607d8b]">(optional)</span>
            </p>
            {(selectedActivities.length > 0 || selectedResources.length > 0) && (
              <p className="font-manrope text-xs text-[#2f7d7e]">
                {selectedActivities.length} activities · {selectedResources.length} parent resources
                linked
              </p>
            )}
          </div>
        </div>
        <ChevronDown
          className={`size-4 shrink-0 text-[#607d8b] transition-transform ${
            expanded ? 'rotate-180' : ''
          }`}
        />
      </button>

      {expanded && (
        <div className="grid gap-4 border-t border-[#ece8e2] p-4 md:grid-cols-2">
          <div className="space-y-2 rounded-2xl border border-[#e7eceb] bg-white p-3">
            <span className="block font-nunito text-xs font-bold uppercase tracking-wide text-[#174a4d]">
              Related Activities ({selectedActivities.length})
            </span>
            <input
              type="text"
              value={activitySearch}
              onChange={(e) => setActivitySearch(e.target.value)}
              placeholder="Search activities..."
              className="h-9 w-full rounded-xl border border-[#e7eceb] bg-[#f8faf9] px-3 font-manrope text-xs outline-none focus:border-[#2f7d7e]"
            />
            <div className="max-h-40 space-y-1 overflow-y-auto pr-1">
              {activitiesQuery.isLoading ? (
                <p className="py-3 text-center font-manrope text-xs text-[#607d8b]">Loading...</p>
              ) : filteredActivities.length === 0 ? (
                <p className="py-3 text-center font-manrope text-xs text-[#607d8b]">
                  No activities found.
                </p>
              ) : (
                filteredActivities.map((act) => {
                  const checked = selectedActivities.includes(act.id);
                  return (
                    <button
                      key={act.id}
                      type="button"
                      onClick={() => toggleId('relatedActivitiesIds', selectedActivities, act.id)}
                      className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left font-manrope text-xs transition-colors ${
                        checked
                          ? 'bg-[#edf6f2] font-semibold text-[#174a4d]'
                          : 'text-[#263238] hover:bg-[#f4f8f6]'
                      }`}
                    >
                      <span
                        className={`grid size-3.5 shrink-0 place-items-center rounded border ${
                          checked ? 'border-[#2f7d7e] bg-[#2f7d7e] text-white' : 'border-[#cbd5d1]'
                        }`}
                      >
                        {checked && <Check className="size-2.5" />}
                      </span>
                      <span className="truncate">{act.title}</span>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          <div className="space-y-2 rounded-2xl border border-[#e7eceb] bg-white p-3">
            <span className="block font-nunito text-xs font-bold uppercase tracking-wide text-[#174a4d]">
              Related Parent Resources ({selectedResources.length})
            </span>
            <input
              type="text"
              value={resourceSearch}
              onChange={(e) => setResourceSearch(e.target.value)}
              placeholder="Search parent resources..."
              className="h-9 w-full rounded-xl border border-[#e7eceb] bg-[#f8faf9] px-3 font-manrope text-xs outline-none focus:border-[#2f7d7e]"
            />
            <div className="max-h-40 space-y-1 overflow-y-auto pr-1">
              {resourcesQuery.isLoading ? (
                <p className="py-3 text-center font-manrope text-xs text-[#607d8b]">Loading...</p>
              ) : filteredResources.length === 0 ? (
                <p className="py-3 text-center font-manrope text-xs text-[#607d8b]">
                  No parent resources found.
                </p>
              ) : (
                filteredResources.map((res) => {
                  const checked = selectedResources.includes(res.id);
                  return (
                    <button
                      key={res.id}
                      type="button"
                      onClick={() => toggleId('relatedResourcesIds', selectedResources, res.id)}
                      className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left font-manrope text-xs transition-colors ${
                        checked
                          ? 'bg-[#edf6f2] font-semibold text-[#174a4d]'
                          : 'text-[#263238] hover:bg-[#f4f8f6]'
                      }`}
                    >
                      <span
                        className={`grid size-3.5 shrink-0 place-items-center rounded border ${
                          checked ? 'border-[#2f7d7e] bg-[#2f7d7e] text-white' : 'border-[#cbd5d1]'
                        }`}
                      >
                        {checked && <Check className="size-2.5" />}
                      </span>
                      <span className="truncate">{res.title}</span>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ToyFields({
  initialUrl,
  selectedImage,
  onImageChange,
  onRemoveExisting,
}: {
  initialUrl: string | null;
  selectedImage: File | null;
  onImageChange: (file: File | null) => void;
  onRemoveExisting: () => void;
}) {
  const {
    register,
    control,
    setValue,
    formState: { errors },
  } = useFormContext<FormValues>();

  const selectedAreas = useWatch({ control, name: 'developmentAreas' }) ?? [];
  const ageRangeText = useWatch({ control, name: 'ageRangeText' }) ?? '';
  const affiliateLink = useWatch({ control, name: 'affiliateLink' }) ?? '';

  const parsedAge = parseAgeRangeText(ageRangeText);
  const parsedAgeBadge = parsedAge
    ? formatAgeRangeInput(parsedAge.minAgeMonths, parsedAge.maxAgeMonths)
    : null;

  return (
    <div className="p-4 sm:p-6 2xl:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#dceeee] bg-[#f2f9f7] px-3.5 py-2.5 text-xs text-[#174a4d]">
        <span className="flex items-center gap-1.5 font-manrope font-semibold">
          <Sparkles className="size-3.5 text-[#2f7d7e]" />
          No membership tiers required — publication date is auto-set on release.
        </span>
      </div>

      <label className="block">
        <span className={fieldLabelClassName}>Toy Name *</span>
        <input
          {...register('name')}
          className={inputClassName}
          placeholder="e.g. Sensory Balance Board"
        />
        <FieldError message={errors.name?.message} />
      </label>

      <label className="mt-4 block">
        <span className={fieldLabelClassName}>Description / Why we love it *</span>
        <textarea
          {...register('description')}
          className="h-24 w-full resize-y rounded-[20px] border border-[#ece8e2] bg-[#fcfaf7] px-3.25 py-2.75 font-nunito text-sm font-medium leading-5 text-[#171e22] outline-none transition-colors placeholder:text-[#a8adaf] focus:border-[#2f7d7e]"
          placeholder="Why OT families love this toy and how it helps development..."
        />
        <FieldError message={errors.description?.message} />
      </label>

      {/* Searchable Multi-Select Categories */}
      <div className="mt-4">
        <SearchableCategoryMultiSelect
          selected={selectedAreas}
          error={errors.developmentAreas?.message}
          onChange={(next) =>
            setValue('developmentAreas', next, { shouldDirty: true, shouldValidate: true })
          }
        />
      </div>

      {/* Typeable Recommended Age Range */}
      <div className="mt-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2 pb-1.5">
          <label
            htmlFor="therapy-toy-age-range"
            className="font-nunito text-sm font-medium leading-5 tracking-[-0.084px] text-[#263238]"
          >
            Recommended Age Range *
          </label>
          {parsedAgeBadge && (
            <span className="rounded-full bg-[#edf6f2] px-2.5 py-0.5 font-manrope text-xs font-semibold text-[#174a4d]">
              {parsedAgeBadge}
            </span>
          )}
        </div>
        <input
          id="therapy-toy-age-range"
          type="text"
          {...register('ageRangeText')}
          placeholder="e.g. 6 years 2 months, 1 year 6 months - 6 years 2 months, or 18-36 months"
          className={inputClassName}
        />
        <FieldError message={errors.ageRangeText?.message} />
        <p className="mt-1 font-manrope text-xs text-[#607d8b]">
          Type an age or range like &ldquo;6 years 2 months&rdquo;, &ldquo;1-3 years&rdquo;, or
          &ldquo;0-12 months&rdquo;.
        </p>
      </div>

      {/* Optional Price & Product / Affiliate Link */}
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <label className="block">
          <span className={fieldLabelClassName}>
            Price (USD) <span className="font-normal text-[#607d8b]">(optional)</span>
          </span>
          <input
            {...register('price')}
            inputMode="decimal"
            placeholder="Optional (e.g. 24.99)"
            className={inputClassName}
          />
          <FieldError message={errors.price?.message} />
        </label>

        <label className="block">
          <span className={fieldLabelClassName}>
            Affiliate / Product Link <span className="font-normal text-[#607d8b]">(optional)</span>
          </span>
          <input
            {...register('affiliateLink')}
            type="url"
            placeholder="https://example.com/product"
            className={inputClassName}
          />
          <FieldError message={errors.affiliateLink?.message} />
        </label>
      </div>

      {affiliateLink.trim() && (
        <label className="mt-2.5 flex cursor-pointer items-center gap-2.5 rounded-xl border border-[#e7eceb] bg-[#fcfaf7] px-3.5 py-2.5">
          <input
            type="checkbox"
            {...register('showAffiliateDisclosure')}
            className="size-4 accent-[#2f7d7e]"
          />
          <span className="font-manrope text-xs text-[#263238]">
            Display affiliate disclosure notice to families for this link
          </span>
        </label>
      )}

      <ImageField
        initialUrl={initialUrl}
        selectedImage={selectedImage}
        onImageChange={onImageChange}
        onRemoveExisting={onRemoveExisting}
      />

      <RelatedItemsPicker />

      <input type="hidden" {...register('imageUrl')} />
    </div>
  );
}

type TherapyToyFormProps = { toy?: TherapyToy; isLoading?: boolean };

export function TherapyToyForm({ toy, isLoading = false }: TherapyToyFormProps) {
  const router = useRouter();
  const [activeAction, setActiveAction] = useState<
    'draft' | 'schedule' | 'publish' | 'cancel-schedule' | null
  >(null);
  const [imageRemoved, setImageRemoved] = useState(false);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const createToy = useCreateTherapyToy();
  const updateToy = useUpdateTherapyToy();
  const uploadImage = useUploadTherapyToyImage();
  const deleteImage = useDeleteTherapyToyImage();
  const busy =
    isLoading ||
    createToy.isPending ||
    updateToy.isPending ||
    uploadImage.isPending ||
    deleteImage.isPending;

  const initialAreas = toy?.developmentAreas?.length
    ? toy.developmentAreas
    : toy?.developmentArea
      ? [toy.developmentArea]
      : [];

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    mode: 'onBlur',
    defaultValues: {
      name: toy?.name ?? '',
      description: toy?.description ?? '',
      developmentAreas: initialAreas,
      ageRangeText: toy
        ? formatAgeRangeInput(toy.minAgeMonths, toy.maxAgeMonths)
        : '0 months - 3 years',
      price: toy?.price !== null && toy?.price !== undefined ? toy.price.toFixed(2) : '',
      affiliateLink: toy?.affiliateLink ?? '',
      showAffiliateDisclosure: toy?.showAffiliateDisclosure ?? true,
      relatedActivitiesIds: toy?.relatedActivitiesIds ?? [],
      relatedResourcesIds: toy?.relatedResourcesIds ?? [],
      imageUrl: toy?.imageUrl ?? null,
    },
  });

  const removeExistingImage = () => {
    setImageRemoved(true);
    form.setValue('imageUrl', null, { shouldDirty: true });
  };

  const submit = async (
    values: FormValues,
    status: TherapyToyStatus,
    scheduledPublishAt?: string | null
  ) => {
    if (busy) return;
    setActiveAction(status === 'DRAFT' ? 'draft' : status === 'SCHEDULED' ? 'schedule' : 'publish');
    const uploadedUrls: string[] = [];
    try {
      let imageUrl = imageRemoved ? null : (values.imageUrl ?? null);
      if (selectedImage) {
        const uploaded = await uploadImage.mutateAsync(selectedImage);
        const uploadedUrl = uploaded.url?.trim();
        if (!uploadedUrl) {
          throw new Error('The image upload did not return a public image URL.');
        }
        imageUrl = uploadedUrl;
        form.setValue('imageUrl', uploadedUrl, { shouldDirty: true });
        uploadedUrls.push(uploadedUrl);
      }
      if (!toy && !imageUrl) {
        throw new Error('Please upload one image before creating the therapy toy.');
      }

      const parsedAge = parseAgeRangeText(values.ageRangeText);
      if (!parsedAge) {
        throw new Error('Please enter a valid recommended age range.');
      }

      const cleanedPriceStr = values.price.replace(/^\$/, '').trim();
      const parsedPrice = cleanedPriceStr ? Number(cleanedPriceStr) : null;
      const cleanedAffiliateLink = values.affiliateLink.trim() || null;

      const autoToyDate = !toy
        ? new Date().toISOString()
        : status === 'PUBLISHED' && toy.status !== 'PUBLISHED' && !toy.toyDate
          ? new Date().toISOString()
          : undefined;

      const payload = {
        name: values.name.trim(),
        description: values.description.trim(),
        developmentArea: values.developmentAreas[0] ?? '',
        developmentAreas: values.developmentAreas,
        price: parsedPrice,
        minAgeMonths: parsedAge.minAgeMonths,
        maxAgeMonths: parsedAge.maxAgeMonths,
        ...(autoToyDate ? { toyDate: autoToyDate } : {}),
        affiliateLink: cleanedAffiliateLink,
        showAffiliateDisclosure: values.showAffiliateDisclosure,
        relatedActivitiesIds: values.relatedActivitiesIds,
        relatedResourcesIds: values.relatedResourcesIds,
        accessLevel: [...ALWAYS_FREE_ACCESS],
        imageUrl: imageUrl ?? undefined,
        status,
        scheduledPublishAt: status === 'SCHEDULED' ? (scheduledPublishAt ?? null) : null,
      };

      if (toy) {
        await updateToy.mutateAsync({ id: toy.id, input: { ...payload, imageUrl } });
      } else {
        await createToy.mutateAsync(payload);
      }

      toast.success(
        status === 'SCHEDULED'
          ? 'Therapy toy scheduled for publication.'
          : toy
            ? 'Therapy toy updated.'
            : status === 'DRAFT'
              ? 'Therapy toy saved as a draft.'
              : 'Therapy toy published.'
      );
      router.push('/dashboard/admin/therapy-toys');
    } catch (error) {
      await Promise.allSettled(uploadedUrls.map((url) => deleteImage.mutateAsync({ url })));
      toast.error(error instanceof Error ? error.message : 'Unable to save the therapy toy.');
    } finally {
      setActiveAction(null);
    }
  };

  const triggerValidatedSubmit = (status: TherapyToyStatus, scheduledIso?: string | null) => {
    void form.handleSubmit(
      (values) => submit(values, status, scheduledIso),
      (errors) => {
        const firstError = Object.values(errors)[0];
        toast.error(
          typeof firstError?.message === 'string'
            ? firstError.message
            : 'Please complete the required fields.'
        );
      }
    )();
  };

  const handleCancelSchedule = async () => {
    if (!toy) return;
    setActiveAction('cancel-schedule');
    try {
      await updateToy.mutateAsync({
        id: toy.id,
        input: { status: 'DRAFT', scheduledPublishAt: null },
      });
      toast.success('Schedule cancelled and toy moved back to Draft.');
      router.push('/dashboard/admin/therapy-toys');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to cancel schedule.');
    } finally {
      setActiveAction(null);
    }
  };

  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    triggerValidatedSubmit('PUBLISHED');
  };

  return (
    <section className="mx-auto flex w-full min-w-0 max-w-366.25 flex-col items-center gap-6 pb-8 text-[#263238] sm:gap-10.5 2xl:gap-10.5">
      <nav
        aria-label="Breadcrumb"
        className="flex w-full min-w-0 max-w-211.25 items-center gap-1.5"
      >
        <Link
          href="/dashboard/admin/therapy-toys"
          className="font-manrope text-sm leading-5.5 text-[#2f7d7e]"
        >
          Therapy Toys
        </Link>
        <span aria-hidden="true" className="text-[#d8ddd9]">
          /
        </span>
        <span className="truncate font-manrope text-sm text-[#263238]">
          {toy ? 'Edit Toy' : 'Add new Toy'}
        </span>
      </nav>
      <div className="h-auto w-full min-w-0 max-w-211.25 overflow-hidden rounded-3xl bg-white drop-shadow-[0px_25px_28.45px_rgba(0,0,0,0.12)]">
        <header className="flex h-18 items-center justify-between border-b border-[#ece8e2] px-4 py-5 sm:h-20.25 sm:px-6 2xl:h-20.25 2xl:px-6">
          <h1 className="font-nunito text-lg font-bold leading-7 text-[#3d3d3d]">
            {toy ? 'Edit Therapy Toy' : 'Add Therapy Toy'}
          </h1>
          <Link
            href="/dashboard/admin/therapy-toys"
            aria-label="Close therapy toy form"
            className="inline-flex size-8 items-center justify-center rounded-[20px] text-[#6b6b6b] hover:bg-[#fcfaf7]"
          >
            <X size={16} />
          </Link>
        </header>
        <FormProvider {...form}>
          <form onSubmit={handleFormSubmit} className="space-y-4 p-4 sm:p-6">
            <div className="-m-4 sm:-m-6">
              <ToyFields
                initialUrl={toy?.imageUrl ?? null}
                selectedImage={selectedImage}
                onImageChange={setSelectedImage}
                onRemoveExisting={removeExistingImage}
              />
            </div>
            <div className="pt-2">
              <ScheduleActionBar
                backHref="/dashboard/admin/therapy-toys"
                currentStatus={toy?.status}
                currentScheduledAt={toy?.scheduledPublishAt}
                isEditMode={Boolean(toy)}
                isBusy={busy}
                activeAction={activeAction}
                onSaveDraft={() => triggerValidatedSubmit('DRAFT', null)}
                onSchedule={(scheduledIso) => triggerValidatedSubmit('SCHEDULED', scheduledIso)}
                onCancelSchedule={toy ? () => void handleCancelSchedule() : undefined}
                onPublishNow={() => triggerValidatedSubmit('PUBLISHED', null)}
              />
            </div>
          </form>
        </FormProvider>
      </div>
    </section>
  );
}
