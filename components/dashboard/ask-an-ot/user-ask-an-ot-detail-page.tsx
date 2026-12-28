'use client';

import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Info,
  Loader2,
  Plus,
  ReceiptText,
} from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { toast } from 'sonner';

import {
  ASK_OT_ORDER_STATUS_META,
  formatAskOtDateTime,
} from '@/components/dashboard/admin/ask-an-ot/ask-an-ot-ui';
import { UserAskOtQuestionCard } from '@/components/dashboard/ask-an-ot/user-ask-an-ot-question-card';
import { useMyAskOtOrder, useSendCaregiverFollowUp } from '@/features/ask-an-ot';
import { ApiError } from '@/services/api/client/api-error';

export function UserAskAnOtDetailPage({ orderId }: { orderId: string }) {
  const orderQuery = useMyAskOtOrder(orderId);
  const sendFollowUpMutation = useSendCaregiverFollowUp();
  const [sendingQuestionId, setSendingQuestionId] = useState<string | null>(null);

  if (orderQuery.isLoading) {
    return (
      <section className="mx-auto flex max-w-4xl flex-col items-center justify-center py-20 text-center text-[#263238]">
        <Loader2 className="size-8 animate-spin text-[#2F7D7E]" />
        <p className="mt-3 font-manrope text-sm text-[#607077]">Loading your conversation...</p>
      </section>
    );
  }

  const order = orderQuery.data;

  if (orderQuery.isError || !order) {
    return (
      <section className="mx-auto max-w-4xl space-y-4 pb-10 text-[#263238]">
        <Link
          href="/dashboard/ask-an-ot"
          className="inline-flex items-center gap-1.5 font-manrope text-sm font-medium text-[#2F7D7E] hover:underline"
        >
          <ArrowLeft className="size-4" />
          <span>Back to My Ask an OT</span>
        </Link>

        <div className="rounded-3xl border border-[#E8EBE8] bg-white p-12 text-center shadow-xs">
          <h1 className="font-nunito text-xl font-bold text-[#263238]">Thread Not Found</h1>
          <p className="mt-2 font-manrope text-sm text-[#607077]">
            {orderQuery.error instanceof ApiError
              ? orderQuery.error.message
              : "We couldn't find this Ask an OT order in your history."}
          </p>
          <Link
            href="/dashboard/ask-an-ot"
            className="mt-5 inline-flex items-center rounded-full bg-[#2F7D7E] px-5 py-2.5 font-nunito text-sm font-semibold text-white hover:bg-[#174A4D]"
          >
            Back to Ask an OT
          </Link>
        </div>
      </section>
    );
  }

  const statusMeta = ASK_OT_ORDER_STATUS_META[order.status];
  const { quotaSummary } = order;
  const caregiverName = order.caregiverFirstName || 'Caregiver';

  const handleFollowUp = async (questionId: string, questionNumber: number, body: string) => {
    setSendingQuestionId(questionId);
    try {
      await sendFollowUpMutation.mutateAsync({
        orderId: order.id,
        questionId,
        body,
      });
      toast.success(`Follow-up reply sent on Question ${questionNumber}.`);
    } catch (error) {
      toast.error(
        error instanceof ApiError ? error.message : 'Unable to send your follow-up reply.'
      );
      throw error;
    } finally {
      setSendingQuestionId(null);
    }
  };

  return (
    <div className="min-w-0 space-y-6 bg-(--explore-background) pb-12 2xl:px-2">
      {/* Top Bar */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <Link
            href="/dashboard/ask-an-ot"
            className="inline-flex items-center gap-1.5 font-manrope text-sm font-medium text-[#2F7D7E] hover:underline"
          >
            <ArrowLeft className="size-4" />
            <span>Back to My Ask an OT</span>
          </Link>

          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h1 className="font-nunito text-2xl font-bold text-[#263238] sm:text-[28px]">
              Order #{order.orderNumber} — {order.packageTitle}
            </h1>

            <span
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 font-manrope text-xs font-semibold ${statusMeta.badgeClass}`}
            >
              {order.status === 'REPLIED' ? (
                <CheckCircle2 className="size-3.5" />
              ) : (
                <Clock className="size-3.5" />
              )}
              {statusMeta.label}
            </span>
          </div>
        </div>

        <Link
          href="/ask-an-ot"
          className="inline-flex h-10 w-fit items-center gap-1.5 rounded-full border border-[#ACCBCB] bg-white px-4 font-nunito text-xs font-semibold text-[#174A4D] transition-colors hover:bg-[#EDF6F2] sm:text-sm"
        >
          <Plus className="size-4" />
          <span>Ask New Questions</span>
        </Link>
      </div>

      {/* Order, Quota & Child Info Summary */}
      <section className="rounded-3xl border border-[#E8EBE8] bg-white p-5 shadow-[0_2px_10px_rgba(23,74,77,0.04)] sm:p-6">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div>
            <span className="inline-flex items-center gap-1 font-manrope text-[11px] font-semibold uppercase tracking-wide text-[#7D8488]">
              <ReceiptText className="size-3.5 text-[#2F7D7E]" />
              Package
            </span>
            <p className="mt-1 font-nunito text-sm font-bold text-[#263238]">
              {order.packageTitle} (${Number(order.amountPaid).toFixed(2)})
            </p>
          </div>

          <div>
            <span className="inline-flex items-center gap-1 font-manrope text-[11px] font-semibold uppercase tracking-wide text-[#7D8488]">
              <Calendar className="size-3.5 text-[#2F7D7E]" />
              Submitted
            </span>
            <p className="mt-1 font-manrope text-sm font-medium text-[#263238]">
              {formatAskOtDateTime(order.submittedAt || order.createdAt)}
            </p>
          </div>

          <div>
            <span className="font-manrope text-[11px] font-semibold uppercase tracking-wide text-[#7D8488]">
              Child Age Range
            </span>
            <p className="mt-1 font-nunito text-sm font-semibold text-[#263238]">
              {order.childAgeRange || 'N/A'}
            </p>
          </div>

          <div>
            <span className="font-manrope text-[11px] font-semibold uppercase tracking-wide text-[#7D8488]">
              State
            </span>
            <p className="mt-1 font-nunito text-sm font-semibold text-[#263238]">
              {order.stateOfResidence || 'N/A'}
            </p>
          </div>
        </div>

        {/* Quota Pills */}
        <div className="mt-4 flex flex-wrap gap-2 border-t border-[#F1F4F2] pt-4">
          <span className="rounded-full bg-[#EDF6F2] px-3 py-1 font-nunito text-xs font-semibold text-[#174A4D]">
            Purchased: {quotaSummary.purchasedCount}
          </span>
          <span className="rounded-full bg-[#F4F8F6] px-3 py-1 font-nunito text-xs font-semibold text-[#515B60]">
            Submitted: {quotaSummary.submittedCount}
          </span>
          <span className="rounded-full bg-[#E3F7EC] px-3 py-1 font-nunito text-xs font-semibold text-[#16643B]">
            Answered: {quotaSummary.answeredCount}
          </span>
          <span className="rounded-full bg-[#FFF7ED] px-3 py-1 font-nunito text-xs font-semibold text-[#EA7B33]">
            Remaining: {quotaSummary.remainingCount}
          </span>
        </div>

        {order.medicalHistory?.trim() && (
          <div className="mt-4 rounded-2xl border border-[#EEF2F0] bg-[#F9FBF9] p-3.5">
            <span className="font-manrope text-[11px] font-semibold uppercase tracking-wide text-[#7D8488]">
              Shared Medical / Developmental Context
            </span>
            <p className="mt-1 font-manrope text-sm text-[#515B60]">{order.medicalHistory}</p>
          </div>
        )}
      </section>

      {order.status === 'AWAITING_SUBMISSION' ? (
        <div className="rounded-3xl border border-dashed border-[#F3D999] bg-[#FFFBEB] p-6 text-center">
          <h2 className="font-nunito text-lg font-bold text-[#92400E]">
            Your question package is ready to submit
          </h2>
          <p className="mt-1 font-manrope text-sm text-[#78350F]">
            Complete the short intake form to submit your {quotaSummary.purchasedCount}{' '}
            {quotaSummary.purchasedCount === 1 ? 'question' : 'questions'}.
          </p>
          <Link
            href={`/ask-an-ot?orderId=${order.id}`}
            className="mt-4 inline-flex h-11 items-center rounded-full bg-[#2F7D7E] px-6 font-nunito text-sm font-semibold text-white hover:bg-[#174A4D]"
          >
            Complete Question Form
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {order.questions.map((question) => (
            <UserAskOtQuestionCard
              key={question.id}
              question={question}
              caregiverFirstName={caregiverName}
              isClosed={order.status === 'CLOSED'}
              isSubmitting={sendingQuestionId === question.id}
              onSendFollowUp={(body) => handleFollowUp(question.id, question.questionNumber, body)}
            />
          ))}
        </div>
      )}

      {/* Educational Disclaimer */}
      <div className="flex items-start gap-3 rounded-2xl border border-[#E8EBE8] bg-white p-4">
        <Info className="mt-0.5 size-4.5 shrink-0 text-[#2F7D7E]" />
        <p className="font-manrope text-xs leading-5 text-[#607077]">
          Ask an OT responses provide practical parent education and developmental support, not
          medical advice, diagnosis, or occupational therapy treatment. See our{' '}
          <Link href="/medical-disclaimer" className="font-semibold text-[#2F7D7E] underline">
            Medical Disclaimer
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
