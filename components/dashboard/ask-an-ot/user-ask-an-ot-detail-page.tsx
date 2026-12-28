'use client';

import { ArrowLeft, Calendar, CheckCircle2, Clock, Info, Plus, ReceiptText } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';

import { useAskOtAdminStore } from '@/components/dashboard/admin/ask-an-ot/use-ask-ot-admin-store';
import { UserAskOtQuestionCard } from '@/components/dashboard/ask-an-ot/user-ask-an-ot-question-card';

function formatDateTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function UserAskAnOtDetailPage({ orderId }: { orderId: string }) {
  const order = useAskOtAdminStore((state) => state.orders.find((o) => o.id === orderId));
  const sendCaregiverReply = useAskOtAdminStore((state) => state.sendCaregiverReply);

  if (!order) {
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
            We couldn&apos;t find this Ask an OT order in your history.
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

  const hasAnyOtReply = order.questions.some((q) =>
    q.messages.some((m) => m.senderRole === 'ADMIN')
  );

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

            {order.status === 'REPLIED' ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#E3F7EC] px-3 py-1 font-manrope text-xs font-semibold text-[#16643B]">
                <CheckCircle2 className="size-3.5" />
                OT Replied
              </span>
            ) : hasAnyOtReply ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#EFF6FF] px-3 py-1 font-manrope text-xs font-semibold text-[#2563EB]">
                <Clock className="size-3.5" />
                Follow-up Sent
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF7ED] px-3 py-1 font-manrope text-xs font-semibold text-[#EA7B33]">
                <Clock className="size-3.5" />
                Awaiting OT Reply
              </span>
            )}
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

      {/* Order & Child Info Summary */}
      <section className="rounded-3xl border border-[#E8EBE8] bg-white p-5 shadow-[0_2px_10px_rgba(23,74,77,0.04)] sm:p-6">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div>
            <span className="inline-flex items-center gap-1 font-manrope text-[11px] font-semibold uppercase tracking-wide text-[#7D8488]">
              <ReceiptText className="size-3.5 text-[#2F7D7E]" />
              Package
            </span>
            <p className="mt-1 font-nunito text-sm font-bold text-[#263238]">
              {order.packageTitle} (${order.amountPaid.toFixed(2)})
            </p>
          </div>

          <div>
            <span className="inline-flex items-center gap-1 font-manrope text-[11px] font-semibold uppercase tracking-wide text-[#7D8488]">
              <Calendar className="size-3.5 text-[#2F7D7E]" />
              Purchased
            </span>
            <p className="mt-1 font-manrope text-sm font-medium text-[#263238]">
              {formatDateTime(order.purchasedAt)}
            </p>
          </div>

          <div>
            <span className="font-manrope text-[11px] font-semibold uppercase tracking-wide text-[#7D8488]">
              Child Age Range
            </span>
            <p className="mt-1 font-nunito text-sm font-semibold text-[#263238]">
              {order.childAgeRange}
            </p>
          </div>

          <div>
            <span className="font-manrope text-[11px] font-semibold uppercase tracking-wide text-[#7D8488]">
              State
            </span>
            <p className="mt-1 font-nunito text-sm font-semibold text-[#263238]">
              {order.stateOfResidence}
            </p>
          </div>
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

      {/* Threaded Question Cards */}
      <div className="space-y-5">
        {order.questions.map((question) => (
          <UserAskOtQuestionCard
            key={question.id}
            question={question}
            caregiverFirstName={order.caregiverFirstName}
            onSendFollowUp={(body) => {
              sendCaregiverReply(order.id, question.id, body);
              toast.success(`Follow-up reply sent on Question ${question.questionNumber}.`);
            }}
          />
        ))}
      </div>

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
