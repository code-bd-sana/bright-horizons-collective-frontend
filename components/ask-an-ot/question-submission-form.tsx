'use client';

import { ArrowRight, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';
import type { FormEvent } from 'react';

import {
  CHILD_AGE_RANGES,
  US_STATES,
  type QuestionPackage,
} from '@/components/ask-an-ot/ask-an-ot-data';

type QuestionSubmissionFormProps = {
  purchasedPackage: QuestionPackage;
  orderNumber?: string;
  caregiverFirstName: string;
  email: string;
  childAgeRange: string;
  stateOfResidence: string;
  medicalHistory: string;
  questions: string[];
  agreedToTerms: boolean;
  isSubmitting?: boolean;
  onCaregiverFirstNameChange: (value: string) => void;
  onEmailChange: (value: string) => void;
  onChildAgeRangeChange: (value: string) => void;
  onStateOfResidenceChange: (value: string) => void;
  onMedicalHistoryChange: (value: string) => void;
  onQuestionChange: (index: number, value: string) => void;
  onAgreedToTermsChange: (checked: boolean) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

export function QuestionSubmissionForm({
  purchasedPackage,
  orderNumber,
  caregiverFirstName,
  email,
  childAgeRange,
  stateOfResidence,
  medicalHistory,
  questions,
  agreedToTerms,
  isSubmitting = false,
  onCaregiverFirstNameChange,
  onEmailChange,
  onChildAgeRangeChange,
  onStateOfResidenceChange,
  onMedicalHistoryChange,
  onQuestionChange,
  onAgreedToTermsChange,
  onSubmit,
}: QuestionSubmissionFormProps) {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Purchase Complete Confirmation Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-[#BDE0D2] bg-[#E8F6EF] p-4 sm:flex-row sm:items-center sm:p-6">
        <div className="flex items-start gap-3.5 sm:items-center">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-[#2F7D7E] text-white shadow-xs">
            <CheckCircle2 aria-hidden="true" className="size-6" />
          </span>
          <div>
            <p className="font-nunito text-lg font-bold text-[#164A3B]">Purchase complete</p>
            <p className="font-manrope text-sm font-medium text-[#174A4D]">
              You purchased {purchasedPackage.questionCount}{' '}
              {purchasedPackage.questionCount === 1 ? 'question' : 'questions'}.
            </p>
          </div>
        </div>

        <div className="inline-flex w-fit max-w-full flex-wrap items-center gap-2 rounded-full bg-white px-4 py-1.5 font-nunito text-xs font-semibold text-[#174A4D] shadow-2xs">
          {orderNumber && (
            <>
              <span>Order #{orderNumber}</span>
              <span className="text-[#ACCBCB]">•</span>
            </>
          )}
          <span>{purchasedPackage.title}</span>
          <span className="text-[#ACCBCB]">•</span>
          <span>${purchasedPackage.price.toFixed(2)}</span>
        </div>
      </div>

      {/* Intake & Questions Form */}
      <form
        onSubmit={onSubmit}
        className="rounded-3xl border border-[#E8EBE8] bg-white p-4 shadow-[0_6px_24px_rgba(23,74,77,0.06)] sm:p-8"
      >
        <div className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2">
          <label className="flex min-w-0 flex-col gap-1.5">
            <span className="font-nunito text-sm font-semibold text-[#263238]">
              Caregiver first name <span className="text-[#B24B4B]">*</span>
            </span>
            <input
              type="text"
              required
              value={caregiverFirstName}
              onChange={(e) => onCaregiverFirstNameChange(e.target.value)}
              placeholder="Enter your first name"
              className="h-11 rounded-xl border border-[#DCE8E4] bg-[#FDFDFC] px-3.5 font-manrope text-sm text-[#263238] outline-none transition-colors placeholder:text-[#9AA3A6] focus:border-[#2F7D7E] focus:bg-white"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-nunito text-sm font-semibold text-[#263238]">
              Email address <span className="text-[#B24B4B]">*</span>
            </span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => onEmailChange(e.target.value)}
              placeholder="you@example.com"
              className="h-11 rounded-xl border border-[#DCE8E4] bg-[#FDFDFC] px-3.5 font-manrope text-sm text-[#263238] outline-none transition-colors placeholder:text-[#9AA3A6] focus:border-[#2F7D7E] focus:bg-white"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-nunito text-sm font-semibold text-[#263238]">
              Child age range <span className="text-[#B24B4B]">*</span>
            </span>
            <select
              required
              value={childAgeRange}
              onChange={(e) => onChildAgeRangeChange(e.target.value)}
              className="h-11 rounded-xl border border-[#DCE8E4] bg-[#FDFDFC] px-3.5 font-manrope text-sm text-[#263238] outline-none transition-colors focus:border-[#2F7D7E] focus:bg-white"
            >
              <option value="">Select child age range</option>
              {CHILD_AGE_RANGES.map((age) => (
                <option key={age} value={age}>
                  {age}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-nunito text-sm font-semibold text-[#263238]">
              State of residence <span className="text-[#B24B4B]">*</span>
            </span>
            <select
              required
              value={stateOfResidence}
              onChange={(e) => onStateOfResidenceChange(e.target.value)}
              className="h-11 rounded-xl border border-[#DCE8E4] bg-[#FDFDFC] px-3.5 font-manrope text-sm text-[#263238] outline-none transition-colors focus:border-[#2F7D7E] focus:bg-white"
            >
              <option value="">Select state</option>
              {US_STATES.map((state) => (
                <option key={state} value={state}>
                  {state}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="mt-5 flex flex-col gap-1.5">
          <span className="font-nunito text-sm font-semibold text-[#263238]">
            Medical / developmental history or diagnosis{' '}
            <span className="font-normal text-[#7D8488]">(optional)</span>
          </span>
          <textarea
            rows={3}
            maxLength={2000}
            value={medicalHistory}
            onChange={(e) => onMedicalHistoryChange(e.target.value)}
            placeholder="Share any relevant developmental history, sensory preferences, diagnoses, or therapy goals..."
            className="rounded-xl border border-[#DCE8E4] bg-[#FDFDFC] p-3.5 font-manrope text-sm leading-relaxed text-[#263238] outline-none transition-colors placeholder:text-[#9AA3A6] focus:border-[#2F7D7E] focus:bg-white"
          />
          <span className="font-manrope text-xs text-[#607077]">
            For your family&apos;s privacy, please do not enter full names, dates of birth, SSNs,
            insurance IDs, or home addresses.
          </span>
        </label>

        <div className="mt-7 space-y-4 border-t border-[#F1F4F2] pt-6">
          <div>
            <h3 className="font-nunito text-lg font-bold text-[#263238]">
              Your {purchasedPackage.questionCount === 1 ? 'Question' : 'Questions'}
            </h3>
            <p className="mt-0.5 font-manrope text-xs text-[#607077]">
              Include as much everyday context as you’d like (e.g., routines, triggers, or what
              you’ve already tried).
            </p>
          </div>

          {questions.map((questionText, index) => (
            <label key={index} className="flex flex-col gap-1.5">
              <span className="font-nunito text-sm font-semibold text-[#263238]">
                Question {index + 1} <span className="text-[#B24B4B]">*</span>
              </span>
              <textarea
                required
                rows={3}
                value={questionText}
                onChange={(e) => onQuestionChange(index, e.target.value)}
                placeholder={`Write Question ${index + 1} for our pediatric OT...`}
                className="rounded-xl border border-[#DCE8E4] bg-[#FDFDFC] p-3.5 font-manrope text-sm leading-relaxed text-[#263238] outline-none transition-colors placeholder:text-[#9AA3A6] focus:border-[#2F7D7E] focus:bg-white"
              />
            </label>
          ))}
        </div>

        {/* Consent Checkbox */}
        <label className="mt-6 flex cursor-pointer items-start gap-3 rounded-2xl border border-[#E8EBE8] bg-[#F8FAF9] p-4 transition-colors hover:border-[#ACCBCB]">
          <input
            type="checkbox"
            checked={agreedToTerms}
            onChange={(e) => onAgreedToTermsChange(e.target.checked)}
            className="mt-0.5 size-4 shrink-0 accent-[#2F7D7E]"
          />
          <span className="font-manrope text-xs leading-relaxed text-[#515B60] sm:text-sm">
            I agree to the{' '}
            <Link
              href="/medical-disclaimer"
              target="_blank"
              className="font-semibold text-[#2F7D7E] underline"
            >
              education-only terms
            </Link>{' '}
            and{' '}
            <Link
              href="/privacy-policy"
              target="_blank"
              className="font-semibold text-[#2F7D7E] underline"
            >
              privacy notice
            </Link>
            .
          </span>
        </label>

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
          <Link
            href="/dashboard/ask-an-ot"
            className="inline-flex h-12 w-full items-center justify-center rounded-full border border-[#DCE8E4] bg-white px-6 font-nunito text-sm font-semibold text-[#515B60] transition-colors hover:bg-[#F4F8F6] sm:w-auto"
          >
            Save for Later in Dashboard
          </Link>
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#2F7D7E] px-8 font-nunito text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#174A4D] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto cursor-pointer"
          >
            <span>{isSubmitting ? 'Submitting Questions...' : 'Submit My Questions'}</span>
            <ArrowRight aria-hidden="true" className="size-4" />
          </button>
        </div>
      </form>
    </div>
  );
}
