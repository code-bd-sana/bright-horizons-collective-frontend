'use client';

import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  MessageCircleQuestion,
  Plus,
  Search,
  Sparkles,
  Stethoscope,
} from 'lucide-react';
import Link from 'next/link';
import { useMemo, useState } from 'react';

import type { AskOtOrderSubmission } from '@/components/dashboard/admin/ask-an-ot/ask-an-ot-admin-data';
import { useAskOtAdminStore } from '@/components/dashboard/admin/ask-an-ot/use-ask-ot-admin-store';

type StatusFilter = 'ALL' | 'REPLIED' | 'WAITING';

function formatPurchaseDate(dateStr: string): string {
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function getOrderThreadSummary(order: AskOtOrderSubmission) {
  let adminReplies = 0;
  let userFollowUps = 0;
  let recommendations = 0;
  let answeredQuestions = 0;

  for (const q of order.questions) {
    const qAdminReplies = q.messages.filter((m) => m.senderRole === 'ADMIN');
    const qUserReplies = q.messages.filter((m) => m.senderRole === 'USER');
    adminReplies += qAdminReplies.length;
    userFollowUps += qUserReplies.length;
    if (qAdminReplies.length > 0) answeredQuestions += 1;
    for (const msg of q.messages) {
      recommendations += msg.recommendations.length;
    }
  }

  return {
    adminReplies,
    userFollowUps,
    recommendations,
    answeredQuestions,
    hasOtReply: adminReplies > 0,
  };
}

export function UserAskAnOtPage() {
  const orders = useAskOtAdminStore((state) => state.orders);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const metrics = useMemo(() => {
    const totalOrders = orders.length;
    let repliedOrders = 0;
    let awaitingOrders = 0;
    let totalRecommendations = 0;

    for (const order of orders) {
      const summary = getOrderThreadSummary(order);
      if (summary.hasOtReply && order.status === 'REPLIED') repliedOrders += 1;
      else awaitingOrders += 1;
      totalRecommendations += summary.recommendations;
    }

    return { totalOrders, repliedOrders, awaitingOrders, totalRecommendations };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((order) => {
      const summary = getOrderThreadSummary(order);
      if (statusFilter === 'REPLIED' && !summary.hasOtReply) return false;
      if (statusFilter === 'WAITING' && order.status === 'REPLIED') return false;

      if (!q) return true;
      const haystack = [
        order.orderNumber,
        order.packageTitle,
        order.childAgeRange,
        ...order.questions.map((item) => item.questionText),
        ...order.questions.flatMap((item) => item.messages.map((m) => m.body)),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [orders, searchQuery, statusFilter]);

  return (
    <div className="min-w-0 space-y-6 bg-(--explore-background) pb-12 2xl:px-2">
      {/* Header Card */}
      <header className="flex flex-col justify-between gap-4 rounded-3xl border border-[#E8EBE8] bg-white p-5 shadow-[0_2px_12px_rgba(23,74,77,0.04)] sm:flex-row sm:items-center sm:p-6">
        <div className="flex max-w-2xl flex-col gap-1.5">
          <div className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#EDF6F2] px-3 py-1 font-nunito text-xs font-semibold text-[#174A4D]">
            <Stethoscope className="size-3.5 text-[#2F7D7E]" />
            <span>Pediatric OT Q&amp;A</span>
          </div>
          <h1 className="font-nunito text-[26px] font-semibold leading-tight tracking-[-0.16px] text-[#263238] sm:text-[32px]">
            Ask an OT
          </h1>
          <p className="font-manrope text-sm leading-5.5 tracking-[-0.084px] text-[#515B60]">
            Read therapist responses and personalized website recommendations for your submitted
            questions, or send a follow-up anytime.
          </p>
        </div>

        <Link
          href="/ask-an-ot"
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-[#2F7D7E] px-5 font-nunito text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#174A4D]"
        >
          <Plus className="size-4" />
          <span>Ask New Questions</span>
          <ArrowUpRight className="size-4" />
        </Link>
      </header>

      {/* Summary Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#E8EBE8] bg-white p-4 shadow-[0_1px_4px_rgba(23,74,77,0.03)] sm:p-5">
          <span className="font-manrope text-xs font-medium text-[#7D8488]">Question Packages</span>
          <p className="mt-1.5 font-nunito text-2xl font-bold text-[#263238]">
            {metrics.totalOrders}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E8EBE8] bg-white p-4 shadow-[0_1px_4px_rgba(23,74,77,0.03)] sm:p-5">
          <span className="font-manrope text-xs font-medium text-[#7D8488]">OT Replied</span>
          <p className="mt-1.5 font-nunito text-2xl font-bold text-[#2E7D32]">
            {metrics.repliedOrders}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E8EBE8] bg-white p-4 shadow-[0_1px_4px_rgba(23,74,77,0.03)] sm:p-5">
          <span className="font-manrope text-xs font-medium text-[#7D8488]">Awaiting Reply</span>
          <p className="mt-1.5 font-nunito text-2xl font-bold text-[#EA7B33]">
            {metrics.awaitingOrders}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E8EBE8] bg-white p-4 shadow-[0_1px_4px_rgba(23,74,77,0.03)] sm:p-5">
          <span className="font-manrope text-xs font-medium text-[#7D8488]">
            OT Recommendations
          </span>
          <p className="mt-1.5 font-nunito text-2xl font-bold text-[#2F7D7E]">
            {metrics.totalRecommendations}
          </p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#E8EBE8] bg-white p-4 shadow-[0_1px_6px_rgba(23,74,77,0.03)] sm:flex-row sm:items-center sm:p-5">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { value: 'ALL', label: 'All Threads' },
              { value: 'REPLIED', label: 'Has OT Reply' },
              { value: 'WAITING', label: 'Awaiting OT' },
            ] as const
          ).map((item) => {
            const active = statusFilter === item.value;
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => setStatusFilter(item.value)}
                className={`rounded-full border px-3.5 py-1.5 font-nunito text-xs font-semibold transition-colors sm:text-sm cursor-pointer ${
                  active
                    ? 'border-[#2F7D7E] bg-[#2F7D7E] text-white'
                    : 'border-[#E8EBE8] bg-[#F8FAF9] text-[#515B60] hover:border-[#ACCBCB] hover:text-[#2F7D7E]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="relative min-w-0 sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#7D8488]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search questions or replies..."
            aria-label="Search Ask an OT threads"
            className="h-10 w-full rounded-xl border border-[#E7ECEB] bg-[#F8FAF9] pl-9 pr-3 font-manrope text-sm text-[#263238] outline-none transition-colors placeholder:text-[#7D8488] focus:border-[#2F7D7E] focus:bg-white"
          />
        </div>
      </div>

      {/* Threads List */}
      {filteredOrders.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#ACCBCB] bg-white px-6 py-16 text-center">
          <div className="flex size-16 items-center justify-center rounded-2xl bg-[#EDF6F2] text-[#2F7D7E]">
            <MessageCircleQuestion className="size-8" />
          </div>
          <h2 className="mt-5 font-nunito text-xl font-semibold text-[#263238]">
            No Ask an OT threads found
          </h2>
          <p className="mt-2 max-w-md font-manrope text-sm leading-relaxed text-[#607077]">
            Have a question about routines, sensory processing, picky eating, or play? Choose a
            question package to connect with a pediatric OT.
          </p>
          <Link
            href="/ask-an-ot"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#2F7D7E] px-6 py-3 font-nunito text-sm font-semibold text-white transition-colors hover:bg-[#174A4D]"
          >
            <Plus className="size-4" />
            <span>Ask an OT Now</span>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {filteredOrders.map((order) => {
            const summary = getOrderThreadSummary(order);
            const isComplete = order.status === 'REPLIED';

            return (
              <article
                key={order.id}
                className="group flex flex-col justify-between rounded-3xl border border-[#E8EBE8] bg-white p-5 shadow-[0_2px_12px_rgba(23,74,77,0.04)] transition-all hover:border-[#ACCBCB] hover:shadow-[0_10px_28px_rgba(23,74,77,0.09)] sm:p-6"
              >
                <div>
                  {/* Card Top Metadata */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-[#EDF6F2] px-3 py-1 font-nunito text-xs font-bold text-[#174A4D]">
                        Order #{order.orderNumber}
                      </span>
                      <span className="font-manrope text-xs text-[#7D8488]">
                        {formatPurchaseDate(order.purchasedAt)}
                      </span>
                    </div>

                    {isComplete ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#E3F7EC] px-3 py-1 font-manrope text-xs font-semibold text-[#16643B]">
                        <CheckCircle2 className="size-3.5" />
                        OT Replied
                      </span>
                    ) : summary.hasOtReply ? (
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

                  {/* Package & Child Details */}
                  <div className="mt-4 flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="font-nunito text-xl font-bold text-[#263238]">
                      {order.packageTitle}
                    </h2>
                    <span className="font-nunito text-base font-bold text-[#2F7D7E]">
                      ${order.amountPaid.toFixed(2)}
                    </span>
                  </div>

                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <span className="rounded-full bg-[#F4F8F6] px-2.5 py-0.5 font-nunito text-[11px] font-medium text-[#515B60]">
                      Child: {order.childAgeRange}
                    </span>
                    <span className="rounded-full bg-[#F4F8F6] px-2.5 py-0.5 font-nunito text-[11px] font-medium text-[#515B60]">
                      {order.stateOfResidence}
                    </span>
                  </div>

                  {/* Question Snippets */}
                  <div className="mt-4 space-y-2 border-t border-[#F1F4F2] pt-4">
                    {order.questions.slice(0, 2).map((q) => {
                      const hasReply = q.messages.some((m) => m.senderRole === 'ADMIN');
                      return (
                        <div key={q.id} className="rounded-2xl bg-[#F9FBF9] px-3.5 py-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-nunito text-[11px] font-bold text-[#174A4D]">
                              Question {q.questionNumber}
                            </span>
                            <span
                              className={`font-manrope text-[10px] font-semibold ${
                                hasReply ? 'text-[#2E7D32]' : 'text-[#EA7B33]'
                              }`}
                            >
                              {hasReply ? 'Replied' : 'Pending'}
                            </span>
                          </div>
                          <p className="mt-0.5 line-clamp-2 font-manrope text-xs leading-4.5 text-[#515B60]">
                            {q.questionText}
                          </p>
                        </div>
                      );
                    })}
                    {order.questions.length > 2 && (
                      <p className="px-1 font-manrope text-xs text-[#7D8488]">
                        +{order.questions.length - 2} more{' '}
                        {order.questions.length - 2 === 1 ? 'question' : 'questions'} in this
                        package
                      </p>
                    )}
                  </div>
                </div>

                {/* Footer */}
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#F1F4F2] pt-4">
                  <div className="flex flex-wrap items-center gap-2 font-manrope text-xs text-[#607077]">
                    <span>
                      {summary.answeredQuestions}/{order.questionCount} answered
                    </span>
                    {summary.recommendations > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#FCE9E3] px-2.5 py-0.5 font-semibold text-[#614840]">
                        <Sparkles className="size-3" />
                        {summary.recommendations}{' '}
                        {summary.recommendations === 1 ? 'recommendation' : 'recommendations'}
                      </span>
                    )}
                  </div>

                  <Link
                    href={`/dashboard/ask-an-ot/${order.id}`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#EDF6F2] px-4 py-2 font-nunito text-xs font-semibold text-[#174A4D] transition-colors hover:bg-[#2F7D7E] hover:text-white"
                  >
                    <span>Open Conversation</span>
                    <ArrowRight className="size-3.5" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
