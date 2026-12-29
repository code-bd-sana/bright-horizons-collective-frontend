'use client';

import { ArrowRight, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';

import type { QuestionPackage } from '@/components/ask-an-ot/ask-an-ot-data';

type QuestionSubmittedCardProps = {
  orderId?: string;
  orderNumber?: string;
  caregiverFirstName: string;
  email: string;
  childAgeRange: string;
  stateOfResidence: string;
  purchasedPackage: QuestionPackage;
  questions: string[];
  onStartOver: () => void;
};

export function QuestionSubmittedCard({
  orderId,
  orderNumber,
  caregiverFirstName,
  email,
  childAgeRange,
  stateOfResidence,
  purchasedPackage,
  questions,
  onStartOver,
}: QuestionSubmittedCardProps) {
  const conversationHref = orderId ? `/dashboard/ask-an-ot/${orderId}` : '/dashboard/ask-an-ot';

  return (
    <div className="mx-auto max-w-2xl rounded-3xl border border-[#CFE3DC] bg-white p-5 text-center shadow-[0_8px_28px_rgba(23,74,77,0.08)] sm:p-10">
      <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-[#E3F7EC] text-[#16643B]">
        <CheckCircle2 aria-hidden="true" className="size-8" />
      </div>

      <h3 className="mt-5 font-nunito text-2xl font-bold text-[#263238]">
        Your questions have been submitted!
      </h3>
      {orderNumber && (
        <p className="mt-1 font-nunito text-xs font-bold uppercase tracking-wider text-[#2F7D7E]">
          Order #{orderNumber}
        </p>
      )}
      <p className="mt-2 wrap-break-word font-manrope text-sm leading-relaxed text-[#607077] sm:text-base">
        Thank you, <span className="font-semibold text-[#263238]">{caregiverFirstName}</span>. A
        pediatric occupational therapist will review your {purchasedPackage.questionCount}{' '}
        {purchasedPackage.questionCount === 1 ? 'question' : 'questions'}. We will email a secure
        notification link to <span className="break-all font-semibold text-[#263238]">{email}</span>{' '}
        when your response is ready.
      </p>

      <div className="mt-6 rounded-2xl border border-[#E8EBE8] bg-[#F8FAF9] p-4 text-left sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E8EBE8] pb-3 font-manrope text-xs text-[#607077]">
          <span>
            Age range: <strong className="text-[#263238]">{childAgeRange}</strong>
          </span>
          <span>
            State: <strong className="text-[#263238]">{stateOfResidence}</strong>
          </span>
        </div>
        <ul className="mt-3 space-y-2.5">
          {questions.map((question, idx) => (
            <li key={idx} className="wrap-break-word font-manrope text-sm text-[#263238]">
              <span className="font-nunito text-xs font-bold uppercase tracking-wide text-[#2F7D7E]">
                Question {idx + 1}:
              </span>{' '}
              {question}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
        <Link
          href={conversationHref}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#2F7D7E] px-7 font-nunito text-sm font-semibold text-white transition-colors hover:bg-[#174A4D] sm:w-auto"
        >
          <span>View My Conversation in Dashboard</span>
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
        <button
          type="button"
          onClick={onStartOver}
          className="inline-flex h-11 w-full items-center justify-center rounded-full border border-[#DCE8E4] bg-white px-6 font-nunito text-sm font-semibold text-[#515B60] transition-colors hover:bg-[#F4F8F6] sm:w-auto cursor-pointer"
        >
          Back to Question Packages
        </button>
      </div>
    </div>
  );
}
