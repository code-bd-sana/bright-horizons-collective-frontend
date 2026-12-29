'use client';

import {
  AlertCircle,
  ArrowLeft,
  ArrowUpRight,
  Check,
  Eye,
  EyeOff,
  Loader2,
  Package,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';

import {
  AskOtPackageModal,
  type AskOtPackageFormValues,
} from '@/components/dashboard/admin/ask-an-ot/ask-ot-package-modal';
import {
  type AskOtAdminPackage,
  useAdminAskOtPackages,
  useCreateAdminAskOtPackage,
  useDeleteAdminAskOtPackage,
  useUpdateAdminAskOtPackage,
} from '@/features/ask-an-ot';
import { ApiError } from '@/services/api/client/api-error';

export function ManageAskOtPackagesPage() {
  const packagesQuery = useAdminAskOtPackages();
  const createMutation = useCreateAdminAskOtPackage();
  const updateMutation = useUpdateAdminAskOtPackage();
  const deleteMutation = useDeleteAdminAskOtPackage();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingPackage, setEditingPackage] = useState<AskOtAdminPackage | null>(null);
  const [deletingPackage, setDeletingPackage] = useState<AskOtAdminPackage | null>(null);

  const packages = useMemo(() => packagesQuery.data ?? [], [packagesQuery.data]);

  const stats = useMemo(() => {
    const total = packages.length;
    const active = packages.filter((p) => p.isActive).length;
    const hidden = total - active;
    const linkedOrders = packages.reduce((sum, p) => sum + (p.orderCount ?? 0), 0);
    return { total, active, hidden, linkedOrders };
  }, [packages]);

  const nextSortOrder = useMemo(
    () => (packages.length === 0 ? 0 : Math.max(...packages.map((pkg) => pkg.sortOrder)) + 1),
    [packages]
  );

  const handleOpenCreate = () => {
    setEditingPackage(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (pkg: AskOtAdminPackage) => {
    setEditingPackage(pkg);
    setModalOpen(true);
  };

  const handleSaveModal = async (values: AskOtPackageFormValues) => {
    const cleanedHighlights = values.highlights.map((h) => h.trim()).filter(Boolean);
    const trimmedBadge = values.badge.trim();

    try {
      if (editingPackage) {
        await updateMutation.mutateAsync({
          packageId: editingPackage.id,
          title: values.title.trim(),
          subtitle: values.subtitle.trim(),
          questionCount: values.questionCount,
          priceUsd: Number(values.priceUsd.toFixed(2)),
          perQuestionText: values.perQuestionText.trim() || null,
          badge: trimmedBadge || null,
          badgeTone: values.badgeTone || null,
          introOnlyOncePerCustomer: values.introOnlyOncePerCustomer,
          highlights: cleanedHighlights,
          sortOrder: values.sortOrder,
          isActive: values.isActive,
        });
        toast.success(`Updated "${values.title.trim()}".`);
      } else {
        await createMutation.mutateAsync({
          ...(values.code?.trim() ? { code: values.code.trim().toUpperCase() } : {}),
          title: values.title.trim(),
          subtitle: values.subtitle.trim(),
          questionCount: values.questionCount,
          priceUsd: Number(values.priceUsd.toFixed(2)),
          ...(values.perQuestionText.trim()
            ? { perQuestionText: values.perQuestionText.trim() }
            : {}),
          ...(trimmedBadge ? { badge: trimmedBadge } : {}),
          ...(values.badgeTone ? { badgeTone: values.badgeTone } : {}),
          introOnlyOncePerCustomer: values.introOnlyOncePerCustomer,
          highlights: cleanedHighlights,
          sortOrder: values.sortOrder,
          isActive: values.isActive,
        });
        toast.success(`Added "${values.title.trim()}" to Ask an OT packages.`);
      }
      setModalOpen(false);
      setEditingPackage(null);
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'Unable to save package.');
    }
  };

  const handleToggleActive = async (pkg: AskOtAdminPackage) => {
    try {
      await updateMutation.mutateAsync({
        packageId: pkg.id,
        isActive: !pkg.isActive,
      });
      toast.success(
        pkg.isActive ? `"${pkg.title}" hidden from /ask-an-ot.` : `"${pkg.title}" is now visible.`
      );
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'Unable to update visibility.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingPackage) return;
    try {
      await deleteMutation.mutateAsync(deletingPackage.id);
      toast.success(`Deleted "${deletingPackage.title}".`);
      setDeletingPackage(null);
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'Unable to delete package.');
    }
  };

  return (
    <section className="mx-auto w-full min-w-0 max-w-343.5 space-y-5 pb-14 text-[#263238] sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div className="min-w-0">
          <Link
            href="/dashboard/admin/ask-an-ot"
            className="inline-flex items-center gap-1.5 font-manrope text-sm font-medium text-[#2F7D7E] hover:underline"
          >
            <ArrowLeft className="size-4" />
            <span>Back to Ask an OT Inbox</span>
          </Link>
          <h1 className="mt-2 font-nunito text-2xl font-semibold leading-8 tracking-[-0.16px] text-[#263238] sm:text-[32px] sm:leading-10">
            Manage Question Packages
          </h1>
          <p className="mt-1 max-w-2xl font-manrope text-sm leading-5.5 text-[#515B60]">
            Add, edit, reorder, hide, or remove the question offers shown on the public{' '}
            <span className="font-semibold text-[#174A4D]">/ask-an-ot</span> page.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:flex sm:flex-wrap sm:items-center">
          <Link
            href="/ask-an-ot"
            target="_blank"
            className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-full border border-[#ACCBCB] bg-white px-4 font-nunito text-sm font-semibold text-[#174A4D] transition-colors hover:bg-[#EDF6F2] sm:w-auto"
          >
            <span>Preview /ask-an-ot</span>
            <ArrowUpRight className="size-4" />
          </Link>

          <button
            type="button"
            onClick={handleOpenCreate}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#2F7D7E] px-5 font-nunito text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#174A4D] sm:w-auto cursor-pointer"
          >
            <Plus className="size-4" />
            <span>Add Question Package</span>
          </button>
        </div>
      </div>

      {/* Summary Bar */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#E8EBE8] bg-white p-4 shadow-2xs sm:p-5">
          <span className="font-manrope text-xs font-medium text-[#7D8488]">Total Packages</span>
          <p className="mt-1.5 font-nunito text-2xl font-bold text-[#263238]">{stats.total}</p>
        </div>
        <div className="rounded-2xl border border-[#E8EBE8] bg-white p-4 shadow-2xs sm:p-5">
          <span className="font-manrope text-xs font-medium text-[#7D8488]">Active on Website</span>
          <p className="mt-1.5 font-nunito text-2xl font-bold text-[#2E7D32]">{stats.active}</p>
        </div>
        <div className="rounded-2xl border border-[#E8EBE8] bg-white p-4 shadow-2xs sm:p-5">
          <span className="font-manrope text-xs font-medium text-[#7D8488]">Hidden Offers</span>
          <p className="mt-1.5 font-nunito text-2xl font-bold text-[#607077]">{stats.hidden}</p>
        </div>
        <div className="rounded-2xl border border-[#E8EBE8] bg-white p-4 shadow-2xs sm:p-5">
          <span className="font-manrope text-xs font-medium text-[#7D8488]">Linked Orders</span>
          <p className="mt-1.5 font-nunito text-2xl font-bold text-[#174A4D]">
            {stats.linkedOrders}
          </p>
        </div>
      </div>

      {/* Packages Grid */}
      {packagesQuery.isLoading ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-[#E8EBE8] bg-white px-6 py-16 text-center">
          <Loader2 className="size-8 animate-spin text-[#2F7D7E]" />
          <p className="mt-3 font-manrope text-sm text-[#607077]">Loading packages...</p>
        </div>
      ) : packagesQuery.isError ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-[#F5C2C0] bg-white px-6 py-14 text-center">
          <AlertCircle className="size-8 text-[#B24B4B]" />
          <h2 className="mt-3 font-nunito text-lg font-semibold text-[#263238]">
            Unable to load Ask an OT packages
          </h2>
          <p className="mt-1 font-manrope text-sm text-[#607077]">
            {packagesQuery.error instanceof ApiError
              ? packagesQuery.error.message
              : 'Please refresh and try again.'}
          </p>
        </div>
      ) : packages.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#ACCBCB] bg-white px-6 py-16 text-center">
          <div className="flex size-16 items-center justify-center rounded-2xl bg-[#EDF6F2] text-[#2F7D7E]">
            <Package className="size-8" />
          </div>
          <h2 className="mt-4 font-nunito text-xl font-semibold text-[#263238]">
            No question packages configured yet
          </h2>
          <p className="mt-1.5 max-w-md font-manrope text-sm text-[#607077]">
            Create your first Ask an OT question offer to display pricing options on /ask-an-ot.
          </p>
          <button
            type="button"
            onClick={handleOpenCreate}
            className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-[#2F7D7E] px-6 font-nunito text-sm font-semibold text-white hover:bg-[#174A4D] cursor-pointer"
          >
            <Plus className="size-4" />
            <span>Add Question Package</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {packages.map((pkg) => (
            <article
              key={pkg.id}
              className={`flex flex-col justify-between rounded-3xl border bg-white p-6 shadow-[0_2px_12px_rgba(23,74,77,0.04)] transition-colors ${
                pkg.isActive ? 'border-[#E8EBE8]' : 'border-dashed border-[#CBD5D1] bg-[#FAFAFA]'
              }`}
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    {pkg.badge && (
                      <span
                        className={`rounded-full px-3 py-1 font-nunito text-[11px] font-bold ${
                          pkg.badgeTone === 'intro'
                            ? 'bg-[#FCE9E3] text-[#614840]'
                            : 'bg-[#E3F7EC] text-[#16643B]'
                        }`}
                      >
                        {pkg.badge}
                      </span>
                    )}
                    <span
                      className={`rounded-full px-2.5 py-1 font-manrope text-[11px] font-semibold ${
                        pkg.isActive ? 'bg-[#EDF6F2] text-[#2E7D32]' : 'bg-[#F1F4F2] text-[#607077]'
                      }`}
                    >
                      {pkg.isActive ? 'Visible on Website' : 'Hidden'}
                    </span>
                    {pkg.introOnlyOncePerCustomer && (
                      <span className="rounded-full bg-[#FFF7ED] px-2.5 py-1 font-manrope text-[11px] font-semibold text-[#C2410C]">
                        Once per customer
                      </span>
                    )}
                  </div>

                  <span className="font-mono text-xs text-[#7D8488]">
                    Order #{pkg.sortOrder} · {pkg.code}
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap items-baseline justify-between gap-3">
                  <div>
                    <h2 className="font-nunito text-xl font-bold text-[#263238]">{pkg.title}</h2>
                    <p className="mt-0.5 font-manrope text-sm text-[#607077]">{pkg.subtitle}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-nunito text-2xl font-extrabold text-[#174A4D]">
                      ${Number(pkg.priceUsd).toFixed(2)}
                    </p>
                    <p className="font-manrope text-xs text-[#7D8488]">{pkg.perQuestionText}</p>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-2 text-xs">
                  <span className="rounded-full bg-[#F4F8F6] px-3 py-1 font-nunito font-semibold text-[#174A4D]">
                    {pkg.questionCount} {pkg.questionCount === 1 ? 'Question' : 'Questions'}
                  </span>
                  <span className="rounded-full bg-[#F4F8F6] px-3 py-1 font-manrope text-[#515B60]">
                    {pkg.orderCount} {pkg.orderCount === 1 ? 'order' : 'orders'} placed
                  </span>
                </div>

                {pkg.highlights.length > 0 && (
                  <ul className="mt-4 space-y-1.5 border-t border-[#F1F4F2] pt-4">
                    {pkg.highlights.map((line, index) => (
                      <li
                        key={`${pkg.id}-hl-${index}`}
                        className="flex items-start gap-2 font-manrope text-xs leading-4.5 text-[#515B60]"
                      >
                        <Check
                          aria-hidden="true"
                          className="mt-0.5 size-3.5 shrink-0 text-[#2F7D7E]"
                          strokeWidth={2.5}
                        />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Actions */}
              <div className="mt-5 flex flex-wrap items-center justify-end gap-2 border-t border-[#F1F4F2] pt-4">
                <button
                  type="button"
                  disabled={updateMutation.isPending}
                  onClick={() => handleToggleActive(pkg)}
                  className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full border border-[#DCE4E2] bg-white px-3.5 font-nunito text-xs font-semibold text-[#515B60] transition-colors hover:border-[#2F7D7E] hover:text-[#174A4D] sm:flex-none cursor-pointer"
                >
                  {pkg.isActive ? (
                    <>
                      <EyeOff className="size-3.5" />
                      <span>Hide</span>
                    </>
                  ) : (
                    <>
                      <Eye className="size-3.5" />
                      <span>Publish</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleOpenEdit(pkg)}
                  className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full border border-[#ACCBCB] bg-[#EDF6F2] px-3.5 font-nunito text-xs font-semibold text-[#174A4D] transition-colors hover:bg-[#2F7D7E] hover:text-white sm:flex-none cursor-pointer"
                >
                  <Pencil className="size-3.5" />
                  <span>Edit</span>
                </button>

                <button
                  type="button"
                  onClick={() => setDeletingPackage(pkg)}
                  className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full border border-[#F5C2C0] bg-white px-3.5 font-nunito text-xs font-semibold text-[#B24B4B] transition-colors hover:bg-[#FEE2E2] sm:flex-none cursor-pointer"
                >
                  <Trash2 className="size-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      <AskOtPackageModal
        key={editingPackage?.id ?? (modalOpen ? 'create-open' : 'closed')}
        open={modalOpen}
        editingPackage={editingPackage}
        defaultSortOrder={nextSortOrder}
        isSaving={createMutation.isPending || updateMutation.isPending}
        onClose={() => {
          setModalOpen(false);
          setEditingPackage(null);
        }}
        onSave={handleSaveModal}
      />

      {/* Delete Confirmation Modal */}
      {deletingPackage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#263238]/40 p-4 backdrop-blur-[2px]"
          onClick={() => {
            if (!deleteMutation.isPending) setDeletingPackage(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Confirm delete package"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl border border-[#E8EBE8] bg-white p-6 shadow-2xl"
          >
            <h3 className="font-nunito text-lg font-bold text-[#263238]">
              Delete &ldquo;{deletingPackage.title}&rdquo;?
            </h3>
            <p className="mt-2 font-manrope text-sm leading-relaxed text-[#607077]">
              This will permanently remove this offer from the Ask an OT package catalog.
              {deletingPackage.orderCount > 0 &&
                ` Existing historical records for its ${deletingPackage.orderCount} past order(s) will remain safely intact.`}
            </p>
            <div className="mt-5 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={deleteMutation.isPending}
                onClick={() => setDeletingPackage(null)}
                className="inline-flex h-10 w-full items-center justify-center rounded-full border border-[#DCE4E2] bg-white px-5 font-nunito text-sm font-semibold text-[#515B60] hover:bg-[#F4F8F6] sm:w-auto"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleteMutation.isPending}
                onClick={handleConfirmDelete}
                className="inline-flex h-10 w-full items-center justify-center rounded-full bg-[#B24B4B] px-5 font-nunito text-sm font-semibold text-white hover:bg-[#933939] disabled:opacity-60 sm:w-auto cursor-pointer"
              >
                {deleteMutation.isPending ? 'Deleting...' : 'Delete Package'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
