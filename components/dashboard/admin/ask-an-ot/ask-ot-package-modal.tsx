'use client';

import { Plus, Trash2, X } from 'lucide-react';
import { type FormEvent, useEffect, useState } from 'react';
import { toast } from 'sonner';

import type { AskOtAdminPackage } from '@/features/ask-an-ot';

export type AskOtPackageFormValues = {
  code?: string;
  title: string;
  subtitle: string;
  questionCount: number;
  priceUsd: number;
  perQuestionText: string;
  badge: string;
  badgeTone: 'intro' | 'popular' | '';
  introOnlyOncePerCustomer: boolean;
  highlights: string[];
  sortOrder: number;
  isActive: boolean;
};

type AskOtPackageModalProps = {
  open: boolean;
  editingPackage: AskOtAdminPackage | null;
  defaultSortOrder: number;
  isSaving: boolean;
  onClose: () => void;
  onSave: (values: AskOtPackageFormValues) => Promise<void>;
};

function buildInitialValues(
  editingPackage: AskOtAdminPackage | null,
  defaultSortOrder: number
): AskOtPackageFormValues {
  if (editingPackage) {
    return {
      code: editingPackage.code,
      title: editingPackage.title,
      subtitle: editingPackage.subtitle,
      questionCount: editingPackage.questionCount,
      priceUsd: Number(editingPackage.priceUsd),
      perQuestionText: editingPackage.perQuestionText ?? '',
      badge: editingPackage.badge ?? '',
      badgeTone: editingPackage.badgeTone ?? '',
      introOnlyOncePerCustomer: editingPackage.introOnlyOncePerCustomer,
      highlights: editingPackage.highlights.length > 0 ? editingPackage.highlights : [''],
      sortOrder: editingPackage.sortOrder,
      isActive: editingPackage.isActive,
    };
  }

  return {
    code: '',
    title: '',
    subtitle: '',
    questionCount: 1,
    priceUsd: 4.99,
    perQuestionText: '',
    badge: '',
    badgeTone: '',
    introOnlyOncePerCustomer: false,
    highlights: [
      'Practical strategies tailored to your child’s age',
      'Written pediatric OT guidance you can revisit anytime',
    ],
    sortOrder: defaultSortOrder,
    isActive: true,
  };
}

export function AskOtPackageModal({
  open,
  editingPackage,
  defaultSortOrder,
  isSaving,
  onClose,
  onSave,
}: AskOtPackageModalProps) {
  const [formKey, setFormKey] = useState(0);
  const [values, setValues] = useState<AskOtPackageFormValues>(() =>
    buildInitialValues(editingPackage, defaultSortOrder)
  );

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isSaving) onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isSaving, onClose, open]);

  if (!open) return null;

  const perQuestionAutoPreview =
    values.questionCount > 0 && values.priceUsd > 0
      ? `$${(values.priceUsd / values.questionCount).toFixed(2)} per question`
      : '$0.00 per question';

  const handleHighlightChange = (index: number, nextValue: string) => {
    setValues((prev) => ({
      ...prev,
      highlights: prev.highlights.map((item, idx) => (idx === index ? nextValue : item)),
    }));
  };

  const handleAddHighlight = () => {
    if (values.highlights.length >= 8) {
      toast.info('Maximum of 8 bullet highlights per package.');
      return;
    }
    setValues((prev) => ({
      ...prev,
      highlights: [...prev.highlights, ''],
    }));
  };

  const handleRemoveHighlight = (index: number) => {
    setValues((prev) => ({
      ...prev,
      highlights:
        prev.highlights.length <= 1 ? [''] : prev.highlights.filter((_, idx) => idx !== index),
    }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!values.title.trim()) {
      toast.error('Package title is required.');
      return;
    }
    if (!values.subtitle.trim()) {
      toast.error('Package subtitle is required.');
      return;
    }
    if (!Number.isInteger(values.questionCount) || values.questionCount < 1) {
      toast.error('Question count must be at least 1.');
      return;
    }
    if (Number.isNaN(values.priceUsd) || values.priceUsd < 0.5) {
      toast.error('Price must be at least $0.50 for Stripe checkout.');
      return;
    }

    await onSave(values);
    setFormKey((k) => k + 1);
  };

  return (
    <div
      key={formKey}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#263238]/40 p-4 backdrop-blur-[2px]"
      onClick={() => {
        if (!isSaving) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={editingPackage ? 'Edit Question Package' : 'Add Question Package'}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-[#E8EBE8] bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#F1F4F2] px-4 py-4 sm:px-6">
          <div>
            <p className="font-manrope text-[11px] font-bold uppercase tracking-[0.08em] text-[#2F7D7E]">
              Ask an OT Offer Builder
            </p>
            <h2 className="font-nunito text-lg font-bold text-[#263238] sm:text-xl">
              {editingPackage ? `Edit "${editingPackage.title}"` : 'Add New Question Package'}
            </h2>
          </div>
          <button
            type="button"
            disabled={isSaving}
            onClick={onClose}
            aria-label="Close modal"
            className="flex size-9 items-center justify-center rounded-full text-[#607077] hover:bg-[#F4F8F6] hover:text-[#263238]"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Form Body */}
        <form
          onSubmit={handleSubmit}
          className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4 sm:p-6"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5">
              <span className="font-nunito text-xs font-bold uppercase tracking-wide text-[#515B60]">
                Package Title *
              </span>
              <input
                type="text"
                required
                maxLength={120}
                value={values.title}
                onChange={(e) => setValues((p) => ({ ...p, title: e.target.value }))}
                placeholder="e.g. 3 questions"
                className="h-10 rounded-xl border border-[#DCE8E4] bg-[#FDFDFC] px-3.5 font-manrope text-sm text-[#263238] outline-none focus:border-[#2F7D7E] focus:bg-white"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-nunito text-xs font-bold uppercase tracking-wide text-[#515B60]">
                Subtitle / Offer Tagline *
              </span>
              <input
                type="text"
                required
                maxLength={240}
                value={values.subtitle}
                onChange={(e) => setValues((p) => ({ ...p, subtitle: e.target.value }))}
                placeholder="e.g. Multiple parenting concerns"
                className="h-10 rounded-xl border border-[#DCE8E4] bg-[#FDFDFC] px-3.5 font-manrope text-sm text-[#263238] outline-none focus:border-[#2F7D7E] focus:bg-white"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-nunito text-xs font-bold uppercase tracking-wide text-[#515B60]">
                Questions Included *
              </span>
              <input
                type="number"
                required
                min={1}
                max={20}
                step={1}
                value={values.questionCount}
                onChange={(e) =>
                  setValues((p) => ({
                    ...p,
                    questionCount: Number.parseInt(e.target.value, 10) || 1,
                  }))
                }
                className="h-10 rounded-xl border border-[#DCE8E4] bg-[#FDFDFC] px-3.5 font-manrope text-sm text-[#263238] outline-none focus:border-[#2F7D7E] focus:bg-white"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-nunito text-xs font-bold uppercase tracking-wide text-[#515B60]">
                Price (USD) *
              </span>
              <input
                type="number"
                required
                min={0.5}
                max={9999}
                step={0.01}
                value={values.priceUsd}
                onChange={(e) =>
                  setValues((p) => ({
                    ...p,
                    priceUsd: Number.parseFloat(e.target.value) || 0,
                  }))
                }
                className="h-10 rounded-xl border border-[#DCE8E4] bg-[#FDFDFC] px-3.5 font-manrope text-sm text-[#263238] outline-none focus:border-[#2F7D7E] focus:bg-white"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-nunito text-xs font-bold uppercase tracking-wide text-[#515B60]">
                Per-Question Caption (optional)
              </span>
              <input
                type="text"
                maxLength={80}
                value={values.perQuestionText}
                onChange={(e) => setValues((p) => ({ ...p, perQuestionText: e.target.value }))}
                placeholder={`Auto: ${perQuestionAutoPreview}`}
                className="h-10 rounded-xl border border-[#DCE8E4] bg-[#FDFDFC] px-3.5 font-manrope text-sm text-[#263238] outline-none focus:border-[#2F7D7E] focus:bg-white"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-nunito text-xs font-bold uppercase tracking-wide text-[#515B60]">
                Display Order
              </span>
              <input
                type="number"
                min={0}
                max={1000}
                value={values.sortOrder}
                onChange={(e) =>
                  setValues((p) => ({
                    ...p,
                    sortOrder: Number.parseInt(e.target.value, 10) || 0,
                  }))
                }
                className="h-10 rounded-xl border border-[#DCE8E4] bg-[#FDFDFC] px-3.5 font-manrope text-sm text-[#263238] outline-none focus:border-[#2F7D7E] focus:bg-white"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-nunito text-xs font-bold uppercase tracking-wide text-[#515B60]">
                Badge Label (optional)
              </span>
              <input
                type="text"
                maxLength={60}
                value={values.badge}
                onChange={(e) => setValues((p) => ({ ...p, badge: e.target.value }))}
                placeholder="e.g. Most Popular, Introductory Offer"
                className="h-10 rounded-xl border border-[#DCE8E4] bg-[#FDFDFC] px-3.5 font-manrope text-sm text-[#263238] outline-none focus:border-[#2F7D7E] focus:bg-white"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-nunito text-xs font-bold uppercase tracking-wide text-[#515B60]">
                Badge Style
              </span>
              <select
                value={values.badgeTone}
                onChange={(e) =>
                  setValues((p) => ({
                    ...p,
                    badgeTone: e.target.value as 'intro' | 'popular' | '',
                  }))
                }
                className="h-10 rounded-xl border border-[#DCE8E4] bg-[#FDFDFC] px-3.5 font-manrope text-sm text-[#263238] outline-none focus:border-[#2F7D7E] focus:bg-white"
              >
                <option value="">Default (Soft Green)</option>
                <option value="popular">Popular (Mint Green)</option>
                <option value="intro">Introductory (Warm Peach)</option>
              </select>
            </label>
          </div>

          {!editingPackage && (
            <label className="flex flex-col gap-1.5">
              <span className="font-nunito text-xs font-bold uppercase tracking-wide text-[#515B60]">
                Custom Package Code (optional)
              </span>
              <input
                type="text"
                maxLength={60}
                value={values.code ?? ''}
                onChange={(e) => setValues((p) => ({ ...p, code: e.target.value }))}
                placeholder="Leave blank to auto-generate (e.g. BUNDLE_4)"
                className="h-10 rounded-xl border border-[#DCE8E4] bg-[#FDFDFC] px-3.5 font-mono text-xs text-[#263238] outline-none focus:border-[#2F7D7E] focus:bg-white"
              />
            </label>
          )}

          {/* Toggles */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-[#E8EBE8] bg-[#F8FAF9] p-3.5">
              <input
                type="checkbox"
                checked={values.introOnlyOncePerCustomer}
                onChange={(e) =>
                  setValues((p) => ({ ...p, introOnlyOncePerCustomer: e.target.checked }))
                }
                className="size-4 accent-[#2F7D7E]"
              />
              <div>
                <p className="font-nunito text-sm font-semibold text-[#263238]">
                  Once per customer offer
                </p>
                <p className="font-manrope text-xs text-[#607077]">
                  Limits purchase to 1x per family/email
                </p>
              </div>
            </label>

            <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-[#E8EBE8] bg-[#F8FAF9] p-3.5">
              <input
                type="checkbox"
                checked={values.isActive}
                onChange={(e) => setValues((p) => ({ ...p, isActive: e.target.checked }))}
                className="size-4 accent-[#2F7D7E]"
              />
              <div>
                <p className="font-nunito text-sm font-semibold text-[#263238]">
                  Visible on /ask-an-ot
                </p>
                <p className="font-manrope text-xs text-[#607077]">
                  Uncheck to hide without deleting history
                </p>
              </div>
            </label>
          </div>

          {/* Highlights */}
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="font-nunito text-xs font-bold uppercase tracking-wide text-[#515B60]">
                Bullet Highlights ({values.highlights.length}/8)
              </span>
              <button
                type="button"
                onClick={handleAddHighlight}
                className="inline-flex items-center gap-1 rounded-full border border-[#ACCBCB] bg-[#EDF6F2] px-3 py-1 font-nunito text-xs font-semibold text-[#174A4D] hover:bg-[#2F7D7E] hover:text-white"
              >
                <Plus className="size-3.5" />
                <span>Add Bullet</span>
              </button>
            </div>

            <div className="mt-2.5 space-y-2">
              {values.highlights.map((line, index) => (
                <div key={index} className="flex items-center gap-2">
                  <input
                    type="text"
                    maxLength={200}
                    value={line}
                    onChange={(e) => handleHighlightChange(index, e.target.value)}
                    placeholder={`Highlight ${index + 1}`}
                    className="h-9 min-w-0 flex-1 rounded-xl border border-[#DCE8E4] bg-[#FDFDFC] px-3 font-manrope text-sm text-[#263238] outline-none focus:border-[#2F7D7E] focus:bg-white"
                  />
                  <button
                    type="button"
                    aria-label={`Remove highlight ${index + 1}`}
                    onClick={() => handleRemoveHighlight(index)}
                    className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-[#E8EBE8] text-[#7D8488] hover:border-[#F5C2C0] hover:bg-[#FEE2E2] hover:text-[#DC2626]"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Footer Buttons */}
          <div className="flex flex-col-reverse gap-2.5 border-t border-[#F1F4F2] pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              disabled={isSaving}
              onClick={onClose}
              className="inline-flex h-10 w-full items-center justify-center rounded-full border border-[#DCE4E2] bg-white px-5 font-nunito text-sm font-semibold text-[#515B60] hover:bg-[#F4F8F6] sm:w-auto"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex h-10 w-full items-center justify-center rounded-full bg-[#2F7D7E] px-6 font-nunito text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#174A4D] disabled:opacity-60 sm:w-auto cursor-pointer"
            >
              {isSaving ? 'Saving...' : editingPackage ? 'Save Changes' : 'Create Package'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
