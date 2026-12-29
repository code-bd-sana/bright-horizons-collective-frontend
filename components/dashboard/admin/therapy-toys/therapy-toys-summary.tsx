import { Baby, Calendar, CalendarClock, CircleCheck, TrendingUp } from 'lucide-react';

import type { TherapyToyAdminSummary } from '@/features/therapy-toys/model/therapy-toy.types';

const icons = [Calendar, CircleCheck, CalendarClock, TrendingUp, Baby] as const;
const tones = [
  'border-[#dcfce7] bg-[#f0fdf4] text-[#4caf50]',
  'border-[#fef9c3] bg-[#fefce8] text-[#ca8a04]',
  'border-[#c7d2fe] bg-[#eef2ff] text-[#3730a3]',
  'border-[#ffedd5] bg-[#fff7ed] text-[#f97316]',
  'border-[#dbeafe] bg-[#ecfeff] text-[#0891b2]',
] as const;

export function TherapyToysSummary({
  summary,
  isLoading,
}: {
  summary?: TherapyToyAdminSummary;
  isLoading: boolean;
}) {
  const metrics = summary
    ? [
        { value: summary.total, label: 'Total Toys' },
        { value: summary.published, label: 'Published' },
        { value: summary.scheduled, label: 'Scheduled' },
        { value: summary.draft, label: 'Drafts' },
        { value: summary.categories, label: 'Categories' },
      ]
    : ['Total Toys', 'Published', 'Scheduled', 'Drafts', 'Categories'].map((label) => ({
        value: '—',
        label,
      }));
  return (
    <section
      className="grid min-w-0 gap-4 sm:grid-cols-2 xl:grid-cols-5 2xl:grid-cols-5 2xl:gap-6"
      aria-label="Therapy toy overview"
    >
      {metrics.map((metric, index) => {
        const Icon = icons[index];
        return (
          <article
            key={metric.label}
            className="flex min-h-28 min-w-0 items-center rounded-2xl border border-[#e8ebe8] bg-white p-4 shadow-[0_1px_1px_rgba(0,0,0,0.05)] 2xl:h-38.5"
          >
            <div className="flex items-start gap-3">
              <span
                className={`flex size-8 items-center justify-center rounded-lg border ${tones[index]}`}
              >
                <Icon aria-hidden="true" size={18} strokeWidth={1.6} />
              </span>
              <div className="min-w-0">
                <p
                  className={`font-nunito text-2xl font-medium leading-8 text-[#272f3a] ${isLoading ? 'animate-pulse' : ''}`}
                >
                  {metric.value}
                </p>
                <p className="font-manrope text-sm font-medium leading-5.5 tracking-[0.06em] text-[#6c7787]">
                  {metric.label}
                </p>
              </div>
            </div>
          </article>
        );
      })}
    </section>
  );
}
