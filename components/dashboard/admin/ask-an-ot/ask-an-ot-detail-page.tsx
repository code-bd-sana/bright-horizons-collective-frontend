'use client';

import {
  ArrowLeft,
  Calendar,
  Loader2,
  Mail,
  MapPin,
  ReceiptText,
  ShieldCheck,
  User,
} from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { toast } from 'sonner';

import { AskOtQuestionCard } from '@/components/dashboard/admin/ask-an-ot/ask-an-ot-question-card';
import {
  ASK_OT_ORDER_STATUS_META,
  formatAskOtDateTime,
  type DraftRecommendationItem,
  type QuestionReplyDraftState,
} from '@/components/dashboard/admin/ask-an-ot/ask-an-ot-ui';
import { RecommendationPickerModal } from '@/components/dashboard/admin/ask-an-ot/recommendation-picker-modal';
import {
  type AskOtManualStatus,
  useAdminAskOtOrder,
  useSaveOrPublishAdminReply,
  useUpdateAdminAskOtOrderStatus,
} from '@/features/ask-an-ot';
import { ApiError } from '@/services/api/client/api-error';

const EMPTY_DRAFT: QuestionReplyDraftState = { body: '', recommendations: [] };

export function AskAnOtDetailPage({ orderId }: { orderId: string }) {
  const orderQuery = useAdminAskOtOrder(orderId);
  const replyMutation = useSaveOrPublishAdminReply();
  const statusMutation = useUpdateAdminAskOtOrderStatus();

  const [draftOverrides, setDraftOverrides] = useState<Record<string, QuestionReplyDraftState>>({});
  const [pickerQuestionId, setPickerQuestionId] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<{
    questionId: string;
    mode: 'draft' | 'publish';
  } | null>(null);

  if (orderQuery.isLoading) {
    return (
      <section className="mx-auto flex max-w-4xl flex-col items-center justify-center py-20 text-center text-[#263238]">
        <Loader2 className="size-8 animate-spin text-[#2F7D7E]" />
        <p className="mt-3 font-manrope text-sm text-[#607077]">Loading Ask an OT thread...</p>
      </section>
    );
  }

  const order = orderQuery.data;

  if (orderQuery.isError || !order) {
    return (
      <section className="mx-auto max-w-4xl space-y-4 pb-10 text-[#263238]">
        <Link
          href="/dashboard/admin/ask-an-ot"
          className="inline-flex items-center gap-1.5 font-manrope text-sm font-medium text-[#2F7D7E] hover:underline"
        >
          <ArrowLeft className="size-4" />
          <span>Back to Ask an OT Inbox</span>
        </Link>

        <div className="rounded-3xl border border-[#E8EBE8] bg-white p-12 text-center shadow-xs">
          <h1 className="font-nunito text-xl font-bold text-[#263238]">Order Not Found</h1>
          <p className="mt-2 font-manrope text-sm text-[#607077]">
            {orderQuery.error instanceof ApiError
              ? orderQuery.error.message
              : 'This Ask an OT purchase could not be found.'}
          </p>
          <Link
            href="/dashboard/admin/ask-an-ot"
            className="mt-5 inline-flex items-center rounded-full bg-[#2F7D7E] px-5 py-2.5 font-nunito text-sm font-semibold text-white hover:bg-[#174A4D]"
          >
            Return to Inbox
          </Link>
        </div>
      </section>
    );
  }

  const getQuestionDraft = (questionId: string): QuestionReplyDraftState => {
    if (draftOverrides[questionId]) return draftOverrides[questionId];
    const question = order.questions.find((q) => q.id === questionId);
    if (!question?.draft) return EMPTY_DRAFT;
    return {
      body: question.draft.body,
      recommendations: question.draft.recommendations.map((rec) => ({
        targetId: rec.targetId,
        type: rec.type,
        title: rec.title,
        subtitle: rec.subtitle,
        href: rec.href,
        badge: rec.badge,
      })),
    };
  };

  const setQuestionDraft = (
    questionId: string,
    updater: (prev: QuestionReplyDraftState) => QuestionReplyDraftState
  ) => {
    setDraftOverrides((prev) => ({
      ...prev,
      [questionId]: updater(prev[questionId] ?? getQuestionDraft(questionId)),
    }));
  };

  const clearDraftOverride = (questionId: string) => {
    setDraftOverrides((prev) => {
      const next = { ...prev };
      delete next[questionId];
      return next;
    });
  };

  const activePickerQuestion = order.questions.find((q) => q.id === pickerQuestionId) ?? null;
  const activePickerDraft = activePickerQuestion
    ? getQuestionDraft(activePickerQuestion.id)
    : EMPTY_DRAFT;

  const statusMeta = ASK_OT_ORDER_STATUS_META[order.status];
  const { quotaSummary } = order;
  const caregiverName = order.caregiverFirstName || order.user?.name || 'Caregiver';
  const contactEmail = order.contactEmail || order.user?.email || 'No email';
  const isSubmitted = order.status !== 'AWAITING_SUBMISSION';

  const handleStatusChange = async (nextStatus: AskOtManualStatus) => {
    if (order.status === nextStatus || statusMutation.isPending) return;
    try {
      await statusMutation.mutateAsync({ orderId: order.id, status: nextStatus });
      toast.success(`Order #${order.orderNumber} status updated.`);
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'Unable to update order status.');
    }
  };

  const handleSaveOrPublish = async (
    questionId: string,
    questionNumber: number,
    isDraft: boolean
  ) => {
    const draft = getQuestionDraft(questionId);
    if (!isDraft && !draft.body.trim()) {
      toast.error('Please write a reply before publishing.');
      return;
    }

    setPendingAction({ questionId, mode: isDraft ? 'draft' : 'publish' });
    try {
      await replyMutation.mutateAsync({
        orderId: order.id,
        questionId,
        body: draft.body,
        isDraft,
        recommendations: draft.recommendations.map((rec) => ({
          type: rec.type,
          targetId: rec.targetId,
        })),
      });
      clearDraftOverride(questionId);
      toast.success(
        isDraft
          ? `Draft saved for Question ${questionNumber}.`
          : `Reply published for Question ${questionNumber} and caregiver notified.`
      );
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : isDraft
            ? 'Unable to save draft.'
            : 'Unable to publish reply.'
      );
    } finally {
      setPendingAction(null);
    }
  };

  return (
    <section className="mx-auto w-full min-w-0 max-w-343.5 space-y-5 pb-14 text-[#263238] sm:space-y-6">
      {/* Breadcrumb & Header */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="min-w-0">
          <Link
            href="/dashboard/admin/ask-an-ot"
            className="inline-flex items-center gap-1.5 font-manrope text-sm font-medium text-[#2F7D7E] hover:underline"
          >
            <ArrowLeft className="size-4" />
            <span>Back to Ask an OT Inbox</span>
          </Link>

          <div className="mt-2 flex flex-wrap items-center gap-2.5 sm:gap-3">
            <h1 className="font-nunito text-xl font-bold wrap-break-word text-[#263238] sm:text-[28px]">
              Order #{order.orderNumber} — {caregiverName}
            </h1>

            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-manrope text-xs font-semibold ${statusMeta.badgeClass}`}
            >
              {statusMeta.label}
            </span>
          </div>
        </div>

        {isSubmitted && (
          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
            {(
              [
                { value: 'PENDING_REPLY', label: 'Pending Reply' },
                { value: 'IN_REVIEW', label: 'In Review' },
                { value: 'REPLIED', label: 'Replied' },
                { value: 'CLOSED', label: 'Closed' },
              ] as const
            ).map((item) => (
              <button
                key={item.value}
                type="button"
                disabled={statusMutation.isPending}
                onClick={() => handleStatusChange(item.value)}
                className={`rounded-full border px-3.5 py-2 text-center font-nunito text-xs font-semibold transition-colors disabled:opacity-60 sm:py-1.5 cursor-pointer ${
                  order.status === item.value
                    ? 'border-[#2F7D7E] bg-[#2F7D7E] text-white'
                    : 'border-[#DCE4E2] bg-white text-[#515B60] hover:border-[#ACCBCB] hover:text-[#174A4D]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Connected Order & Client Intake Card */}
      <div className="grid grid-cols-1 gap-5 rounded-3xl border border-[#E8EBE8] bg-white p-4 shadow-[0_2px_8px_rgba(23,74,77,0.04)] sm:p-6 lg:grid-cols-[1.2fr_1fr]">
        {/* Left: Client & Child Intake */}
        <div className="min-w-0 space-y-4">
          <div className="flex items-center gap-2 font-nunito text-base font-bold text-[#174A4D]">
            <User className="size-4 text-[#2F7D7E]" />
            <h2>Caregiver &amp; Child Context</h2>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-2xl bg-[#F8FAF9] p-3.5">
              <span className="font-manrope text-[11px] font-semibold uppercase tracking-wide text-[#7D8488]">
                Caregiver First Name
              </span>
              <p className="mt-0.5 font-nunito text-sm font-semibold text-[#263238]">
                {caregiverName}
              </p>
            </div>

            <div className="rounded-2xl bg-[#F8FAF9] p-3.5">
              <span className="inline-flex items-center gap-1 font-manrope text-[11px] font-semibold uppercase tracking-wide text-[#7D8488]">
                <Mail className="size-3" /> Email Address
              </span>
              <p className="mt-0.5 truncate font-nunito text-sm font-semibold text-[#263238]">
                {contactEmail}
              </p>
            </div>

            <div className="rounded-2xl bg-[#F8FAF9] p-3.5">
              <span className="font-manrope text-[11px] font-semibold uppercase tracking-wide text-[#7D8488]">
                Child Age Range
              </span>
              <p className="mt-0.5 font-nunito text-sm font-semibold text-[#263238]">
                {order.childAgeRange || 'Pending intake'}
              </p>
            </div>

            <div className="rounded-2xl bg-[#F8FAF9] p-3.5">
              <span className="inline-flex items-center gap-1 font-manrope text-[11px] font-semibold uppercase tracking-wide text-[#7D8488]">
                <MapPin className="size-3" /> State of Residence
              </span>
              <p className="mt-0.5 font-nunito text-sm font-semibold text-[#263238]">
                {order.stateOfResidence || 'Pending intake'}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-[#EEF2F0] bg-[#FDFDFC] p-3.5">
            <span className="font-manrope text-[11px] font-semibold uppercase tracking-wide text-[#7D8488]">
              Medical / Developmental History or Diagnosis
            </span>
            <p className="mt-1 font-manrope text-sm leading-relaxed text-[#515B60]">
              {order.medicalHistory?.trim() || 'None reported by caregiver.'}
            </p>
          </div>
        </div>

        {/* Right: Connected Order Summary */}
        <div className="flex min-w-0 flex-col justify-between rounded-2xl border border-[#DCEEEE] bg-[#F7FBF9] p-4 sm:p-5">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-nunito text-sm font-bold text-[#174A4D]">
                <ReceiptText className="size-4 text-[#2F7D7E]" />
                Connected Order
              </span>
              <span className="max-w-full truncate rounded-full bg-white px-2.5 py-0.5 font-nunito text-[11px] font-semibold text-[#174A4D] shadow-2xs">
                {order.packageCode}
              </span>
            </div>

            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex items-start justify-between gap-3">
                <dt className="shrink-0 font-manrope text-[#607077]">Package</dt>
                <dd className="text-right font-nunito font-bold text-[#263238]">
                  {order.packageTitle}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="shrink-0 font-manrope text-[#607077]">Amount Paid</dt>
                <dd className="text-right font-nunito font-bold text-[#174A4D]">
                  ${Number(order.amountPaid).toFixed(2)}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="shrink-0 font-manrope text-[#607077]">Question Quota</dt>
                <dd className="text-right font-nunito font-semibold text-[#263238]">
                  {quotaSummary.answeredCount}/{quotaSummary.purchasedCount} answered ·{' '}
                  {quotaSummary.remainingCount} left
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="inline-flex shrink-0 items-center gap-1 font-manrope text-[#607077]">
                  <Calendar className="size-3.5" /> Submitted
                </dt>
                <dd className="text-right font-manrope text-xs font-medium text-[#263238]">
                  {formatAskOtDateTime(order.submittedAt || order.createdAt)}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="shrink-0 font-manrope text-[#607077]">Total OT Replies Sent</dt>
                <dd className="text-right font-nunito font-semibold text-[#263238]">
                  {quotaSummary.totalAdminReplies}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="shrink-0 font-manrope text-[#607077]">Website Links Inserted</dt>
                <dd className="text-right font-nunito font-semibold text-[#2F7D7E]">
                  {quotaSummary.totalRecommendations}
                </dd>
              </div>
            </dl>
          </div>

          <div className="mt-4 flex items-center gap-2 border-t border-[#DCEEEE] pt-3 font-manrope text-xs text-[#174A4D]">
            <ShieldCheck className="size-4 shrink-0 text-[#2F7D7E]" />
            <span>
              {order.agreedToTermsAt
                ? `Education-only terms agreed (${order.consentVersion || 'v1'})`
                : 'Awaiting caregiver terms agreement'}
            </span>
          </div>
        </div>
      </div>

      {/* Threaded Questions & Unlimited Replies */}
      {!isSubmitted ? (
        <div className="rounded-3xl border border-dashed border-[#DCE8E4] bg-white p-10 text-center">
          <h2 className="font-nunito text-lg font-bold text-[#263238]">
            Awaiting Parent Question Submission
          </h2>
          <p className="mt-1 font-manrope text-sm text-[#607077]">
            This family completed Stripe checkout for {order.purchasedQuestionsCount}{' '}
            {order.purchasedQuestionsCount === 1 ? 'question' : 'questions'} and has not submitted
            the Step 2 form yet.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-nunito text-xl font-bold text-[#263238]">
              Questions &amp; Therapist Replies ({order.questions.length})
            </h2>
            <p className="font-manrope text-xs text-[#607077]">
              Save drafts privately or publish replies—caregivers receive an email alert link and
              can follow up within each question thread.
            </p>
          </div>

          {order.questions.map((question) => (
            <AskOtQuestionCard
              key={question.id}
              question={question}
              caregiverFirstName={caregiverName}
              draft={getQuestionDraft(question.id)}
              hasServerDraft={Boolean(question.draft)}
              isSavingDraft={
                pendingAction?.questionId === question.id && pendingAction.mode === 'draft'
              }
              isPublishing={
                pendingAction?.questionId === question.id && pendingAction.mode === 'publish'
              }
              onDraftBodyChange={(body) =>
                setQuestionDraft(question.id, (prev) => ({ ...prev, body }))
              }
              onOpenRecommendationPicker={() => setPickerQuestionId(question.id)}
              onRemoveDraftRecommendation={(targetId, type) =>
                setQuestionDraft(question.id, (prev) => ({
                  ...prev,
                  recommendations: prev.recommendations.filter(
                    (rec) => !(rec.targetId === targetId && rec.type === type)
                  ),
                }))
              }
              onSaveDraft={() => handleSaveOrPublish(question.id, question.questionNumber, true)}
              onSendReply={() => handleSaveOrPublish(question.id, question.questionNumber, false)}
            />
          ))}
        </div>
      )}

      <RecommendationPickerModal
        open={Boolean(activePickerQuestion)}
        questionNumber={activePickerQuestion?.questionNumber ?? 1}
        selectedRecommendations={activePickerDraft.recommendations}
        onToggleRecommendation={(rec: DraftRecommendationItem) => {
          if (!activePickerQuestion) return;
          setQuestionDraft(activePickerQuestion.id, (prev) => {
            const exists = prev.recommendations.some(
              (item) => item.targetId === rec.targetId && item.type === rec.type
            );
            return {
              ...prev,
              recommendations: exists
                ? prev.recommendations.filter(
                    (item) => !(item.targetId === rec.targetId && item.type === rec.type)
                  )
                : [...prev.recommendations, rec],
            };
          });
        }}
        onClose={() => setPickerQuestionId(null)}
      />
    </section>
  );
}
