'use client';

import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  Clock,
  Eye,
  Inbox,
  Loader2,
  MessageSquareMore,
  ReceiptText,
  Search,
  Settings2,
  Stethoscope,
} from 'lucide-react';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';

import {
  ASK_OT_ORDER_STATUS_META,
  formatAskOtDate,
} from '@/components/dashboard/admin/ask-an-ot/ask-an-ot-ui';
import {
  type AskOtOrderStatus,
  type AskOtPackageCode,
  useAdminAskOtOrders,
  useAdminAskOtPackages,
} from '@/features/ask-an-ot';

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
    <div ref={ref} className="relative w-full shrink-0 sm:w-44 md:w-48">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        onClick={() => setIsOpen((open) => !open)}
        className={`flex h-10 w-full items-center justify-between rounded-xl border px-3 font-manrope text-xs font-medium transition-colors sm:text-sm ${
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
          className="absolute left-0 right-0 top-[calc(100%+6px)] z-30 w-full min-w-44 rounded-2xl border border-[#E8EBE8] bg-white p-1.5 shadow-[0_8px_20px_rgba(38,50,56,0.12)] sm:left-auto"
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
              className={`flex w-full items-center rounded-xl px-3 py-2 text-left font-nunito text-xs font-medium transition-colors sm:text-sm ${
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
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [packageFilter, setPackageFilter] = useState<string>('ALL');

  const ordersQuery = useAdminAskOtOrders({
    status: statusFilter !== 'ALL' ? (statusFilter as AskOtOrderStatus) : undefined,
    packageCode: packageFilter !== 'ALL' ? (packageFilter as AskOtPackageCode) : undefined,
    search: searchQuery.trim() || undefined,
    limit: 50,
  });
  const packagesQuery = useAdminAskOtPackages();

  const packageFilterOptions = useMemo(() => {
    const items = packagesQuery.data ?? [];
    if (items.length === 0) {
      return [
        { label: 'All Packages', value: 'ALL' },
        { label: 'First 2 questions ($1.99)', value: 'INTRO_2' },
        { label: '1 question ($4.99)', value: 'SINGLE_1' },
        { label: '3 questions ($9.99)', value: 'BUNDLE_3' },
        { label: '5 questions ($14.99)', value: 'BUNDLE_5' },
      ];
    }
    return [
      { label: 'All Packages', value: 'ALL' },
      ...items.map((pkg) => ({
        label: `${pkg.title} ($${Number(pkg.priceUsd).toFixed(2)})`,
        value: pkg.code,
      })),
    ];
  }, [packagesQuery.data]);

  const orders = useMemo(() => ordersQuery.data?.items ?? [], [ordersQuery.data?.items]);
  const statusCounts = ordersQuery.data?.statusCounts;
  const fallbackTotal = ordersQuery.data?.meta.total ?? orders.length;

  const stats = useMemo(() => {
    const totalOrders = statusCounts
      ? Object.values(statusCounts).reduce((sum, count) => sum + count, 0)
      : fallbackTotal;
    const pendingCount = statusCounts?.PENDING_REPLY ?? 0;
    const repliedCount = statusCounts?.REPLIED ?? 0;
    const inReviewCount = statusCounts?.IN_REVIEW ?? 0;
    return { totalOrders, pendingCount, repliedCount, inReviewCount };
  }, [fallbackTotal, statusCounts]);

  return (
    <section className="mx-auto w-full min-w-0 max-w-343.5 space-y-5 pb-10 text-[#263238] sm:space-y-6">
      {/* Header */}
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="min-w-0">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EDF6F2] px-3 py-1 font-nunito text-xs font-semibold text-[#174A4D]">
            <Stethoscope className="size-3.5 text-[#2F7D7E]" />
            <span>Administrative Q&amp;A</span>
          </span>
          <h1 className="mt-2 font-nunito text-2xl font-semibold leading-8 tracking-[-0.16px] text-[#263238] sm:text-[32px] sm:leading-10">
            Ask an OT | Administrative inbox
          </h1>
          <p className="mt-1 max-w-2xl font-manrope text-sm leading-5.5 tracking-[-0.084px] text-[#515B60]">
            Manage questions and replies from the website. Connect each conversation to the order
            and relevant website content.
          </p>
        </div>

        <Link
          href="/dashboard/admin/ask-an-ot/manage-packages"
          className="inline-flex h-11 w-full shrink-0 items-center justify-center gap-2 rounded-full bg-[#2F7D7E] px-5 font-nunito text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#174A4D] sm:w-auto"
        >
          <Settings2 className="size-4" />
          <span>Manage Question Packages</span>
        </Link>
      </header>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#E8EBE8] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)] sm:p-5">
          <div className="flex items-center justify-between text-[#7D8488]">
            <span className="font-manrope text-xs font-medium">Paid Orders</span>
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
            <span className="font-manrope text-xs font-medium">In Review</span>
            <MessageSquareMore className="size-4 text-[#2563EB]" />
          </div>
          <p className="mt-2 font-nunito text-2xl font-bold text-[#2563EB]">
            {stats.inReviewCount}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E8EBE8] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)] sm:p-5">
          <div className="flex items-center justify-between text-[#7D8488]">
            <span className="font-manrope text-xs font-medium">Replied</span>
            <CheckCircle2 className="size-4 text-[#2E7D32]" />
          </div>
          <p className="mt-2 font-nunito text-2xl font-bold text-[#2E7D32]">{stats.repliedCount}</p>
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
              { label: 'Closed', value: 'CLOSED' },
              { label: 'Intake Pending', value: 'AWAITING_SUBMISSION' },
            ]}
          />
          <FilterDropdown
            label="All Packages"
            value={packageFilter}
            onChange={setPackageFilter}
            options={packageFilterOptions}
          />
        </div>
      </div>

      {/* Purchase-by-Purchase Orders List */}
      <div className="overflow-hidden rounded-2xl border border-[#E8EBE8] bg-white shadow-[0_1px_4px_rgba(23,74,77,0.04)]">
        {ordersQuery.isLoading ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <Loader2 className="size-8 animate-spin text-[#2F7D7E]" />
            <p className="mt-3 font-manrope text-sm text-[#607077]">Loading Ask an OT orders...</p>
          </div>
        ) : ordersQuery.isError ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <AlertCircle className="size-9 text-[#B24B4B]" />
            <h2 className="mt-3 font-nunito text-lg font-semibold text-[#263238]">
              Unable to load admin inbox
            </h2>
            <p className="mt-1 font-manrope text-sm text-[#607077]">
              Verify your admin session and try again.
            </p>
          </div>
        ) : orders.length === 0 ? (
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
          <>
            {/* Mobile & Tablet Stacked Cards */}
            <div className="divide-y divide-[#F1F4F2] lg:hidden">
              {orders.map((order) => {
                const { quotaSummary } = order;
                const statusMeta = ASK_OT_ORDER_STATUS_META[order.status];
                const totalMessages =
                  quotaSummary.totalAdminReplies + quotaSummary.totalUserFollowUps;
                const hasSavedDraft = order.questions.some((q) => Boolean(q.draft));

                return (
                  <article key={order.id} className="space-y-3.5 p-4 sm:p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={`/dashboard/admin/ask-an-ot/${order.id}`}
                          className="font-nunito text-sm font-bold text-[#174A4D] hover:underline"
                        >
                          #{order.orderNumber}
                        </Link>
                        <span className="font-manrope text-xs text-[#7D8488]">
                          {formatAskOtDate(order.submittedAt || order.createdAt)}
                        </span>
                      </div>

                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-1 font-manrope text-xs font-semibold ${statusMeta.badgeClass}`}
                      >
                        {statusMeta.label}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <p className="font-nunito text-sm font-semibold text-[#263238]">
                          {order.caregiverFirstName || order.user?.name || 'Caregiver'}
                        </p>
                        <p className="truncate font-manrope text-xs text-[#607077]">
                          {order.contactEmail || order.user?.email || 'No email'}
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="font-nunito text-sm font-semibold text-[#263238]">
                          {order.packageTitle}
                        </p>
                        <p className="font-manrope text-xs font-semibold text-[#2F7D7E]">
                          ${Number(order.amountPaid).toFixed(2)}
                        </p>
                      </div>
                    </div>

                    {(order.childAgeRange || order.stateOfResidence) && (
                      <div className="flex flex-wrap gap-1.5">
                        {order.childAgeRange && (
                          <span className="rounded-full bg-[#EDF6F2] px-2.5 py-0.5 font-nunito text-[11px] font-medium text-[#174A4D]">
                            {order.childAgeRange}
                          </span>
                        )}
                        {order.stateOfResidence && (
                          <span className="rounded-full bg-[#F4F8F6] px-2.5 py-0.5 font-nunito text-[11px] font-medium text-[#515B60]">
                            {order.stateOfResidence}
                          </span>
                        )}
                      </div>
                    )}

                    <div className="rounded-2xl bg-[#F9FBF9] p-3">
                      <p className="line-clamp-2 font-manrope text-xs leading-5 text-[#515B60]">
                        {order.questions[0]?.questionText || 'Awaiting parent form submission.'}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-2 font-manrope text-[11px] text-[#7D8488]">
                        <span>
                          {quotaSummary.answeredCount}/{quotaSummary.purchasedCount} answered ·{' '}
                          {totalMessages} {totalMessages === 1 ? 'reply' : 'replies'}
                        </span>
                        {hasSavedDraft && (
                          <span className="rounded-full bg-[#EFF6FF] px-2 py-0.5 font-semibold text-[#2563EB]">
                            Draft saved
                          </span>
                        )}
                        {quotaSummary.totalRecommendations > 0 && (
                          <span className="rounded-full bg-[#FCE9E3] px-2 py-0.5 font-semibold text-[#614840]">
                            {quotaSummary.totalRecommendations}{' '}
                            {quotaSummary.totalRecommendations === 1 ? 'link' : 'links'}
                          </span>
                        )}
                      </div>
                    </div>

                    <Link
                      href={`/dashboard/admin/ask-an-ot/${order.id}`}
                      className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full border border-[#ACCBCB] bg-white px-4 font-nunito text-xs font-semibold text-[#174A4D] transition-colors hover:border-[#2F7D7E] hover:bg-[#2F7D7E] hover:text-white"
                    >
                      <Eye className="size-3.5" />
                      <span>Open Thread</span>
                    </Link>
                  </article>
                );
              })}
            </div>

            {/* Desktop Table */}
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full border-collapse text-left">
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
                  {orders.map((order) => {
                    const { quotaSummary } = order;
                    const statusMeta = ASK_OT_ORDER_STATUS_META[order.status];
                    const totalMessages =
                      quotaSummary.totalAdminReplies + quotaSummary.totalUserFollowUps;
                    const hasSavedDraft = order.questions.some((q) => Boolean(q.draft));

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
                            {formatAskOtDate(order.submittedAt || order.createdAt)}
                          </p>
                        </td>

                        <td className="px-5 py-4 align-top">
                          <p className="font-nunito text-sm font-semibold text-[#263238]">
                            {order.caregiverFirstName || order.user?.name || 'Caregiver'}
                          </p>
                          <p className="font-manrope text-xs text-[#607077]">
                            {order.contactEmail || order.user?.email || 'No email'}
                          </p>
                          <div className="mt-1.5 flex flex-wrap gap-1.5">
                            {order.childAgeRange && (
                              <span className="rounded-full bg-[#EDF6F2] px-2 py-0.5 font-nunito text-[11px] font-medium text-[#174A4D]">
                                {order.childAgeRange}
                              </span>
                            )}
                            {order.stateOfResidence && (
                              <span className="rounded-full bg-[#F4F8F6] px-2 py-0.5 font-nunito text-[11px] font-medium text-[#515B60]">
                                {order.stateOfResidence}
                              </span>
                            )}
                          </div>
                        </td>

                        <td className="px-5 py-4 align-top">
                          <p className="font-nunito text-sm font-semibold text-[#263238]">
                            {order.packageTitle}
                          </p>
                          <p className="mt-0.5 font-manrope text-xs font-semibold text-[#2F7D7E]">
                            ${Number(order.amountPaid).toFixed(2)}
                          </p>
                        </td>

                        <td className="max-w-sm px-5 py-4 align-top">
                          <p className="line-clamp-2 font-manrope text-xs leading-5 text-[#515B60]">
                            {order.questions[0]?.questionText || 'Awaiting parent form submission.'}
                          </p>
                          <div className="mt-1.5 flex flex-wrap items-center gap-2 font-manrope text-[11px] text-[#7D8488]">
                            <span>
                              {quotaSummary.answeredCount}/{quotaSummary.purchasedCount} answered ·{' '}
                              {totalMessages} {totalMessages === 1 ? 'reply' : 'replies'}
                            </span>
                            {hasSavedDraft && (
                              <span className="rounded-full bg-[#EFF6FF] px-2 py-0.5 font-semibold text-[#2563EB]">
                                Draft saved
                              </span>
                            )}
                            {quotaSummary.totalRecommendations > 0 && (
                              <span className="rounded-full bg-[#FCE9E3] px-2 py-0.5 font-semibold text-[#614840]">
                                {quotaSummary.totalRecommendations}{' '}
                                {quotaSummary.totalRecommendations === 1 ? 'link' : 'links'}
                              </span>
                            )}
                          </div>
                        </td>

                        <td className="px-5 py-4 align-top">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-manrope text-xs font-semibold ${statusMeta.badgeClass}`}
                          >
                            {statusMeta.label}
                          </span>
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
          </>
        )}
      </div>
    </section>
  );
}
