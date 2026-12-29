'use client';

import {
  AlertCircle,
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  ChevronLeft,
  ChevronRight,
  DollarSign,
  FileText,
  History,
  Loader2,
  RotateCcw,
  Search,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import Link from 'next/link';
import { useMemo, useState } from 'react';

import {
  BACKEND_TO_UI_RESOURCE_TYPE,
  PARENT_RESOURCE_CATEGORY_DETAILS,
  type AdminResourceHistoryAccess,
  type AdminResourceHistoryPeriod,
  type ResourceType,
  useAdminParentResourceHistory,
} from '@/features/parent-resources';

const MONTHS = [
  { value: 1, label: 'January' },
  { value: 2, label: 'February' },
  { value: 3, label: 'March' },
  { value: 4, label: 'April' },
  { value: 5, label: 'May' },
  { value: 6, label: 'June' },
  { value: 7, label: 'July' },
  { value: 8, label: 'August' },
  { value: 9, label: 'September' },
  { value: 10, label: 'October' },
  { value: 11, label: 'November' },
  { value: 12, label: 'December' },
];

const RESOURCE_TYPE_OPTIONS: Array<{ value: '' | ResourceType; label: string }> = [
  { value: '', label: 'All Types' },
  { value: 'ARTICLE', label: 'Article' },
  { value: 'WORKSHEET', label: 'Worksheet' },
  { value: 'CHECKLIST', label: 'Checklist' },
  { value: 'PRINTABLE', label: 'Printable' },
  { value: 'GUIDE', label: 'Guide' },
  { value: 'TOOLKIT', label: 'Toolkit' },
  { value: 'BUNDLE', label: 'Bundle' },
  { value: 'PDF', label: 'PDF (Legacy)' },
];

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

export function ResourceHistoryPage() {
  const now = useMemo(() => new Date(), []);
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;

  const yearOptions = useMemo(() => {
    const years: number[] = [];
    for (let y = currentYear + 1; y >= 2024; y -= 1) {
      years.push(y);
    }
    return years;
  }, [currentYear]);

  const [period, setPeriod] = useState<AdminResourceHistoryPeriod>('all');
  const [selectedMonth, setSelectedMonth] = useState<number>(currentMonth);
  const [selectedYear, setSelectedYear] = useState<number>(currentYear);
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [access, setAccess] = useState<AdminResourceHistoryAccess>('all');
  const [category, setCategory] = useState<string>('');
  const [resourceType, setResourceType] = useState<'' | ResourceType>('');
  const [search, setSearch] = useState<string>('');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');
  const [page, setPage] = useState<number>(1);

  const limit = 20;

  const queryFilters = useMemo(
    () => ({
      period,
      ...(period === 'month' ? { month: selectedMonth, year: selectedYear } : {}),
      ...(period === 'year' ? { year: selectedYear } : {}),
      ...(period === 'custom' && startDate ? { startDate } : {}),
      ...(period === 'custom' && endDate ? { endDate } : {}),
      access,
      ...(category ? { category } : {}),
      ...(resourceType ? { resourceType } : {}),
      ...(search.trim() ? { search: search.trim() } : {}),
      sortOrder,
      page,
      limit,
    }),
    [
      access,
      category,
      endDate,
      page,
      period,
      resourceType,
      search,
      selectedMonth,
      selectedYear,
      sortOrder,
      startDate,
    ]
  );

  const hasCustomDateRangeError =
    period === 'custom' && Boolean(startDate) && Boolean(endDate) && startDate > endDate;

  const historyQuery = useAdminParentResourceHistory(queryFilters, {
    enabled: !hasCustomDateRangeError,
  });
  const items = historyQuery.data?.items ?? [];
  const summary = historyQuery.data?.summary;
  const meta = historyQuery.data?.meta;
  const totalPages = meta?.totalPages ?? 1;

  const hasActiveFilters =
    period !== 'all' ||
    access !== 'all' ||
    Boolean(category) ||
    Boolean(resourceType) ||
    Boolean(search.trim()) ||
    sortOrder !== 'desc';

  const handleResetFilters = () => {
    setPeriod('all');
    setSelectedMonth(currentMonth);
    setSelectedYear(currentYear);
    setStartDate('');
    setEndDate('');
    setAccess('all');
    setCategory('');
    setResourceType('');
    setSearch('');
    setSortOrder('desc');
    setPage(1);
  };

  return (
    <section className="mx-auto w-full min-w-0 max-w-383.5 space-y-6 pb-12 text-[#263238]">
      {/* Header */}
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="min-w-0">
          <Link
            href="/dashboard/admin/parent-resources"
            className="inline-flex items-center gap-1.5 font-manrope text-sm font-medium text-[#2f7d7e] hover:underline"
          >
            <ArrowLeft className="size-4" />
            <span>Back to Parent Resources</span>
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-2.5">
            <h1 className="font-nunito text-2xl font-semibold leading-8 tracking-[-0.4px] text-[#263238] sm:text-[32px] sm:leading-10">
              Claim &amp; Purchase History
            </h1>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#edf6f2] px-3 py-1 font-nunito text-xs font-semibold text-[#174a4d]">
              <History className="size-3.5 text-[#2f7d7e]" />
              Serial Log
            </span>
          </div>
          <p className="mt-1 max-w-2xl font-manrope text-sm leading-5.5 text-[#6b6b6b]">
            Track every free claim and paid purchase in serial order. Filter by month, year, custom
            date range, pricing type, category, or family.
          </p>
        </div>

        <Link
          href="/dashboard/admin/parent-resources"
          className="inline-flex h-10 w-full shrink-0 items-center justify-center gap-2 rounded-full border border-[#accbcb] bg-white px-4 font-nunito text-sm font-medium text-[#174a4d] transition-colors hover:bg-[#edf6f2] sm:w-auto"
        >
          <span>Manage Resources</span>
        </Link>
      </header>

      {/* Filtered Summary Cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <article className="flex min-h-28 items-center justify-between gap-3 rounded-2xl border border-[#e8ebe8] bg-white p-4 shadow-2xs sm:p-5">
          <div>
            <p className="font-nunito text-2xl font-bold text-[#263238]">
              {historyQuery.isLoading ? '...' : String(summary?.totalTransactions ?? 0)}
            </p>
            <p className="mt-1 font-manrope text-xs font-medium text-[#6c7787] sm:text-sm">
              Total Claims &amp; Buys
            </p>
          </div>
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#edf6f2] text-[#2f7d7e]">
            <History className="size-5" />
          </span>
        </article>

        <article className="flex min-h-28 items-center justify-between gap-3 rounded-2xl border border-[#e8ebe8] bg-white p-4 shadow-2xs sm:p-5">
          <div>
            <p className="font-nunito text-2xl font-bold text-[#a05a3a]">
              {historyQuery.isLoading ? '...' : String(summary?.paidPurchasesCount ?? 0)}
            </p>
            <p className="mt-1 font-manrope text-xs font-medium text-[#6c7787] sm:text-sm">
              Paid Purchases
            </p>
          </div>
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#fce9e2] text-[#a05a3a]">
            <ShoppingBag className="size-5" />
          </span>
        </article>

        <article className="flex min-h-28 items-center justify-between gap-3 rounded-2xl border border-[#e8ebe8] bg-white p-4 shadow-2xs sm:p-5">
          <div>
            <p className="font-nunito text-2xl font-bold text-[#2f7d7e]">
              {historyQuery.isLoading ? '...' : String(summary?.freeClaimsCount ?? 0)}
            </p>
            <p className="mt-1 font-manrope text-xs font-medium text-[#6c7787] sm:text-sm">
              Free Claims
            </p>
          </div>
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#e3f7ec] text-[#16643b]">
            <Sparkles className="size-5" />
          </span>
        </article>

        <article className="flex min-h-28 items-center justify-between gap-3 rounded-2xl border border-[#e8ebe8] bg-white p-4 shadow-2xs sm:p-5">
          <div>
            <p className="font-nunito text-2xl font-bold text-[#174a4d]">
              {historyQuery.isLoading ? '...' : `$${Number(summary?.totalIncome ?? 0).toFixed(2)}`}
            </p>
            <p className="mt-1 font-manrope text-xs font-medium text-[#6c7787] sm:text-sm">
              Filtered Income
            </p>
          </div>
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#edf6f2] text-[#174a4d]">
            <DollarSign className="size-5" />
          </span>
        </article>
      </div>

      {/* Advanced Filters Card */}
      <div className="space-y-4 rounded-2xl border border-[#e8ebe8] bg-white p-4 shadow-[0_2px_8px_rgba(23,74,77,0.04)] sm:p-5">
        {/* Time Period Tabs + Conditional Date Controls */}
        <div className="flex flex-col gap-3 border-b border-[#f1f4f2] pb-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 font-nunito text-xs font-bold uppercase tracking-wide text-[#607d8b]">
              <Calendar className="size-3.5 text-[#2f7d7e]" />
              Time Period:
            </span>
            {(
              [
                { value: 'all', label: 'All Time' },
                { value: 'month', label: 'By Month' },
                { value: 'year', label: 'By Year' },
                { value: 'custom', label: 'Custom Dates' },
              ] as const
            ).map((tab) => {
              const active = period === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => {
                    setPeriod(tab.value);
                    setPage(1);
                  }}
                  className={`rounded-full border px-3.5 py-1.5 font-nunito text-xs font-semibold transition-colors sm:text-sm cursor-pointer ${
                    active
                      ? 'border-[#2f7d7e] bg-[#2f7d7e] text-white'
                      : 'border-[#e7eceb] bg-[#f8faf9] text-[#515b60] hover:border-[#accbcb] hover:text-[#174a4d]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Dynamic Period Controls */}
          {period === 'month' && (
            <div className="grid grid-cols-2 gap-2.5 sm:flex sm:items-center">
              <select
                aria-label="Filter by month"
                value={selectedMonth}
                onChange={(e) => {
                  setSelectedMonth(Number(e.target.value));
                  setPage(1);
                }}
                className="h-10 rounded-xl border border-[#dce4e2] bg-[#f8faf9] px-3 font-manrope text-sm text-[#263238] outline-none focus:border-[#2f7d7e] focus:bg-white"
              >
                {MONTHS.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by year"
                value={selectedYear}
                onChange={(e) => {
                  setSelectedYear(Number(e.target.value));
                  setPage(1);
                }}
                className="h-10 rounded-xl border border-[#dce4e2] bg-[#f8faf9] px-3 font-manrope text-sm text-[#263238] outline-none focus:border-[#2f7d7e] focus:bg-white"
              >
                {yearOptions.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
          )}

          {period === 'year' && (
            <div>
              <select
                aria-label="Filter by year"
                value={selectedYear}
                onChange={(e) => {
                  setSelectedYear(Number(e.target.value));
                  setPage(1);
                }}
                className="h-10 w-full rounded-xl border border-[#dce4e2] bg-[#f8faf9] px-3 font-manrope text-sm text-[#263238] outline-none focus:border-[#2f7d7e] focus:bg-white sm:w-36"
              >
                {yearOptions.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
          )}

          {period === 'custom' && (
            <div className="grid grid-cols-1 gap-2.5 sm:flex sm:items-center">
              <label className="flex items-center gap-2 font-manrope text-xs text-[#607d8b]">
                <span>From</span>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => {
                    setStartDate(e.target.value);
                    setPage(1);
                  }}
                  className="h-10 flex-1 rounded-xl border border-[#dce4e2] bg-[#f8faf9] px-3 font-manrope text-sm text-[#263238] outline-none focus:border-[#2f7d7e] focus:bg-white"
                />
              </label>

              <label className="flex items-center gap-2 font-manrope text-xs text-[#607d8b]">
                <span>To</span>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => {
                    setEndDate(e.target.value);
                    setPage(1);
                  }}
                  className="h-10 flex-1 rounded-xl border border-[#dce4e2] bg-[#f8faf9] px-3 font-manrope text-sm text-[#263238] outline-none focus:border-[#2f7d7e] focus:bg-white"
                />
              </label>
            </div>
          )}
        </div>

        {hasCustomDateRangeError && (
          <div className="flex items-center gap-2 rounded-xl border border-[#f5c2c0] bg-[#fef2f2] px-3.5 py-2 font-manrope text-xs text-[#b24b4b]">
            <AlertCircle className="size-4 shrink-0" />
            <span>Start date cannot be later than end date.</span>
          </div>
        )}

        {/* Secondary Filters Row */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-[1.5fr_1fr_1fr_1fr_1fr_auto]">
          <div className="relative min-w-0 sm:col-span-2 xl:col-span-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#7d8488]" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search user name, email, resource, or Stripe ID..."
              aria-label="Search claims and purchases"
              className="h-10 w-full rounded-xl border border-[#dce4e2] bg-[#f8faf9] pl-9 pr-3 font-manrope text-sm text-[#263238] outline-none transition-colors placeholder:text-[#7d8488] focus:border-[#2f7d7e] focus:bg-white"
            />
          </div>

          <select
            aria-label="Filter by pricing type"
            value={access}
            onChange={(e) => {
              setAccess(e.target.value as AdminResourceHistoryAccess);
              setPage(1);
            }}
            className="h-10 w-full rounded-xl border border-[#dce4e2] bg-[#f8faf9] px-3 font-manrope text-sm text-[#263238] outline-none focus:border-[#2f7d7e] focus:bg-white"
          >
            <option value="all">Both (Free &amp; Paid)</option>
            <option value="free">Free Claims Only</option>
            <option value="paid">Paid Purchases Only</option>
          </select>

          <select
            aria-label="Filter by category"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            className="h-10 w-full rounded-xl border border-[#dce4e2] bg-[#f8faf9] px-3 font-manrope text-sm text-[#263238] outline-none focus:border-[#2f7d7e] focus:bg-white"
          >
            <option value="">All Categories</option>
            {PARENT_RESOURCE_CATEGORY_DETAILS.map((cat) => (
              <option key={cat.name} value={cat.name}>
                {cat.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by resource type"
            value={resourceType}
            onChange={(e) => {
              setResourceType(e.target.value as '' | ResourceType);
              setPage(1);
            }}
            className="h-10 w-full rounded-xl border border-[#dce4e2] bg-[#f8faf9] px-3 font-manrope text-sm text-[#263238] outline-none focus:border-[#2f7d7e] focus:bg-white"
          >
            {RESOURCE_TYPE_OPTIONS.map((opt) => (
              <option key={opt.value || 'all'} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Sort order"
            value={sortOrder}
            onChange={(e) => {
              setSortOrder(e.target.value as 'desc' | 'asc');
              setPage(1);
            }}
            className="h-10 w-full rounded-xl border border-[#dce4e2] bg-[#f8faf9] px-3 font-manrope text-sm text-[#263238] outline-none focus:border-[#2f7d7e] focus:bg-white"
          >
            <option value="desc">Newest First</option>
            <option value="asc">Oldest First</option>
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-[#dce4e2] bg-white px-3.5 font-nunito text-xs font-semibold text-[#515b60] transition-colors hover:border-[#2f7d7e] hover:text-[#174a4d] cursor-pointer"
            >
              <RotateCcw className="size-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Serial Records View */}
      <div className="overflow-hidden rounded-2xl border border-[#e7eceb] bg-white shadow-[0_4px_12px_rgba(0,0,0,0.06)]">
        {historyQuery.isLoading ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <Loader2 className="size-8 animate-spin text-[#2f7d7e]" />
            <p className="mt-3 font-manrope text-sm text-[#607d8b]">
              Loading claims &amp; purchase history...
            </p>
          </div>
        ) : historyQuery.isError ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <AlertCircle className="size-9 text-[#b24b4b]" />
            <h2 className="mt-3 font-nunito text-lg font-semibold text-[#263238]">
              Unable to load history
            </h2>
            <p className="mt-1 font-manrope text-sm text-[#607077]">
              Please adjust any invalid date filters or try again.
            </p>
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <History className="size-10 text-[#accbcb]" />
            <h2 className="mt-3 font-nunito text-lg font-semibold text-[#263238]">
              No claims or purchases match these filters
            </h2>
            <p className="mt-1 font-manrope text-sm text-[#607077]">
              Try changing the date period, access filter, or search term.
            </p>
          </div>
        ) : (
          <>
            {/* Mobile & Tablet Stacked Serial Cards */}
            <div className="divide-y divide-[#f1f4f2] lg:hidden">
              {items.map((item, idx) => {
                const serialNo = (page - 1) * limit + idx + 1;
                const isFreeClaim = item.amountPaid <= 0;
                const uiType =
                  BACKEND_TO_UI_RESOURCE_TYPE[item.resource.resourceType] ||
                  item.resource.resourceType;

                return (
                  <article key={item.id} className="space-y-3 p-4 sm:p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-[#edf6f2] px-2.5 py-0.5 font-nunito text-xs font-bold text-[#174a4d]">
                          #{serialNo}
                        </span>
                        <span className="font-manrope text-xs text-[#7d8488]">
                          {formatDateTime(item.createdAt)}
                        </span>
                      </div>

                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 font-manrope text-xs font-semibold ${
                          isFreeClaim
                            ? 'bg-[#e3f7ec] text-[#16643b]'
                            : 'bg-[#fce9e2] text-[#a05a3a]'
                        }`}
                      >
                        {isFreeClaim ? 'Free Claim' : `$${Number(item.amountPaid).toFixed(2)} Paid`}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <Link
                          href={`/dashboard/admin/parent-resources/${item.resource.id}`}
                          className="inline-flex items-center gap-1 font-nunito text-sm font-bold text-[#263238] hover:text-[#2f7d7e] hover:underline"
                        >
                          <span>{item.resource.title}</span>
                          <ArrowUpRight className="size-3.5 shrink-0" />
                        </Link>
                        <p className="mt-0.5 font-manrope text-xs text-[#607d8b]">
                          {item.resource.category} · {uiType}
                        </p>
                      </div>
                    </div>

                    <div className="rounded-xl bg-[#f8faf9] px-3.5 py-2.5">
                      <p className="font-nunito text-xs font-semibold text-[#263238]">
                        {item.user.name}
                      </p>
                      <p className="truncate font-manrope text-xs text-[#607d8b]">
                        {item.user.email}
                      </p>
                      {item.stripePaymentIntentId && (
                        <p className="mt-1 truncate font-mono text-[11px] text-[#7d8488]">
                          Ref: {item.stripePaymentIntentId}
                        </p>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Desktop Serial Table */}
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#e7eceb] bg-[#f4f8f6] font-manrope text-xs font-semibold uppercase tracking-wider text-[#607d8b]">
                    <th className="px-5 py-3.5">Serial</th>
                    <th className="px-5 py-3.5">User / Family</th>
                    <th className="px-5 py-3.5">Resource</th>
                    <th className="px-5 py-3.5">Type / Mode</th>
                    <th className="px-5 py-3.5">Amount</th>
                    <th className="px-5 py-3.5 text-right">Date &amp; Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f1f4f2]">
                  {items.map((item, idx) => {
                    const serialNo = (page - 1) * limit + idx + 1;
                    const isFreeClaim = item.amountPaid <= 0;
                    const uiType =
                      BACKEND_TO_UI_RESOURCE_TYPE[item.resource.resourceType] ||
                      item.resource.resourceType;

                    return (
                      <tr key={item.id} className="transition-colors hover:bg-[#fafcfb]">
                        <td className="px-5 py-4 align-top">
                          <span className="inline-flex rounded-full bg-[#edf6f2] px-2.5 py-0.5 font-nunito text-xs font-bold text-[#174a4d]">
                            #{serialNo}
                          </span>
                        </td>

                        <td className="px-5 py-4 align-top">
                          <p className="font-nunito text-sm font-semibold text-[#263238]">
                            {item.user.name}
                          </p>
                          <p className="font-manrope text-xs text-[#607d8b]">{item.user.email}</p>
                        </td>

                        <td className="max-w-sm px-5 py-4 align-top">
                          <div className="flex items-start gap-2.5">
                            <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#edf6f2] text-[#2f7d7e]">
                              <FileText className="size-4" />
                            </span>
                            <div className="min-w-0">
                              <Link
                                href={`/dashboard/admin/parent-resources/${item.resource.id}`}
                                className="inline-flex max-w-full items-center gap-1 font-nunito text-sm font-semibold text-[#263238] hover:text-[#2f7d7e] hover:underline"
                              >
                                <span className="truncate">{item.resource.title}</span>
                                <ArrowUpRight className="size-3.5 shrink-0" />
                              </Link>
                              <p className="truncate font-manrope text-xs text-[#607d8b]">
                                {item.resource.category} · {uiType}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4 align-top">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 font-manrope text-xs font-semibold ${
                              isFreeClaim
                                ? 'bg-[#e3f7ec] text-[#16643b]'
                                : 'bg-[#fce9e2] text-[#a05a3a]'
                            }`}
                          >
                            {isFreeClaim ? 'Free Claim' : 'Paid Purchase'}
                          </span>
                          {item.stripePaymentIntentId && (
                            <p className="mt-1 font-mono text-[11px] text-[#7d8488]">
                              {item.stripePaymentIntentId}
                            </p>
                          )}
                        </td>

                        <td className="px-5 py-4 align-top">
                          <span className="font-nunito text-sm font-bold text-[#174a4d]">
                            {isFreeClaim ? 'Free' : `$${Number(item.amountPaid).toFixed(2)}`}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-right align-top font-manrope text-xs text-[#607d8b]">
                          {formatDateTime(item.createdAt)}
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

      {/* Pagination */}
      {totalPages > 1 && (
        <nav
          aria-label="History pagination"
          className="flex flex-col items-center justify-between gap-3 border-t border-[#e7eceb] pt-4 sm:flex-row"
        >
          <p className="font-manrope text-xs text-[#607d8b]">
            Showing page <span className="font-semibold text-[#263238]">{page}</span> of{' '}
            <span className="font-semibold text-[#263238]">{totalPages}</span> (
            {meta?.total ?? items.length} total records)
          </p>

          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              aria-label="Previous page"
              className="flex size-9 items-center justify-center rounded-lg border border-[#e7eceb] text-[#263238] transition-colors hover:bg-[#e9f1ee] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={16} strokeWidth={1.8} />
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .slice(Math.max(0, page - 3), Math.min(totalPages, page + 2))
              .map((pg) => (
                <button
                  key={pg}
                  type="button"
                  aria-current={pg === page ? 'page' : undefined}
                  onClick={() => setPage(pg)}
                  className={`size-9 rounded-lg font-nunito text-xs font-semibold transition-colors ${
                    pg === page
                      ? 'bg-[#2f7d7e] text-white'
                      : 'border border-[#e7eceb] text-[#263238] hover:bg-[#e9f1ee]'
                  }`}
                >
                  {pg}
                </button>
              ))}

            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              aria-label="Next page"
              className="flex size-9 items-center justify-center rounded-lg border border-[#e7eceb] text-[#263238] transition-colors hover:bg-[#e9f1ee] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight size={16} strokeWidth={1.8} />
            </button>
          </div>
        </nav>
      )}
    </section>
  );
}
