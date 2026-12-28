'use client';

import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  ReceiptText,
  ShieldCheck,
  User,
} from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { toast } from 'sonner';

import type { AskOtOrderStatus } from '@/components/dashboard/admin/ask-an-ot/ask-an-ot-admin-data';
import { AskOtQuestionCard } from '@/components/dashboard/admin/ask-an-ot/ask-an-ot-question-card';
import { RecommendationPickerModal } from '@/components/dashboard/admin/ask-an-ot/recommendation-picker-modal';
import { useAskOtAdminStore } from '@/components/dashboard/admin/ask-an-ot/use-ask-ot-admin-store';

function formatDateTime(value?: string): string {
  if (!value) return 'N/A';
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

const EMPTY_DRAFT = { body: '', recommendations: [] };

export function AskAnOtDetailPage({ orderId }: { orderId: string }) {
  const order = useAskOtAdminStore((state) => state.orders.find((o) => o.id === orderId));
  const drafts = useAskOtAdminStore((state) => state.drafts);
  const updateDraftBody = useAskOtAdminStore((state) => state.updateDraftBody);
  const toggleDraftRecommendation = useAskOtAdminStore((state) => state.toggleDraftRecommendation);
  const removeDraftRecommendation = useAskOtAdminStore((state) => state.removeDraftRecommendation);
  const sendQuestionReply = useAskOtAdminStore((state) => state.sendQuestionReply);
  const updateOrderStatus = useAskOtAdminStore((state) => state.updateOrderStatus);

  const [pickerQuestionId, setPickerQuestionId] = useState<string | null>(null);

  if (!order) {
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
            This Ask an OT purchase could not be found in the demo inbox.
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

  const activePickerQuestion = order.questions.find((q) => q.id === pickerQuestionId) ?? null;
  const activePickerDraft = activePickerQuestion
    ? (drafts[activePickerQuestion.id] ?? EMPTY_DRAFT)
    : EMPTY_DRAFT;

  const totalRepliesSent = order.questions.reduce(
    (sum, q) => sum + q.messages.filter((m) => m.senderRole === 'ADMIN').length,
    0
  );
  const totalRecommendations = order.questions.reduce(
    (sum, q) => sum + q.messages.reduce((mSum, m) => mSum + m.recommendations.length, 0),
    0
  );

  const handleStatusChange = (nextStatus: AskOtOrderStatus) => {
    updateOrderStatus(order.id, nextStatus);
    toast.success(`Order #${order.orderNumber} status updated.`);
  };

  return (
    <section className="mx-auto w-full max-w-343.5 space-y-6 pb-14 text-[#263238]">
      {/* Breadcrumb & Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <Link
            href="/dashboard/admin/ask-an-ot"
            className="inline-flex items-center gap-1.5 font-manrope text-sm font-medium text-[#2F7D7E] hover:underline"
          >
            <ArrowLeft className="size-4" />
            <span>Back to Ask an OT Inbox</span>
          </Link>

          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h1 className="font-nunito text-2xl font-bold text-[#263238] sm:text-[28px]">
              Order #{order.orderNumber} — {order.caregiverFirstName}
            </h1>

            {order.status === 'REPLIED' ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EDF6F2] px-3 py-1 font-manrope text-xs font-semibold text-[#2E7D32]">
                <CheckCircle2 className="size-3.5" />
                Replied
              </span>
            ) : order.status === 'IN_REVIEW' ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] px-3 py-1 font-manrope text-xs font-semibold text-[#2563EB]">
                <Clock className="size-3.5" />
                In Review
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF7ED] px-3 py-1 font-manrope text-xs font-semibold text-[#EA7B33]">
                <Clock className="size-3.5" />
                Pending Reply
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { value: 'PENDING_REPLY', label: 'Pending Reply' },
              { value: 'IN_REVIEW', label: 'In Review' },
              { value: 'REPLIED', label: 'Replied' },
            ] as const
          ).map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => handleStatusChange(item.value)}
              className={`rounded-full border px-3.5 py-1.5 font-nunito text-xs font-semibold transition-colors cursor-pointer ${
                order.status === item.value
                  ? 'border-[#2F7D7E] bg-[#2F7D7E] text-white'
                  : 'border-[#DCE4E2] bg-white text-[#515B60] hover:border-[#ACCBCB] hover:text-[#174A4D]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Connected Order & Client Intake Card */}
      <div className="grid gap-5 rounded-3xl border border-[#E8EBE8] bg-white p-5 shadow-[0_2px_8px_rgba(23,74,77,0.04)] sm:p-6 lg:grid-cols-[1.2fr_1fr]">
        {/* Left: Client & Child Intake */}
        <div className="space-y-4">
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
                {order.caregiverFirstName}
              </p>
            </div>

            <div className="rounded-2xl bg-[#F8FAF9] p-3.5">
              <span className="inline-flex items-center gap-1 font-manrope text-[11px] font-semibold uppercase tracking-wide text-[#7D8488]">
                <Mail className="size-3" /> Email Address
              </span>
              <p className="mt-0.5 truncate font-nunito text-sm font-semibold text-[#263238]">
                {order.email}
              </p>
            </div>

            <div className="rounded-2xl bg-[#F8FAF9] p-3.5">
              <span className="font-manrope text-[11px] font-semibold uppercase tracking-wide text-[#7D8488]">
                Child Age Range
              </span>
              <p className="mt-0.5 font-nunito text-sm font-semibold text-[#263238]">
                {order.childAgeRange}
              </p>
            </div>

            <div className="rounded-2xl bg-[#F8FAF9] p-3.5">
              <span className="inline-flex items-center gap-1 font-manrope text-[11px] font-semibold uppercase tracking-wide text-[#7D8488]">
                <MapPin className="size-3" /> State of Residence
              </span>
              <p className="mt-0.5 font-nunito text-sm font-semibold text-[#263238]">
                {order.stateOfResidence}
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
        <div className="flex flex-col justify-between rounded-2xl border border-[#DCEEEE] bg-[#F7FBF9] p-4 sm:p-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-nunito text-sm font-bold text-[#174A4D]">
                <ReceiptText className="size-4 text-[#2F7D7E]" />
                Connected Order
              </span>
              <span className="rounded-full bg-white px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#515B60] shadow-2xs">
                {order.stripeRef}
              </span>
            </div>

            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex items-center justify-between">
                <dt className="font-manrope text-[#607077]">Package</dt>
                <dd className="font-nunito font-bold text-[#263238]">{order.packageTitle}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="font-manrope text-[#607077]">Amount Paid</dt>
                <dd className="font-nunito font-bold text-[#174A4D]">
                  ${order.amountPaid.toFixed(2)}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="inline-flex items-center gap-1 font-manrope text-[#607077]">
                  <Calendar className="size-3.5" /> Purchased
                </dt>
                <dd className="font-manrope text-xs font-medium text-[#263238]">
                  {formatDateTime(order.purchasedAt)}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="font-manrope text-[#607077]">Total OT Replies Sent</dt>
                <dd className="font-nunito font-semibold text-[#263238]">{totalRepliesSent}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="font-manrope text-[#607077]">Website Links Inserted</dt>
                <dd className="font-nunito font-semibold text-[#2F7D7E]">{totalRecommendations}</dd>
              </div>
            </dl>
          </div>

          <div className="mt-4 flex items-center gap-2 border-t border-[#DCEEEE] pt-3 font-manrope text-xs text-[#174A4D]">
            <ShieldCheck className="size-4 shrink-0 text-[#2F7D7E]" />
            <span>Education-only terms &amp; privacy notice agreed</span>
          </div>
        </div>
      </div>

      {/* Threaded Questions & Unlimited Replies */}
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-nunito text-xl font-bold text-[#263238]">
            Questions &amp; Therapist Replies ({order.questions.length})
          </h2>
          <p className="font-manrope text-xs text-[#607077]">
            Send unlimited replies per question—caregivers can read and reply back within each
            question thread.
          </p>
        </div>

        {order.questions.map((question) => {
          const draft = drafts[question.id] ?? EMPTY_DRAFT;
          return (
            <AskOtQuestionCard
              key={question.id}
              question={question}
              caregiverFirstName={order.caregiverFirstName}
              draft={draft}
              onDraftBodyChange={(body) => updateDraftBody(question.id, body)}
              onOpenRecommendationPicker={() => setPickerQuestionId(question.id)}
              onRemoveDraftRecommendation={(recId) => removeDraftRecommendation(question.id, recId)}
              onSendReply={() => {
                sendQuestionReply(order.id, question.id);
                toast.success(`Reply added to Question ${question.questionNumber}.`);
              }}
            />
          );
        })}
      </div>

      <RecommendationPickerModal
        open={Boolean(activePickerQuestion)}
        questionNumber={activePickerQuestion?.questionNumber ?? 1}
        selectedRecommendations={activePickerDraft.recommendations}
        onToggleRecommendation={(rec) => {
          if (!activePickerQuestion) return;
          toggleDraftRecommendation(activePickerQuestion.id, rec);
        }}
        onClose={() => setPickerQuestionId(null)}
      />
    </section>
  );
}
