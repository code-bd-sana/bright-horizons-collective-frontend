'use client';

import {
  CheckCircle2,
  ChevronDown,
  Clock,
  Eye,
  Inbox,
  MessageSquareMore,
  ReceiptText,
  Search,
  Sparkles,
} from 'lucide-react';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';

import type {
  AskOtOrderStatus,
  AskOtOrderSubmission,
} from '@/components/dashboard/admin/ask-an-ot/ask-an-ot-admin-data';
import { useAskOtAdminStore } from '@/components/dashboard/admin/ask-an-ot/use-ask-ot-admin-store';

function OrderStatusBadge({ status }: { status: AskOtOrderStatus }) {
  if (status === 'REPLIED') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EDF6F2] px-2.5 py-1 font-manrope text-xs font-semibold text-[#2E7D32]">
        <CheckCircle2 size={12} className="shrink-0" />
        Replied
      </span>
    );
  }
  if (status === 'IN_REVIEW') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] px-2.5 py-1 font-manrope text-xs font-semibold text-[#2563EB]">
        <Clock size={12} className="shrink-0" />
        In Review
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF7ED] px-2.5 py-1 font-manrope text-xs font-semibold text-[#EA7B33]">
      <Clock size={12} className="shrink-0" />
      Pending Reply
    </span>
  );
}

function formatPurchaseDate(dateStr: string): string {
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function FilterDropdown({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: Array<{ label: string; value: string }>;
  onChange: (value: string) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const close = (event: MouseEvent) => {
      if (!ref.current?.contains(event.target as Node)) setIsOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [isOpen]);

  const currentLabel = options.find((opt) => opt.value === value)?.label ?? label;

  return (
    <div ref={ref} className="relative shrink-0 w-full sm:w-44">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        onClick={() => setIsOpen((open) => !open)}
        className={`flex h-10 w-full items-center justify-between rounded-xl border px-3 font-manrope text-xs sm:text-sm font-medium transition-colors ${
          isOpen
            ? 'border-[#2F7D7E] bg-white text-[#0F1416]'
            : 'border-[#dce4e2] bg-[#F4F8F6] text-[#515B60] hover:border-[#ACCBCB]'
        }`}
      >
        <span className="truncate">{currentLabel}</span>
        <ChevronDown
          aria-hidden="true"
          className={`ml-2 size-4 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {isOpen && (
        <div
          role="listbox"
          className="absolute right-0 top-[calc(100%+6px)] z-30 w-full min-w-44 rounded-2xl border border-[#E8EBE8] bg-white p-1.5 shadow-[0_8px_20px_rgba(38,50,56,0.12)]"
        >
          {options.map((opt) => (
            <button
              key={opt.value}
              type="button"
              role="option"
              aria-selected={opt.value === value}
              onClick={() => {
                onChange(opt.value);
                setIsOpen(false);
              }}
              className={`flex w-full items-center rounded-xl px-3 py-2 text-left font-nunito text-xs sm:text-sm font-medium transition-colors ${
                opt.value === value
                  ? 'bg-[#EDF6F2] text-[#174A4D]'
                  : 'text-[#263238] hover:bg-[#F4F8F6]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function AskAnOtInboxPage() {
  const orders = useAskOtAdminStore((state) => state.orders);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [packageFilter, setPackageFilter] = useState<string>('ALL');

  const stats = useMemo(() => {
    const totalOrders = orders.length;
    const pendingCount = orders.filter((o) => o.status === 'PENDING_REPLY').length;
    const repliedCount = orders.filter((o) => o.status === 'REPLIED').length;
    const totalQuestions = orders.reduce((acc, o) => acc + o.questionCount, 0);
    return { totalOrders, pendingCount, repliedCount, totalQuestions };
  }, [orders]);

  const filteredOrders = useMemo<AskOtOrderSubmission[]>(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== 'ALL' && order.status !== statusFilter) return false;
      if (packageFilter !== 'ALL' && order.packageTitle !== packageFilter) return false;

      if (!q) return true;
      const haystack = [
        order.orderNumber,
        order.caregiverFirstName,
        order.email,
        order.stateOfResidence,
        order.childAgeRange,
        order.packageTitle,
        ...order.questions.map((item) => item.questionText),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [orders, packageFilter, searchQuery, statusFilter]);

  return (
    <section className="mx-auto w-full max-w-343.5 space-y-6 pb-10 text-[#263238]">
      {/* Header */}
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EDF6F2] px-3 py-1 font-nunito text-xs font-semibold text-[#174A4D]">
            <Sparkles className="size-3.5 text-[#2F7D7E]" />
            <span>Demo Inbox</span>
          </span>
          <h1 className="mt-2 font-nunito text-2xl font-semibold leading-8 tracking-[-0.16px] text-[#263238] sm:text-[32px] sm:leading-10">
            Ask an OT | Administrative inbox
          </h1>
          <p className="mt-1 max-w-2xl font-manrope text-sm leading-5.5 tracking-[-0.084px] text-[#515B60]">
            Manage questions and replies from the website. Connect each conversation to the order
            and relevant website content.
          </p>
        </div>
      </header>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#E8EBE8] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)] sm:p-5">
          <div className="flex items-center justify-between text-[#7D8488]">
            <span className="font-manrope text-xs font-medium">Total Purchases</span>
            <ReceiptText className="size-4 text-[#2F7D7E]" />
          </div>
          <p className="mt-2 font-nunito text-2xl font-bold text-[#263238]">{stats.totalOrders}</p>
        </div>

        <div className="rounded-2xl border border-[#E8EBE8] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)] sm:p-5">
          <div className="flex items-center justify-between text-[#7D8488]">
            <span className="font-manrope text-xs font-medium">Pending Reply</span>
            <Clock className="size-4 text-[#EA7B33]" />
          </div>
          <p className="mt-2 font-nunito text-2xl font-bold text-[#EA7B33]">{stats.pendingCount}</p>
        </div>

        <div className="rounded-2xl border border-[#E8EBE8] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)] sm:p-5">
          <div className="flex items-center justify-between text-[#7D8488]">
            <span className="font-manrope text-xs font-medium">Replied</span>
            <CheckCircle2 className="size-4 text-[#2E7D32]" />
          </div>
          <p className="mt-2 font-nunito text-2xl font-bold text-[#2E7D32]">{stats.repliedCount}</p>
        </div>

        <div className="rounded-2xl border border-[#E8EBE8] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)] sm:p-5">
          <div className="flex items-center justify-between text-[#7D8488]">
            <span className="font-manrope text-xs font-medium">Total Questions</span>
            <MessageSquareMore className="size-4 text-[#2F7D7E]" />
          </div>
          <p className="mt-2 font-nunito text-2xl font-bold text-[#174A4D]">
            {stats.totalQuestions}
          </p>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#E8EBE8] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)] sm:flex-row sm:items-center sm:justify-between">
        <div className="relative min-w-0 flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#7D8488]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search order #, caregiver, email, or question..."
            aria-label="Search Ask an OT orders"
            className="h-10 w-full rounded-xl border border-[#DCE4E2] bg-[#F8FAF9] pl-9 pr-3 font-manrope text-sm text-[#263238] outline-none transition-colors placeholder:text-[#7D8488] focus:border-[#2F7D7E] focus:bg-white"
          />
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <FilterDropdown
            label="All Statuses"
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { label: 'All Statuses', value: 'ALL' },
              { label: 'Pending Reply', value: 'PENDING_REPLY' },
              { label: 'In Review', value: 'IN_REVIEW' },
              { label: 'Replied', value: 'REPLIED' },
            ]}
          />
          <FilterDropdown
            label="All Packages"
            value={packageFilter}
            onChange={setPackageFilter}
            options={[
              { label: 'All Packages', value: 'ALL' },
              { label: 'First 2 questions', value: 'First 2 questions' },
              { label: '1 question', value: '1 question' },
              { label: '3 questions', value: '3 questions' },
              { label: '5 questions', value: '5 questions' },
            ]}
          />
        </div>
      </div>

      {/* Purchase-by-Purchase Orders List */}
      <div className="overflow-hidden rounded-2xl border border-[#E8EBE8] bg-white shadow-[0_1px_4px_rgba(23,74,77,0.04)]">
        {filteredOrders.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <Inbox className="size-10 text-[#ACCBCB]" />
            <h2 className="mt-3 font-nunito text-lg font-semibold text-[#263238]">
              No matching purchases found
            </h2>
            <p className="mt-1 font-manrope text-sm text-[#607077]">
              Try adjusting your search or status filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-215 border-collapse text-left">
              <thead>
                <tr className="border-b border-[#F1F4F2] bg-[#F9FBF9] font-manrope text-xs font-semibold uppercase tracking-wider text-[#7D8488]">
                  <th className="px-5 py-3.5">Order</th>
                  <th className="px-5 py-3.5">Caregiver &amp; Child</th>
                  <th className="px-5 py-3.5">Package</th>
                  <th className="px-5 py-3.5">Questions Preview</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F4F2]">
                {filteredOrders.map((order) => {
                  const totalMessages = order.questions.reduce(
                    (acc, q) => acc + q.messages.length,
                    0
                  );
                  const answeredQuestions = order.questions.filter((q) =>
                    q.messages.some((m) => m.senderRole === 'ADMIN')
                  ).length;
                  const recsCount = order.questions.reduce(
                    (acc, q) =>
                      acc + q.messages.reduce((mAcc, m) => mAcc + m.recommendations.length, 0),
                    0
                  );

                  return (
                    <tr key={order.id} className="group transition-colors hover:bg-[#F7FBF9]">
                      <td className="px-5 py-4 align-top">
                        <Link
                          href={`/dashboard/admin/ask-an-ot/${order.id}`}
                          className="font-nunito text-sm font-bold text-[#174A4D] hover:underline"
                        >
                          #{order.orderNumber}
                        </Link>
                        <p className="mt-0.5 font-manrope text-xs text-[#7D8488]">
                          {formatPurchaseDate(order.purchasedAt)}
                        </p>
                      </td>

                      <td className="px-5 py-4 align-top">
                        <p className="font-nunito text-sm font-semibold text-[#263238]">
                          {order.caregiverFirstName}
                        </p>
                        <p className="font-manrope text-xs text-[#607077]">{order.email}</p>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          <span className="rounded-full bg-[#EDF6F2] px-2 py-0.5 font-nunito text-[11px] font-medium text-[#174A4D]">
                            {order.childAgeRange}
                          </span>
                          <span className="rounded-full bg-[#F4F8F6] px-2 py-0.5 font-nunito text-[11px] font-medium text-[#515B60]">
                            {order.stateOfResidence}
                          </span>
                        </div>
                      </td>

                      <td className="px-5 py-4 align-top">
                        <p className="font-nunito text-sm font-semibold text-[#263238]">
                          {order.packageTitle}
                        </p>
                        <p className="mt-0.5 font-manrope text-xs font-semibold text-[#2F7D7E]">
                          ${order.amountPaid.toFixed(2)}
                        </p>
                      </td>

                      <td className="max-w-sm px-5 py-4 align-top">
                        <p className="line-clamp-2 font-manrope text-xs leading-5 text-[#515B60]">
                          {order.questions[0]?.questionText}
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-2 font-manrope text-[11px] text-[#7D8488]">
                          <span>
                            {answeredQuestions}/{order.questionCount} answered · {totalMessages}{' '}
                            {totalMessages === 1 ? 'reply' : 'replies'}
                          </span>
                          {recsCount > 0 && (
                            <span className="rounded-full bg-[#FCE9E3] px-2 py-0.5 font-semibold text-[#614840]">
                              {recsCount} {recsCount === 1 ? 'link' : 'links'}
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="px-5 py-4 align-top">
                        <OrderStatusBadge status={order.status} />
                      </td>

                      <td className="px-5 py-4 text-right align-top">
                        <Link
                          href={`/dashboard/admin/ask-an-ot/${order.id}`}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#ACCBCB] bg-white px-3.5 py-1.5 font-nunito text-xs font-semibold text-[#174A4D] transition-colors hover:border-[#2F7D7E] hover:bg-[#2F7D7E] hover:text-white"
                        >
                          <Eye className="size-3.5" />
                          <span>Open Thread</span>
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
