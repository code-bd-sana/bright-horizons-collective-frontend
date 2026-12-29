'use client';

import {
  ArrowUpRight,
  BookmarkCheck,
  MessageSquareText,
  Plus,
  Send,
  Stethoscope,
  User,
  X,
} from 'lucide-react';
import Link from 'next/link';

import {
  RECOMMENDATION_TYPE_META,
  formatAskOtDateTime,
  type DraftRecommendationItem,
  type QuestionReplyDraftState,
} from '@/components/dashboard/admin/ask-an-ot/ask-an-ot-ui';
import type { AskOtQuestionItem, AskOtRecommendationItem } from '@/features/ask-an-ot';

type AskOtQuestionCardProps = {
  question: AskOtQuestionItem;
  caregiverFirstName: string;
  draft: QuestionReplyDraftState;
  hasServerDraft?: boolean;
  isSavingDraft?: boolean;
  isPublishing?: boolean;
  onDraftBodyChange: (body: string) => void;
  onOpenRecommendationPicker: () => void;
  onRemoveDraftRecommendation: (targetId: string, type: DraftRecommendationItem['type']) => void;
  onSaveDraft: () => void;
  onSendReply: () => void;
};

function RecommendationChips({
  recommendations,
  onRemove,
}: {
  recommendations: Array<AskOtRecommendationItem | DraftRecommendationItem>;
  onRemove?: (targetId: string, type: DraftRecommendationItem['type']) => void;
}) {
  if (recommendations.length === 0) return null;

  return (
    <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
      {recommendations.map((rec) => {
        const meta = RECOMMENDATION_TYPE_META[rec.type];
        const chipKey = 'id' in rec ? rec.id : `${rec.type}:${rec.targetId}`;
        return (
          <div
            key={chipKey}
            className="flex items-start justify-between gap-2 rounded-xl border border-[#E8EBE8] bg-white p-2.5 shadow-2xs"
          >
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className={`rounded-full px-2 py-0.5 font-nunito text-[10px] font-bold ${meta.badgeClass}`}
                >
                  {meta.label}
                </span>
                {rec.badge && (
                  <span className="rounded-full bg-[#F4F8F6] px-2 py-0.5 font-nunito text-[10px] font-semibold text-[#515B60]">
                    {rec.badge}
                  </span>
                )}
              </div>
              <Link
                href={rec.href}
                target="_blank"
                className="mt-1 inline-flex max-w-full items-center gap-1 font-nunito text-xs font-semibold text-[#263238] hover:text-[#2F7D7E] hover:underline"
              >
                <span className="truncate">{rec.title}</span>
                <ArrowUpRight className="size-3 shrink-0" />
              </Link>
              {rec.subtitle && (
                <p className="truncate font-manrope text-[11px] text-[#7D8488]">{rec.subtitle}</p>
              )}
            </div>

            {onRemove && (
              <button
                type="button"
                aria-label={`Remove ${rec.title}`}
                onClick={() => onRemove(rec.targetId, rec.type)}
                className="flex size-6 shrink-0 items-center justify-center rounded-full text-[#7D8488] transition-colors hover:bg-[#FEE2E2] hover:text-[#DC2626]"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function AskOtQuestionCard({
  question,
  caregiverFirstName,
  draft,
  hasServerDraft = false,
  isSavingDraft = false,
  isPublishing = false,
  onDraftBodyChange,
  onOpenRecommendationPicker,
  onRemoveDraftRecommendation,
  onSaveDraft,
  onSendReply,
}: AskOtQuestionCardProps) {
  const adminReplyCount = question.adminReplyCount;
  const lastMessage = question.messages[question.messages.length - 1];
  const needsAdminFollowUp = question.messages.length === 0 || lastMessage?.senderRole === 'USER';
  const isBusy = isSavingDraft || isPublishing;
  const canPublish = Boolean(draft.body.trim()) && !isBusy;
  const canSaveDraft = (Boolean(draft.body.trim()) || draft.recommendations.length > 0) && !isBusy;

  return (
    <article className="min-w-0 rounded-2xl border border-[#E8EBE8] bg-white p-4 shadow-[0_1px_4px_rgba(23,74,77,0.04)] sm:p-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="flex size-7 items-center justify-center rounded-full bg-[#DCEEEE] font-nunito text-xs font-bold text-[#174A4D]">
            {question.questionNumber}
          </span>
          <h3 className="font-nunito text-base font-bold text-[#263238]">
            Question {question.questionNumber}
          </h3>
          {question.messages.length > 0 && (
            <span className="rounded-full bg-[#F4F8F6] px-2.5 py-0.5 font-manrope text-[11px] font-medium text-[#607077]">
              {question.messages.length} {question.messages.length === 1 ? 'reply' : 'replies'} in
              thread
            </span>
          )}
          {hasServerDraft && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#EFF6FF] px-2.5 py-0.5 font-manrope text-[11px] font-semibold text-[#2563EB]">
              <BookmarkCheck className="size-3" />
              Draft saved
            </span>
          )}
        </div>

        <span
          className={`inline-flex items-center rounded-full px-2.5 py-0.5 font-manrope text-[11px] font-semibold ${
            needsAdminFollowUp ? 'bg-[#FFF7ED] text-[#EA7B33]' : 'bg-[#EDF6F2] text-[#2F7D7E]'
          }`}
        >
          {adminReplyCount === 0
            ? 'Awaiting OT reply'
            : lastMessage?.senderRole === 'USER'
              ? 'Caregiver replied — needs OT follow-up'
              : `OT replied (${adminReplyCount})`}
        </span>
      </div>

      {/* Thread Timeline */}
      <div className="mt-4 space-y-3">
        <div className="rounded-2xl border border-[#EEF2F0] bg-[#F9FBF9] p-4">
          <span className="inline-flex items-center gap-1.5 font-nunito text-xs font-bold text-[#263238]">
            <User className="size-3.5 text-[#7D8488]" />
            {caregiverFirstName} · Original Question
          </span>
          <p className="mt-1.5 font-manrope text-sm leading-relaxed text-[#263238]">
            {question.questionText}
          </p>
        </div>

        {question.messages.map((msg) => {
          const isAdmin = msg.senderRole === 'ADMIN';
          return (
            <div
              key={msg.id}
              className={`rounded-2xl border p-4 ${
                isAdmin
                  ? 'ml-0 sm:ml-6 border-[#CFE3DC] bg-[#F4FAF8]'
                  : 'mr-0 sm:mr-6 border-[#F2E6DA] bg-[#FFFDF8]'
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
                    <User className="size-3.5 text-[#EA7B33]" />
                  )}
                  <span>{msg.senderName}</span>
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

              <RecommendationChips recommendations={msg.recommendations} />
            </div>
          );
        })}
      </div>

      {/* New Reply / Draft Composer */}
      <div className="mt-5 border-t border-[#F1F4F2] pt-5">
        <div className="flex flex-col items-stretch justify-between gap-2.5 sm:flex-row sm:items-center">
          <label
            htmlFor={`reply-${question.id}`}
            className="inline-flex items-center gap-1.5 font-nunito text-sm font-semibold text-[#174A4D]"
          >
            <MessageSquareText aria-hidden="true" className="size-4 text-[#2F7D7E]" />
            <span>
              {adminReplyCount > 0 ? 'Write Another OT Reply' : 'Write Pediatric OT Reply'}
            </span>
          </label>

          <button
            type="button"
            onClick={onOpenRecommendationPicker}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-[#ACCBCB] bg-[#EDF6F2] px-3.5 py-2 font-nunito text-xs font-semibold text-[#174A4D] transition-colors hover:border-[#2F7D7E] hover:bg-[#2F7D7E] hover:text-white sm:w-auto sm:py-1.5 cursor-pointer"
          >
            <Plus aria-hidden="true" className="size-3.5" strokeWidth={2.5} />
            <span>Insert recommendation from website</span>
          </button>
        </div>

        <textarea
          id={`reply-${question.id}`}
          rows={3}
          maxLength={5000}
          value={draft.body}
          onChange={(e) => onDraftBodyChange(e.target.value)}
          placeholder={`Write practical OT educational guidance for Question ${question.questionNumber}...`}
          className="mt-2.5 w-full rounded-2xl border border-[#DCE8E4] bg-[#FDFDFC] p-3.5 font-manrope text-sm leading-relaxed text-[#263238] outline-none transition-colors placeholder:text-[#9AA3A6] focus:border-[#2F7D7E] focus:bg-white"
        />

        {draft.recommendations.length > 0 && (
          <div className="mt-3 rounded-2xl border border-[#DCEEEE] bg-[#F7FBF9] p-3.5">
            <p className="font-manrope text-[11px] font-bold uppercase tracking-[0.06em] text-[#174A4D]">
              Attached to Next Reply ({draft.recommendations.length})
            </p>
            <RecommendationChips
              recommendations={draft.recommendations}
              onRemove={onRemoveDraftRecommendation}
            />
          </div>
        )}

        <div className="mt-3 flex flex-col-reverse items-stretch gap-2 sm:flex-row sm:items-center sm:justify-end sm:gap-2.5">
          <button
            type="button"
            disabled={!canSaveDraft}
            onClick={onSaveDraft}
            className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full border border-[#DCE4E2] bg-white px-4 font-nunito text-xs font-semibold text-[#174A4D] transition-colors hover:border-[#2F7D7E] hover:bg-[#EDF6F2] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:text-sm cursor-pointer"
          >
            <BookmarkCheck className="size-3.5" />
            <span>{isSavingDraft ? 'Saving Draft...' : 'Save Draft'}</span>
          </button>

          <button
            type="button"
            disabled={!canPublish}
            onClick={onSendReply}
            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-[#2F7D7E] px-5 font-nunito text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#174A4D] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:text-sm cursor-pointer"
          >
            <Send className="size-3.5" />
            <span>{isPublishing ? 'Sending Reply...' : 'Send Reply'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
