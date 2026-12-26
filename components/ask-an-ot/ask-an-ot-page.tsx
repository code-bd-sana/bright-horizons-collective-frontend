'use client';

import {
  ArrowRight,
  Check,
  CheckCircle2,
  ClipboardList,
  Info,
  MessageCircleQuestion,
  ShieldCheck,
} from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { toast } from 'sonner';

type QuestionPackage = {
  id: string;
  title: string;
  subtitle: string;
  questionCount: number;
  price: number;
  perQuestionText: string;
  badge?: string;
  badgeTone?: 'intro' | 'popular';
  highlights: string[];
};

const QUESTION_PACKAGES: QuestionPackage[] = [
  {
    id: 'intro-2',
    title: 'First 2 questions',
    subtitle: 'Introductory offer - once per customer',
    questionCount: 2,
    price: 1.99,
    perQuestionText: '$1.00 per question',
    badge: 'Introductory Offer',
    badgeTone: 'intro',
    highlights: [
      'Great way to try Ask an OT for the first time',
      'Ask up to 2 child development questions',
      'Available once per family account',
    ],
  },
  {
    id: 'single-1',
    title: '1 question',
    subtitle: 'Individual question',
    questionCount: 1,
    price: 4.99,
    perQuestionText: '$4.99 per question',
    highlights: [
      'Focused guidance for one specific concern',
      'Practical strategies tailored to your child’s age',
      'Written response you can revisit anytime',
    ],
  },
  {
    id: 'bundle-3',
    title: '3 questions',
    subtitle: 'Multiple parenting concerns',
    questionCount: 3,
    price: 9.99,
    perQuestionText: '$3.33 per question',
    badge: 'Most Popular',
    badgeTone: 'popular',
    highlights: [
      'Ideal for connecting routines, sensory & play goals',
      'Save 33% compared to individual questions',
      'Use across one or multiple daily routines',
    ],
  },
  {
    id: 'bundle-5',
    title: '5 questions',
    subtitle: 'Additional support',
    questionCount: 5,
    price: 14.99,
    perQuestionText: '$3.00 per question',
    highlights: [
      'Best option for comprehensive home support',
      'Save 40% compared to individual questions',
      'Follow up across several developmental areas',
    ],
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Select a Question Package',
    description:
      'Pick the one-time question bundle that fits your current parenting questions—no subscription required.',
    icon: CheckCircle2,
    cardBg: 'bg-[#EDF6F2]',
    cardBorder: 'border-[#CFE3DC]',
    iconBg: 'bg-white text-[#2F7D7E]',
  },
  {
    step: '02',
    title: 'Share Your Child & Questions',
    description:
      'After checkout, tell us your child’s age, context, and the specific routines or milestones you want support with.',
    icon: ClipboardList,
    cardBg: 'bg-[#FFF3EE]',
    cardBorder: 'border-[#FAD9CA]',
    iconBg: 'bg-white text-[#F2985E]',
  },
  {
    step: '03',
    title: 'Receive Pediatric OT Guidance',
    description:
      'Get clear, practical parent education strategies written by a pediatric occupational therapist.',
    icon: MessageCircleQuestion,
    cardBg: 'bg-[#EEF6FD]',
    cardBorder: 'border-[#CBE4F6]',
    iconBg: 'bg-white text-[#2F7D7E]',
  },
];

export function AskAnOtPage() {
  const [selectedId, setSelectedId] = useState<string>(QUESTION_PACKAGES[0].id);

  const selectedPackage =
    QUESTION_PACKAGES.find((pkg) => pkg.id === selectedId) ?? QUESTION_PACKAGES[0];

  const handleBuyNow = () => {
    toast.success(
      `Selected "${selectedPackage.title}" ($${selectedPackage.price.toFixed(2)}). Checkout & question submission will be connected next.`
    );
  };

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
            You have questions. <span className="text-[#F2985E]">We’re here to help.</span>
          </h1>

          <p className="mt-3 max-w-2xl font-manrope text-sm leading-relaxed tracking-[-0.176px] text-[#607077] sm:text-base">
            Choose a question package for practical parent education from a pediatric OT.
          </p>
        </div>
      </section>

      {/* Step 1: Select a Question Package */}
      <section className="bg-[#F9FBF9] px-4 py-10 sm:px-8 sm:py-14">
        <div className="mx-auto max-w-6xl">
          {/* Step Progress Strip */}
          <div className="mb-8 flex flex-col justify-between gap-4 border-b border-[#E8EBE8] pb-6 md:flex-row md:items-center">
            <div className="flex items-center gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#2F7D7E] font-nunito text-sm font-bold text-white shadow-xs">
                1
              </span>
              <div>
                <p className="font-manrope text-[11px] font-bold uppercase tracking-[0.08em] text-[#2F7D7E]">
                  Step 1 of 2
                </p>
                <h2 className="font-nunito text-xl font-bold tracking-[-0.2px] text-[#263238] sm:text-2xl">
                  1. SELECT A QUESTION PACKAGE
                </h2>
              </div>
            </div>
          </div>

          <div className="grid gap-8 lg:grid-cols-[1.55fr_1fr] lg:items-start">
            {/* Radio Options Grid */}
            <div
              role="radiogroup"
              aria-label="Select a question package"
              className="grid grid-cols-1 gap-4 sm:grid-cols-2"
            >
              {QUESTION_PACKAGES.map((pkg) => {
                const isSelected = pkg.id === selectedPackage.id;

                return (
                  <label
                    key={pkg.id}
                    htmlFor={`package-${pkg.id}`}
                    className={`group relative flex cursor-pointer flex-col justify-between rounded-3xl border bg-white p-5 transition-all duration-200 sm:p-6 ${
                      isSelected
                        ? 'border-[#2F7D7E] ring-2 ring-[#2F7D7E]/25 shadow-[0_10px_28px_rgba(47,125,126,0.12)]'
                        : 'border-[#E8EBE8] shadow-[0_2px_12px_rgba(23,74,77,0.04)] hover:-translate-y-0.5 hover:border-[#ACCBCB] hover:shadow-[0_8px_22px_rgba(23,74,77,0.08)]'
                    }`}
                  >
                    <input
                      id={`package-${pkg.id}`}
                      type="radio"
                      name="ask-ot-question-package"
                      value={pkg.id}
                      checked={isSelected}
                      onChange={() => setSelectedId(pkg.id)}
                      className="sr-only"
                    />

                    <div>
                      {/* Top Row: Badge + Custom Radio Control */}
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
                              {pkg.questionCount}{' '}
                              {pkg.questionCount === 1 ? 'Question' : 'Questions'}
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

                      {/* Title & Subtitle */}
                      <div className="mt-4">
                        <h3 className="font-nunito text-xl font-bold leading-snug text-[#263238]">
                          {pkg.title}
                        </h3>
                        <p className="mt-1 font-manrope text-sm leading-5 text-[#607077]">
                          {pkg.subtitle}
                        </p>
                      </div>

                      {/* Price Display */}
                      <div className="mt-5 flex items-baseline gap-2.5 border-t border-[#F1F4F2] pt-4">
                        <span className="font-nunito text-3xl font-extrabold tracking-tight text-[#174A4D]">
                          ${pkg.price.toFixed(2)}
                        </span>
                        <span className="font-manrope text-xs font-medium text-[#7D8488]">
                          {pkg.perQuestionText}
                        </span>
                      </div>

                      {/* Key Highlights */}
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
                        isSelected
                          ? 'bg-[#EDF6F2] text-[#174A4D]'
                          : 'bg-[#F8FAF9] text-[#607077] group-hover:bg-[#EDF6F2]/60 group-hover:text-[#174A4D]'
                      }`}
                    >
                      {isSelected ? 'Selected Package' : 'Select This Package'}
                    </div>
                  </label>
                );
              })}
            </div>

            {/* Right Column: Selected Package Summary & Checkout Actions */}
            <aside className="rounded-3xl border border-[#E8EBE8] bg-white p-6 shadow-[0_6px_24px_rgba(23,74,77,0.06)] lg:sticky lg:top-28">
              <p className="font-manrope text-[11px] font-bold uppercase tracking-[0.08em] text-[#7D8488]">
                Package Summary
              </p>

              <div className="mt-4 rounded-2xl border border-[#DCEEEE] bg-[#F7FBF9] p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-nunito text-lg font-bold text-[#263238]">
                      {selectedPackage.title}
                    </h3>
                    <p className="mt-0.5 font-manrope text-xs text-[#607077]">
                      {selectedPackage.subtitle}
                    </p>
                  </div>
                  <span className="font-nunito text-2xl font-extrabold text-[#174A4D]">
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
                <div className="flex items-center justify-between">
                  <span>Selected package</span>
                  <span className="font-semibold text-[#263238]">{selectedPackage.title}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Questions included</span>
                  <span className="font-semibold text-[#263238]">
                    {selectedPackage.questionCount}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-1 font-nunito text-base font-bold text-[#263238]">
                  <span>Total</span>
                  <span className="text-[#174A4D]">${selectedPackage.price.toFixed(2)}</span>
                </div>
              </div>

              <div className="mt-5 flex flex-col gap-3">
                <button
                  type="button"
                  onClick={handleBuyNow}
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#2F7D7E] px-6 font-nunito text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#174A4D] cursor-pointer"
                >
                  <span>Buy Now — ${selectedPackage.price.toFixed(2)}</span>
                  <ArrowRight aria-hidden="true" className="size-4" />
                </button>
              </div>

              <div className="mt-5 flex items-start gap-2.5 rounded-2xl bg-[#FFFDF8] p-3.5 text-xs leading-relaxed text-[#607077] border border-[#F2EFE8]">
                <ShieldCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-[#2F7D7E]" />
                <p className="font-manrope">
                  After completing your purchase, you’ll be guided to Step 2 to submit your
                  questions for a pediatric OT.
                </p>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-[#FDFDFC] px-4 py-12 sm:px-8 sm:py-16">
        <div className="mx-auto max-w-6xl">
          <div className="text-center">
            <h2 className="font-nunito text-2xl font-semibold tracking-[-0.3px] text-[#263238] sm:text-3xl">
              How Ask an OT Works
            </h2>
            <p className="mt-2 font-manrope text-sm text-[#607077] sm:text-base">
              Simple, thoughtful parent education from a pediatric occupational therapist.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-6">
            {HOW_IT_WORKS_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.step}
                  className={`flex flex-col gap-3 rounded-3xl border p-6 ${item.cardBg} ${item.cardBorder}`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`flex size-11 items-center justify-center rounded-2xl shadow-2xs ${item.iconBg}`}
                    >
                      <Icon aria-hidden="true" className="size-5" strokeWidth={2} />
                    </span>
                    <span className="font-nunito text-xs font-bold tracking-widest text-[#7D8488]">
                      STEP {item.step}
                    </span>
                  </div>
                  <h3 className="mt-1 font-nunito text-lg font-semibold text-[#263238]">
                    {item.title}
                  </h3>
                  <p className="font-manrope text-sm leading-relaxed text-[#515B60]">
                    {item.description}
                  </p>
                </article>
              );
            })}
          </div>

          {/* Educational Scope Disclaimer */}
          <div className="mt-8 flex items-start gap-3 rounded-2xl border border-[#E8EBE8] bg-[#F8FAF9] p-4 sm:p-5">
            <Info aria-hidden="true" className="mt-0.5 size-4.5 shrink-0 text-[#2F7D7E]" />
            <p className="font-manrope text-xs leading-5 text-[#607077] sm:text-sm">
              <strong className="font-semibold text-[#263238]">Educational Guidance Only:</strong>{' '}
              Ask an OT provides practical parent education and developmental strategies—not medical
              advice, diagnosis, or occupational therapy treatment. See our{' '}
              <Link href="/medical-disclaimer" className="font-semibold text-[#2F7D7E] underline">
                Medical Disclaimer
              </Link>{' '}
              for full details.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}

export default AskAnOtPage;
