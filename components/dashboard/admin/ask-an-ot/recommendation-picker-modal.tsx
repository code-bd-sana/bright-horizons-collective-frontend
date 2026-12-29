'use client';

import { BookOpen, Check, Loader2, Puzzle, Search, Sparkles, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

import {
  RECOMMENDATION_TYPE_META,
  type DraftRecommendationItem,
} from '@/components/dashboard/admin/ask-an-ot/ask-an-ot-ui';
import { useActivities } from '@/features/activities/hooks/activities.queries';
import type { AskOtRecommendationType } from '@/features/ask-an-ot';
import { BACKEND_TO_UI_RESOURCE_TYPE, useParentResources } from '@/features/parent-resources';
import { useTherapyToys } from '@/features/therapy-toys/hooks/therapy-toys.queries';

type RecommendationPickerModalProps = {
  open: boolean;
  questionNumber: number;
  selectedRecommendations: DraftRecommendationItem[];
  onToggleRecommendation: (recommendation: DraftRecommendationItem) => void;
  onClose: () => void;
};

const TABS: Array<{ type: AskOtRecommendationType; label: string; icon: typeof BookOpen }> = [
  { type: 'PARENT_RESOURCE', label: 'Parent Resource', icon: BookOpen },
  { type: 'FREE_ACTIVITY', label: 'Free Activity', icon: Sparkles },
  { type: 'TOY_SPOTLIGHT', label: 'Toy Spotlight', icon: Puzzle },
];

export function RecommendationPickerModal({
  open,
  questionNumber,
  selectedRecommendations,
  onToggleRecommendation,
  onClose,
}: RecommendationPickerModalProps) {
  const [activeTab, setActiveTab] = useState<AskOtRecommendationType>('PARENT_RESOURCE');
  const [searchQuery, setSearchQuery] = useState('');

  const parentResourcesQuery = useParentResources(
    { status: 'PUBLISHED', limit: 50 },
    { enabled: open }
  );
  const activitiesQuery = useActivities({ status: 'PUBLISHED', limit: 50 }, { enabled: open });
  const therapyToysQuery = useTherapyToys({ limit: 50 });

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  const catalogByTab = useMemo<Record<AskOtRecommendationType, DraftRecommendationItem[]>>(() => {
    const liveResources: DraftRecommendationItem[] = (parentResourcesQuery.data?.data ?? [])
      .filter((r) => r.status === 'PUBLISHED')
      .map((r) => ({
        targetId: r.id,
        type: 'PARENT_RESOURCE',
        title: r.title,
        subtitle: `${r.category} · ${BACKEND_TO_UI_RESOURCE_TYPE[r.resourceType] || r.resourceType}`,
        href: `/parent-resources/${r.id}`,
        badge: r.isFree || !r.price || r.price === 0 ? 'Free' : `$${Number(r.price).toFixed(2)}`,
      }));

    const liveActivities: DraftRecommendationItem[] = (activitiesQuery.data?.data ?? [])
      .filter((a) => a.status === 'PUBLISHED')
      .map((a) => ({
        targetId: a.id,
        type: 'FREE_ACTIVITY',
        title: a.title,
        subtitle: `${a.developmentCategory} · ${a.estimatedDuration || '15 min'}`,
        href: `/explore/activities/${a.id}`,
        badge: 'Free',
      }));

    const liveToys: DraftRecommendationItem[] = (therapyToysQuery.data?.items ?? [])
      .filter((t) => t.status === 'PUBLISHED')
      .map((t) => ({
        targetId: t.id,
        type: 'TOY_SPOTLIGHT',
        title: t.name,
        subtitle: `${t.minAgeMonths}–${t.maxAgeMonths} mo · ${t.developmentArea}`,
        href: '/explore?tab=therapy-toys',
        badge: t.price ? `$${Number(t.price).toFixed(2)}` : 'OT Favorite',
      }));

    return {
      PARENT_RESOURCE: liveResources,
      FREE_ACTIVITY: liveActivities,
      TOY_SPOTLIGHT: liveToys,
    };
  }, [activitiesQuery.data, parentResourcesQuery.data, therapyToysQuery.data]);

  if (!open) return null;

  const isLoadingTab =
    (activeTab === 'PARENT_RESOURCE' && parentResourcesQuery.isLoading) ||
    (activeTab === 'FREE_ACTIVITY' && activitiesQuery.isLoading) ||
    (activeTab === 'TOY_SPOTLIGHT' && therapyToysQuery.isLoading);

  const selectedKeys = new Set(
    selectedRecommendations.map((item) => `${item.type}:${item.targetId}`)
  );
  const query = searchQuery.trim().toLowerCase();
  const visibleItems = catalogByTab[activeTab].filter(
    (item) =>
      !query ||
      item.title.toLowerCase().includes(query) ||
      (item.subtitle ?? '').toLowerCase().includes(query)
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#263238]/40 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Insert recommendation for Question ${questionNumber}`}
        onClick={(event) => event.stopPropagation()}
        className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-[#E8EBE8] bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#F1F4F2] px-5 py-4 sm:px-6">
          <div>
            <p className="font-manrope text-[11px] font-bold uppercase tracking-[0.08em] text-[#2F7D7E]">
              Question {questionNumber}
            </p>
            <h3 className="font-nunito text-lg font-bold text-[#263238] sm:text-xl">
              Insert recommendation from website
            </h3>
            <p className="mt-0.5 font-manrope text-xs text-[#607077]">
              Select published Parent Resources, Free Activities, or Toy Spotlights to attach.
            </p>
          </div>
          <button
            type="button"
            aria-label="Close recommendation picker"
            onClick={onClose}
            className="flex size-9 shrink-0 items-center justify-center rounded-full text-[#607077] transition-colors hover:bg-[#F4F8F6] hover:text-[#263238]"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Category Tabs + Search */}
        <div className="space-y-3 border-b border-[#F1F4F2] bg-[#F9FBF9] px-4 py-3.5 sm:px-6">
          <div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-3">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.type;
              return (
                <button
                  key={tab.type}
                  type="button"
                  onClick={() => setActiveTab(tab.type)}
                  className={`flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 font-nunito text-xs font-semibold transition-colors sm:text-sm ${
                    active
                      ? 'border-[#2F7D7E] bg-[#2F7D7E] text-white shadow-2xs'
                      : 'border-[#E8EBE8] bg-white text-[#515B60] hover:border-[#ACCBCB] hover:text-[#174A4D]'
                  }`}
                >
                  <Icon className="size-3.5 shrink-0 sm:size-4" />
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#7D8488]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search ${RECOMMENDATION_TYPE_META[activeTab].label.toLowerCase()}s...`}
              className="h-10 w-full rounded-xl border border-[#DCE8E4] bg-white pl-9 pr-8 font-manrope text-sm text-[#263238] outline-none placeholder:text-[#9AA3A6] focus:border-[#2F7D7E]"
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
        </div>

        {/* Items List */}
        <div className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-6">
          {isLoadingTab ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Loader2 className="size-7 animate-spin text-[#2F7D7E]" />
              <p className="mt-2 font-manrope text-xs text-[#607077]">Loading website content...</p>
            </div>
          ) : visibleItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#ACCBCB] py-12 text-center">
              <p className="font-nunito text-base font-semibold text-[#263238]">
                No matching published items found
              </p>
              <p className="mt-1 font-manrope text-xs text-[#607077]">
                Try a different keyword or switch content type above.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              {visibleItems.map((item) => {
                const isSelected = selectedKeys.has(`${item.type}:${item.targetId}`);
                const meta = RECOMMENDATION_TYPE_META[item.type];

                return (
                  <button
                    key={`${item.type}:${item.targetId}`}
                    type="button"
                    onClick={() => onToggleRecommendation(item)}
                    className={`flex w-full items-center justify-between gap-3 rounded-2xl border p-3.5 text-left transition-all ${
                      isSelected
                        ? 'border-[#2F7D7E] bg-[#EDF6F2] ring-1 ring-[#2F7D7E]/30'
                        : 'border-[#E8EBE8] bg-white hover:border-[#ACCBCB] hover:bg-[#F9FBF9]'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`rounded-full px-2 py-0.5 font-nunito text-[10px] font-bold ${meta.badgeClass}`}
                        >
                          {meta.label}
                        </span>
                        {item.badge && (
                          <span className="rounded-full bg-[#F4F8F6] px-2 py-0.5 font-nunito text-[10px] font-semibold text-[#515B60]">
                            {item.badge}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 truncate font-nunito text-sm font-semibold text-[#263238]">
                        {item.title}
                      </p>
                      {item.subtitle && (
                        <p className="truncate font-manrope text-xs text-[#607077]">
                          {item.subtitle}
                        </p>
                      )}
                    </div>

                    <span
                      className={`inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 font-nunito text-xs font-semibold ${
                        isSelected
                          ? 'bg-[#2F7D7E] text-white'
                          : 'border border-[#ACCBCB] bg-white text-[#174A4D]'
                      }`}
                    >
                      {isSelected ? (
                        <>
                          <Check className="size-3.5" strokeWidth={2.5} />
                          <span>Inserted</span>
                        </>
                      ) : (
                        <span>Insert</span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-[#F1F4F2] bg-[#FDFDFC] px-5 py-3.5 sm:px-6">
          <span className="font-manrope text-xs text-[#607077]">
            {selectedRecommendations.length}{' '}
            {selectedRecommendations.length === 1 ? 'recommendation' : 'recommendations'} attached
            to Question {questionNumber}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-[#2F7D7E] px-5 py-2 font-nunito text-xs font-semibold text-white transition-colors hover:bg-[#174A4D]"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
