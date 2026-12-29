'use client';

import { ArrowRight, Check, ShieldCheck } from 'lucide-react';

import type { QuestionPackage } from '@/components/ask-an-ot/ask-an-ot-data';

type QuestionPackageSelectorProps = {
  packages: QuestionPackage[];
  selectedPackage: QuestionPackage;
  isSubmitting?: boolean;
  onSelectPackage: (id: string) => void;
  onBuyNow: () => void;
};

export function QuestionPackageSelector({
  packages,
  selectedPackage,
  isSubmitting = false,
  onSelectPackage,
  onBuyNow,
}: QuestionPackageSelectorProps) {
  return (
    <>
      <div className="grid gap-6 sm:gap-8 lg:grid-cols-[1.55fr_1fr] lg:items-start">
        {/* Radio Options Grid */}
        <div
          role="radiogroup"
          aria-label="Select a question package"
          className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2"
        >
          {packages.map((pkg) => {
            const isSelected = pkg.id === selectedPackage.id;
            const isIneligible = pkg.eligible === false;

            return (
              <label
                key={pkg.id}
                htmlFor={`package-${pkg.id}`}
                className={`group relative flex min-w-0 flex-col justify-between rounded-3xl border bg-white p-4 transition-all duration-200 sm:p-6 ${
                  isIneligible
                    ? 'cursor-not-allowed border-[#E8EBE8] opacity-60'
                    : isSelected
                      ? 'cursor-pointer border-[#2F7D7E] ring-2 ring-[#2F7D7E]/25 shadow-[0_10px_28px_rgba(47,125,126,0.12)]'
                      : 'cursor-pointer border-[#E8EBE8] shadow-[0_2px_12px_rgba(23,74,77,0.04)] hover:-translate-y-0.5 hover:border-[#ACCBCB] hover:shadow-[0_8px_22px_rgba(23,74,77,0.08)]'
                }`}
              >
                <input
                  id={`package-${pkg.id}`}
                  type="radio"
                  name="ask-ot-question-package"
                  value={pkg.id}
                  checked={isSelected}
                  disabled={isIneligible}
                  onChange={() => {
                    if (!isIneligible) onSelectPackage(pkg.id);
                  }}
                  className="sr-only"
                />

                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-h-6 items-center">
                      {pkg.badge ? (
                        <span
                          className={`inline-flex items-center rounded-full px-3 py-1 font-nunito text-[11px] font-bold tracking-wide ${
                            pkg.badgeTone === 'intro'
                              ? 'bg-[#FCE9E3] text-[#614840]'
                              : 'bg-[#E3F7EC] text-[#16643B]'
                          }`}
                        >
                          {pkg.badge}
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full bg-[#F4F8F6] px-3 py-1 font-nunito text-[11px] font-semibold text-[#515B60]">
                          {pkg.questionCount} {pkg.questionCount === 1 ? 'Question' : 'Questions'}
                        </span>
                      )}
                    </div>

                    <span
                      aria-hidden="true"
                      className={`flex size-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                        isSelected
                          ? 'border-[#2F7D7E] bg-[#2F7D7E]'
                          : 'border-[#CBD5D1] bg-white group-hover:border-[#2F7D7E]/60'
                      }`}
                    >
                      {isSelected && <span className="size-2.5 rounded-full bg-white" />}
                    </span>
                  </div>

                  <div className="mt-4">
                    <h3 className="font-nunito text-xl font-bold leading-snug text-[#263238]">
                      {pkg.title}
                    </h3>
                    <p className="mt-1 font-manrope text-sm leading-5 text-[#607077]">
                      {pkg.subtitle}
                    </p>
                  </div>

                  <div className="mt-5 flex items-baseline gap-2.5 border-t border-[#F1F4F2] pt-4">
                    <span className="font-nunito text-3xl font-extrabold tracking-tight text-[#174A4D]">
                      ${pkg.price.toFixed(2)}
                    </span>
                    <span className="font-manrope text-xs font-medium text-[#7D8488]">
                      {pkg.perQuestionText}
                    </span>
                  </div>

                  <ul className="mt-4 space-y-2">
                    {pkg.highlights.map((highlight) => (
                      <li
                        key={highlight}
                        className="flex items-start gap-2 font-manrope text-xs leading-4.5 text-[#515B60]"
                      >
                        <Check
                          aria-hidden="true"
                          className="mt-0.5 size-3.5 shrink-0 text-[#2F7D7E]"
                          strokeWidth={2.5}
                        />
                        <span>{highlight}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div
                  className={`mt-5 rounded-xl px-3 py-2 text-center font-nunito text-xs font-semibold transition-colors ${
                    isIneligible
                      ? 'bg-[#F4F5F4] text-[#8A9499]'
                      : isSelected
                        ? 'bg-[#EDF6F2] text-[#174A4D]'
                        : 'bg-[#F8FAF9] text-[#607077] group-hover:bg-[#EDF6F2]/60 group-hover:text-[#174A4D]'
                  }`}
                >
                  {isIneligible
                    ? 'Intro Offer Already Used'
                    : isSelected
                      ? 'Selected Package'
                      : 'Select This Package'}
                </div>
              </label>
            );
          })}
        </div>

        {/* Right Column: Selected Package Summary & Checkout Action */}
        <aside className="min-w-0 rounded-3xl border border-[#E8EBE8] bg-white p-5 shadow-[0_6px_24px_rgba(23,74,77,0.06)] sm:p-6 lg:sticky lg:top-28 lg:self-start">
          <p className="font-manrope text-[11px] font-bold uppercase tracking-[0.08em] text-[#7D8488]">
            Package Summary
          </p>

          <div className="mt-4 rounded-2xl border border-[#DCEEEE] bg-[#F7FBF9] p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <h3 className="font-nunito text-lg font-bold wrap-break-word text-[#263238]">
                  {selectedPackage.title}
                </h3>
                <p className="mt-0.5 font-manrope text-xs text-[#607077]">
                  {selectedPackage.subtitle}
                </p>
              </div>
              <span className="shrink-0 font-nunito text-2xl font-extrabold text-[#174A4D]">
                ${selectedPackage.price.toFixed(2)}
              </span>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#DCEEEE] pt-3 font-manrope text-xs text-[#174A4D]">
              <span className="rounded-full bg-white px-2.5 py-0.5 font-semibold shadow-2xs">
                {selectedPackage.questionCount}{' '}
                {selectedPackage.questionCount === 1 ? 'OT Question' : 'OT Questions'}
              </span>
              <span className="text-[#607077]">{selectedPackage.perQuestionText}</span>
            </div>
          </div>

          <div className="mt-5 space-y-2.5 border-b border-[#F1F4F2] pb-5 font-manrope text-sm text-[#515B60]">
            <div className="flex items-center justify-between gap-3">
              <span>Selected package</span>
              <span className="text-right font-semibold text-[#263238]">
                {selectedPackage.title}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span>Questions included</span>
              <span className="font-semibold text-[#263238]">{selectedPackage.questionCount}</span>
            </div>
            <div className="flex items-center justify-between gap-3 pt-1 font-nunito text-base font-bold text-[#263238]">
              <span>Total</span>
              <span className="text-[#174A4D]">${selectedPackage.price.toFixed(2)}</span>
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-3">
            <button
              type="button"
              disabled={isSubmitting || selectedPackage.eligible === false}
              onClick={onBuyNow}
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#2F7D7E] px-6 font-nunito text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#174A4D] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
            >
              <span>
                {isSubmitting
                  ? 'Redirecting to Checkout...'
                  : `Buy Now — $${selectedPackage.price.toFixed(2)}`}
              </span>
              <ArrowRight aria-hidden="true" className="size-4" />
            </button>
          </div>

          <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-[#F2EFE8] bg-[#FFFDF8] p-3.5 text-xs leading-relaxed text-[#607077]">
            <ShieldCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-[#2F7D7E]" />
            <p className="font-manrope">
              After completing your purchase, you’ll be guided to Step 2 to submit your questions
              for a pediatric OT.
            </p>
          </div>
        </aside>
      </div>

      {/* Mobile Sticky Checkout Bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#E8EBE8] bg-white/95 px-4 py-3 shadow-[0_-6px_24px_rgba(23,74,77,0.08)] backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate font-nunito text-sm font-bold text-[#263238]">
              {selectedPackage.title}
            </p>
            <p className="font-manrope text-xs font-semibold text-[#174A4D]">
              ${selectedPackage.price.toFixed(2)} · {selectedPackage.questionCount}{' '}
              {selectedPackage.questionCount === 1 ? 'question' : 'questions'}
            </p>
          </div>

          <button
            type="button"
            disabled={isSubmitting || selectedPackage.eligible === false}
            onClick={onBuyNow}
            className="inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#2F7D7E] px-5 font-nunito text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#174A4D] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
          >
            <span>{isSubmitting ? 'Starting...' : 'Buy Now'}</span>
            <ArrowRight aria-hidden="true" className="size-4" />
          </button>
        </div>
      </div>
    </>
  );
}
