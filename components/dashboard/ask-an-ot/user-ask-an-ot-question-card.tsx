'use client';

import { ArrowUpRight, Clock, Lock, Send, Sparkles, Stethoscope, User } from 'lucide-react';
import Link from 'next/link';
import { useState, type FormEvent } from 'react';

import {
  RECOMMENDATION_TYPE_META,
  formatAskOtDateTime,
} from '@/components/dashboard/admin/ask-an-ot/ask-an-ot-ui';
import type { AskOtQuestionItem, AskOtRecommendationItem } from '@/features/ask-an-ot';

type UserAskOtQuestionCardProps = {
  question: AskOtQuestionItem;
  caregiverFirstName: string;
  isClosed?: boolean;
  isSubmitting?: boolean;
  onSendFollowUp: (body: string) => Promise<void>;
};

function RecommendationCards({ recommendations }: { recommendations: AskOtRecommendationItem[] }) {
  if (recommendations.length === 0) return null;

  return (
    <div className="mt-4 rounded-2xl border border-[#CFE3DC] bg-white p-3.5">
      <p className="inline-flex items-center gap-1.5 font-nunito text-xs font-bold text-[#174A4D]">
        <Sparkles className="size-3.5 text-[#2F7D7E]" />
        <span>Recommended from Bright Horizons ({recommendations.length})</span>
      </p>

      <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {recommendations.map((rec) => {
          const meta = RECOMMENDATION_TYPE_META[rec.type];
          return (
            <Link
              key={rec.id}
              href={rec.href}
              className="group flex items-center justify-between gap-3 rounded-xl border border-[#E8EBE8] bg-[#F9FBF9] p-3 transition-all hover:border-[#2F7D7E] hover:bg-white hover:shadow-xs"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className={`rounded-full px-2 py-0.5 font-nunito text-[10px] font-bold ${meta.badgeClass}`}
                  >
                    {meta.label}
                  </span>
                  {rec.badge && (
                    <span className="rounded-full bg-white px-2 py-0.5 font-nunito text-[10px] font-semibold text-[#515B60]">
                      {rec.badge}
                    </span>
                  )}
                </div>
                <p className="mt-1 truncate font-nunito text-xs font-semibold text-[#263238] group-hover:text-[#2F7D7E]">
                  {rec.title}
                </p>
                {rec.subtitle && (
                  <p className="truncate font-manrope text-[11px] text-[#7D8488]">{rec.subtitle}</p>
                )}
              </div>

              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-white text-[#2F7D7E] shadow-2xs transition-colors group-hover:bg-[#2F7D7E] group-hover:text-white">
                <ArrowUpRight className="size-3.5" />
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export function UserAskOtQuestionCard({
  question,
  caregiverFirstName,
  isClosed = false,
  isSubmitting = false,
  onSendFollowUp,
}: UserAskOtQuestionCardProps) {
  const [followUpText, setFollowUpText] = useState('');

  const otReplies = question.messages.filter((m) => m.senderRole === 'ADMIN');
  const lastMessage = question.messages[question.messages.length - 1];
  const isWaitingForOt = question.messages.length === 0 || lastMessage?.senderRole === 'USER';

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = followUpText.trim();
    if (!trimmed || isSubmitting || isClosed) return;

    try {
      await onSendFollowUp(trimmed);
      setFollowUpText('');
    } catch {
      // Preserve draft text when mutation rejects
    }
  };

  return (
    <article className="rounded-3xl border border-[#E8EBE8] bg-white p-5 shadow-[0_2px_10px_rgba(23,74,77,0.04)] sm:p-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="flex size-7 items-center justify-center rounded-full bg-[#DCEEEE] font-nunito text-xs font-bold text-[#174A4D]">
            {question.questionNumber}
          </span>
          <h3 className="font-nunito text-base font-bold text-[#263238] sm:text-lg">
            Question {question.questionNumber}
          </h3>
        </div>

        <span
          className={`inline-flex items-center gap-1 rounded-full px-3 py-1 font-manrope text-xs font-semibold ${
            isWaitingForOt ? 'bg-[#FFF7ED] text-[#EA7B33]' : 'bg-[#E3F7EC] text-[#16643B]'
          }`}
        >
          {otReplies.length === 0
            ? 'Awaiting OT Reply'
            : lastMessage?.senderRole === 'USER'
              ? 'Follow-up Sent'
              : `OT Replied (${otReplies.length})`}
        </span>
      </div>

      {/* Conversation Thread */}
      <div className="mt-4 space-y-3">
        <div className="rounded-2xl border border-[#EEF2F0] bg-[#FFFDF8] p-4">
          <span className="inline-flex items-center gap-1.5 font-nunito text-xs font-bold text-[#614840]">
            <User className="size-3.5 text-[#F2985E]" />
            <span>{caregiverFirstName} (You) · Question</span>
          </span>
          <p className="mt-1.5 font-manrope text-sm leading-relaxed text-[#263238]">
            {question.questionText}
          </p>
        </div>

        {question.messages.length === 0 ? (
          <div className="flex items-center gap-2.5 rounded-2xl border border-dashed border-[#DCE8E4] bg-[#F9FBF9] p-4 font-manrope text-xs text-[#607077] sm:text-sm">
            <Clock className="size-4 shrink-0 text-[#EA7B33]" />
            <span>
              A pediatric occupational therapist is reviewing this question and will reply here
              soon.
            </span>
          </div>
        ) : (
          question.messages.map((msg) => {
            const isAdmin = msg.senderRole === 'ADMIN';
            return (
              <div
                key={msg.id}
                className={`rounded-2xl border p-4 ${
                  isAdmin
                    ? 'border-[#CFE3DC] bg-[#F4FAF8]'
                    : 'ml-0 sm:ml-6 border-[#F2E6DA] bg-[#FFFDF8]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 font-nunito text-xs font-bold ${
                      isAdmin ? 'text-[#174A4D]' : 'text-[#614840]'
                    }`}
                  >
                    {isAdmin ? (
                      <Stethoscope className="size-3.5 text-[#2F7D7E]" />
                    ) : (
                      <User className="size-3.5 text-[#F2985E]" />
                    )}
                    <span>{isAdmin ? msg.senderName : `${caregiverFirstName} (You)`}</span>
                  </span>
                  <span className="font-manrope text-[11px] text-[#7D8488]">
                    {formatAskOtDateTime(msg.publishedAt || msg.createdAt)}
                  </span>
                </div>

                {msg.body && (
                  <p className="mt-2 whitespace-pre-line font-manrope text-sm leading-relaxed text-[#263238]">
                    {msg.body}
                  </p>
                )}

                <RecommendationCards recommendations={msg.recommendations} />
              </div>
            );
          })
        )}
      </div>

      {/* Caregiver Follow-up Reply Form or Closed Notice */}
      {isClosed ? (
        <div className="mt-5 flex items-center gap-2.5 rounded-2xl border border-[#E8EBE8] bg-[#F9FBF9] p-3.5 font-manrope text-xs text-[#607077]">
          <Lock className="size-4 shrink-0 text-[#7D8488]" />
          <span>
            This conversation has been marked closed. Need support with new concerns?{' '}
            <Link href="/ask-an-ot" className="font-semibold text-[#2F7D7E] underline">
              Choose a new question package
            </Link>
            .
          </span>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-5 border-t border-[#F1F4F2] pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor={`user-reply-${question.id}`}
              className="block font-nunito text-xs font-bold uppercase tracking-wide text-[#7D8488]"
            >
              Send a Follow-up Reply
            </label>
            <span className="font-manrope text-[11px] text-[#7D8488]">
              Follow-ups on this topic stay within your package
            </span>
          </div>
          <div className="mt-2 flex flex-col gap-2.5 sm:flex-row sm:items-end">
            <textarea
              id={`user-reply-${question.id}`}
              rows={2}
              maxLength={2000}
              value={followUpText}
              onChange={(e) => setFollowUpText(e.target.value)}
              placeholder={`Ask a follow-up or share an update for Question ${question.questionNumber}...`}
              className="min-w-0 flex-1 rounded-2xl border border-[#DCE8E4] bg-[#FDFDFC] p-3 font-manrope text-sm text-[#263238] outline-none transition-colors placeholder:text-[#9AA3A6] focus:border-[#2F7D7E] focus:bg-white"
            />
            <button
              type="submit"
              disabled={!followUpText.trim() || isSubmitting}
              className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#2F7D7E] px-5 font-nunito text-xs font-semibold text-white transition-colors hover:bg-[#174A4D] disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm cursor-pointer"
            >
              <Send className="size-3.5" />
              <span>{isSubmitting ? 'Sending...' : 'Reply'}</span>
            </button>
          </div>
        </form>
      )}
    </article>
  );
}
