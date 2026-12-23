'use client';

import {
  useResourceFormStore,
  useSaveResourceDraft,
  useUploadParentResourceFile,
  UI_TO_BACKEND_RESOURCE_TYPE,
  toDateInputValue,
  PARENT_RESOURCE_CATEGORIES,
} from '@/features/parent-resources';
import { DynamicForm } from '@/components/ui/dynamic-form';
import { ChevronDown, DollarSign, FileText, Gift, ImageUp, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { z } from 'zod';
import { ResourceFormNavigation } from './resource-form-navigation';
import { ResourceFormStepper } from './resource-form-stepper';

const resourceTypes = ['Article', 'PDF', 'Printable', 'Checklist', 'Guide'] as const;

const PRESET_CATEGORIES = PARENT_RESOURCE_CATEGORIES;

const basicInfoSchema = z
  .object({
    title: z.string().trim().min(1, 'Please enter a resource title.'),
    summary: z.string().trim().min(1, 'Please enter a summary.'),
    category: z.string().min(1, 'Please select a category.'),
    resourceType: z.enum(resourceTypes, { message: 'Please select a resource type.' }),
    pricingMode: z.enum(['free', 'paid']),
    price: z.string().optional(),
    author: z.string().trim().min(1, 'Please enter an author.'),
    readingTime: z.string().trim().min(1, 'Please enter an estimated reading time.'),
    resourceDate: z.string().min(1, 'Please select a resource date.'),
    coverImage: z.unknown().optional(),
  })
  .refine(
    (data) => {
      if (data.pricingMode === 'paid') {
        const parsed = Number.parseFloat(data.price ?? '');
        return Number.isFinite(parsed) && parsed > 0;
      }
      return true;
    },
    {
      message: 'Please enter a valid price greater than 0.',
      path: ['price'],
    }
  );

type BasicInfoValues = z.infer<typeof basicInfoSchema>;

const inputClassName =
  'h-10.75 w-full rounded-[14px] border border-[#d9e1e0] bg-white px-3.75 font-manrope text-sm leading-5.25 text-[#263238] shadow-[0_1px_2px_rgba(16,24,40,0.05)] outline-none placeholder:text-[#9aa8ae] focus:border-[#2f7d7e]';

export function AddResourceBasicInfo() {
  const router = useRouter();
  const {
    title,
    summary,
    category,
    resourceType,
    isFree,
    price,
    author,
    readingTime,
    resourceDate,
    coverImageUrl,
    coverImageName,
    editingResourceId,
    setBasicInfo,
  } = useResourceFormStore();

  const hasLegacyCategory =
    Boolean(category) &&
    !PRESET_CATEGORIES.includes(category as (typeof PRESET_CATEGORIES)[number]);

  const [localCoverName, setLocalCoverName] = useState(coverImageName);
  const [isUploadingCover, setIsUploadingCover] = useState(false);
  const uploadCoverMutation = useUploadParentResourceFile();
  const { saveDraft, isSavingDraft } = useSaveResourceDraft();

  function saveBasicInfo(data: BasicInfoValues) {
    const nextIsFree = data.pricingMode === 'free';
    const nextPrice = nextIsFree ? '' : (data.price ?? '').trim();

    setBasicInfo({
      title: data.title,
      summary: data.summary,
      category: data.category,
      resourceType: data.resourceType,
      isFree: nextIsFree,
      price: nextPrice,
      author: data.author,
      readingTime: data.readingTime,
      resourceDate: data.resourceDate,
    });
    toast.success(`Basic info for “${data.title}” saved.`);
    router.push('/dashboard/admin/parent-resources/add-resource/content');
  }

  return (
    <section className="mx-auto w-full min-w-0 max-w-231.5 pb-8 pt-6 text-[#263238] lg:pt-0 2xl:pt-0">
      <Link
        href="/dashboard/admin/parent-resources"
        className="inline-flex items-center gap-1.5 font-manrope text-sm font-medium leading-5 text-[#607d8b]"
      >
        <span aria-hidden="true">←</span>
        Back to Parent Resources
      </Link>

      <h1 className="mt-5 font-nunito text-2xl font-bold leading-9">
        {editingResourceId ? 'Edit Resource' : 'Create Resource'}
      </h1>

      <div className="mt-5 overflow-x-auto rounded-2xl border border-[#e7eceb] bg-white p-4 shadow-[0_4px_12px_rgba(0,0,0,0.06)]">
        <ResourceFormStepper currentStep={1} />
      </div>

      <DynamicForm
        defaultValues={{
          title: title || '',
          summary: summary || '',
          category: category || '',
          resourceType: resourceType || 'Article',
          pricingMode: isFree ? 'free' : 'paid',
          price: isFree ? '' : price || '',
          author: author || 'Sarah K.',
          readingTime: readingTime || '',
          resourceDate: resourceDate || toDateInputValue(),
          coverImage: undefined,
        }}
        fields={[]}
        onSubmit={saveBasicInfo}
        schema={basicInfoSchema}
      >
        {(form) => {
          const pricingMode = form.watch('pricingMode');

          return (
            <>
              <section className="mt-5 rounded-2xl border border-[#e7eceb] bg-white p-4 shadow-[0_4px_6px_rgba(0,0,0,0.06)] sm:p-5 2xl:p-6.25">
                <h2 className="font-nunito text-xl font-bold leading-6.75">1. Basic Info</h2>

                <div className="mt-5 space-y-5">
                  <label className="block max-w-179.5">
                    <span className="font-manrope text-sm font-semibold leading-5 text-[#263238]">
                      Resource Title *
                    </span>
                    <input
                      {...form.register('title')}
                      className={`mt-1.5 ${inputClassName}`}
                      placeholder="e.g. Understanding Sensory Processing in Young Children"
                    />
                    {form.formState.errors.title && (
                      <span className="mt-1 block font-manrope text-xs text-[#b24b4b]">
                        {form.formState.errors.title.message}
                      </span>
                    )}
                  </label>

                  <label className="block max-w-179.5">
                    <span className="font-manrope text-sm font-semibold leading-5 text-[#263238]">
                      Summary *
                    </span>
                    <textarea
                      {...form.register('summary')}
                      className="mt-1.5 h-20 w-full resize-none rounded-[14px] border border-[#d9e1e0] bg-white px-3.75 py-2.75 font-manrope text-sm leading-5.25 text-[#263238] shadow-[0_1px_2px_rgba(16,24,40,0.05)] outline-none placeholder:text-[#9aa8ae] focus:border-[#2f7d7e]"
                      placeholder="Brief description of this resource..."
                    />
                    <span className="mt-1.5 block font-manrope text-xs leading-4.5 text-[#607d8b]">
                      Shown in the library and search results
                    </span>
                    {form.formState.errors.summary && (
                      <span className="mt-1 block font-manrope text-xs text-[#b24b4b]">
                        {form.formState.errors.summary.message}
                      </span>
                    )}
                  </label>

                  <div className="grid max-w-179.5 gap-5 md:grid-cols-2 2xl:grid-cols-2">
                    <label className="block">
                      <span className="font-manrope text-sm font-semibold leading-5">
                        Category *
                      </span>
                      <span className="relative mt-1.5 block">
                        <select
                          {...form.register('category')}
                          className={`${inputClassName} appearance-none pr-10`}
                        >
                          <option value="">Select category</option>
                          {PRESET_CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                          {hasLegacyCategory && <option value={category}>{category}</option>}
                        </select>
                        <ChevronDown
                          aria-hidden="true"
                          className="pointer-events-none absolute right-3 top-1/2 size-3.25 -translate-y-1/2 text-[#607d8b]"
                          strokeWidth={1.8}
                        />
                      </span>
                      {form.formState.errors.category && (
                        <span className="mt-1 block font-manrope text-xs text-[#b24b4b]">
                          {form.formState.errors.category.message}
                        </span>
                      )}
                    </label>

                    <fieldset>
                      <legend className="font-manrope text-sm font-semibold leading-5">
                        Resource Type *
                      </legend>
                      <div className="mt-1.5 grid gap-2 sm:grid-cols-2 md:grid-cols-3 2xl:grid-cols-3">
                        {resourceTypes.map((type) => {
                          const selected = form.watch('resourceType') === type;
                          return (
                            <label
                              key={type}
                              className={`flex h-9.5 cursor-pointer items-center gap-1.5 rounded-[14px] border px-3 font-manrope text-sm leading-5 transition-colors ${selected ? 'border-[#2f7d7e] bg-[rgba(47,125,126,0.07)] text-[#2f7d7e]' : 'border-[#e7eceb] text-[#607d8b]'}`}
                            >
                              <FileText aria-hidden="true" size={14} strokeWidth={1.6} />
                              <span>{type}</span>
                              <input
                                className="sr-only"
                                type="radio"
                                value={type}
                                {...form.register('resourceType')}
                              />
                            </label>
                          );
                        })}
                      </div>
                    </fieldset>
                  </div>

                  {/* Pricing Option: Free or Paid + Float Price */}
                  <div className="grid max-w-179.5 gap-5 md:grid-cols-2">
                    <fieldset>
                      <legend className="font-manrope text-sm font-semibold leading-5 text-[#263238]">
                        Pricing *
                      </legend>
                      <div className="mt-1.5 grid grid-cols-2 gap-2.5">
                        <label
                          className={`flex h-10.75 cursor-pointer items-center justify-center gap-2 rounded-[14px] border px-3 font-manrope text-sm font-semibold transition-colors ${
                            pricingMode === 'free'
                              ? 'border-[#2f7d7e] bg-[rgba(47,125,126,0.08)] text-[#2f7d7e]'
                              : 'border-[#e7eceb] bg-white text-[#607d8b] hover:border-[#accbcb]'
                          }`}
                        >
                          <Gift aria-hidden="true" size={15} strokeWidth={1.8} />
                          <span>Free</span>
                          <input
                            type="radio"
                            value="free"
                            className="sr-only"
                            {...form.register('pricingMode')}
                          />
                        </label>

                        <label
                          className={`flex h-10.75 cursor-pointer items-center justify-center gap-2 rounded-[14px] border px-3 font-manrope text-sm font-semibold transition-colors ${
                            pricingMode === 'paid'
                              ? 'border-[#2f7d7e] bg-[rgba(47,125,126,0.08)] text-[#2f7d7e]'
                              : 'border-[#e7eceb] bg-white text-[#607d8b] hover:border-[#accbcb]'
                          }`}
                        >
                          <DollarSign aria-hidden="true" size={15} strokeWidth={1.8} />
                          <span>Paid</span>
                          <input
                            type="radio"
                            value="paid"
                            className="sr-only"
                            {...form.register('pricingMode')}
                          />
                        </label>
                      </div>
                    </fieldset>

                    {pricingMode === 'paid' && (
                      <label className="block">
                        <span className="font-manrope text-sm font-semibold leading-5 text-[#263238]">
                          Price (USD) *
                        </span>
                        <div className="relative mt-1.5">
                          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 font-manrope text-sm font-semibold text-[#607d8b]">
                            $
                          </span>
                          <input
                            type="number"
                            step="0.01"
                            min="0.01"
                            inputMode="decimal"
                            placeholder="e.g. 12.99"
                            {...form.register('price')}
                            className={`${inputClassName} pl-8`}
                          />
                        </div>
                        {form.formState.errors.price && (
                          <span className="mt-1 block font-manrope text-xs text-[#b24b4b]">
                            {form.formState.errors.price.message}
                          </span>
                        )}
                      </label>
                    )}
                  </div>

                  <div className="grid max-w-179.5 gap-5 md:grid-cols-2 2xl:grid-cols-2">
                    <label className="block">
                      <span className="font-manrope text-sm font-semibold leading-5">Author</span>
                      <input {...form.register('author')} className={`mt-1.5 ${inputClassName}`} />
                    </label>
                    <label className="block">
                      <span className="font-manrope text-sm font-semibold leading-5">
                        Estimated Reading Time
                      </span>
                      <input
                        {...form.register('readingTime')}
                        className={`mt-1.5 ${inputClassName}`}
                        placeholder="e.g. 8 min read"
                      />
                    </label>
                  </div>

                  <div className="max-w-179.5">
                    <label className="block">
                      <span className="font-manrope text-sm font-semibold leading-5">
                        Resource Date *
                      </span>
                      <input
                        type="date"
                        {...form.register('resourceDate')}
                        className={`mt-1.5 ${inputClassName}`}
                      />
                      {form.formState.errors.resourceDate && (
                        <span className="mt-1 block font-manrope text-xs text-[#b24b4b]">
                          {form.formState.errors.resourceDate.message}
                        </span>
                      )}
                    </label>
                  </div>

                  <label className="block">
                    <span className="font-manrope text-sm font-semibold leading-5">
                      Cover Image
                    </span>
                    <span className="mt-1.5 flex h-14 min-w-0 cursor-pointer items-center gap-3 rounded-[14px] border border-dashed border-[#c8d3d1] px-4.5 font-manrope text-sm leading-5 text-[#607d8b] hover:bg-[#f8fbfa]">
                      {isUploadingCover ? (
                        <Loader2
                          aria-hidden="true"
                          className="size-4.5 animate-spin text-[#2f7d7e]"
                        />
                      ) : (
                        <ImageUp
                          aria-hidden="true"
                          className="shrink-0"
                          size={18}
                          strokeWidth={1.7}
                        />
                      )}
                      <span className="truncate">
                        {isUploadingCover
                          ? 'Uploading cover image...'
                          : localCoverName ||
                            (coverImageUrl ? 'Change cover image' : 'Click to upload cover image')}
                      </span>
                      <input
                        accept="image/png,image/jpeg,image/webp"
                        className="sr-only"
                        type="file"
                        disabled={isUploadingCover}
                        onChange={async (event) => {
                          const file = event.target.files?.[0];
                          if (!file) return;
                          form.setValue('coverImage', file);
                          setLocalCoverName(file.name);
                          setIsUploadingCover(true);
                          try {
                            const result = await uploadCoverMutation.mutateAsync(file);
                            setBasicInfo({
                              coverImageUrl: result.url,
                              coverImageName: file.name,
                              coverImageFile: file,
                            });
                            toast.success('Cover image uploaded successfully.');
                          } catch (err: unknown) {
                            const message =
                              err instanceof Error ? err.message : 'Cover upload failed.';
                            toast.error(message);
                          } finally {
                            setIsUploadingCover(false);
                          }
                        }}
                      />
                    </span>
                    {coverImageUrl && (
                      <span className="mt-1 block font-manrope text-xs text-[#2f7d7e]">
                        ✓ Image uploaded and attached
                      </span>
                    )}
                  </label>
                </div>
              </section>

              <ResourceFormNavigation
                currentStep={1}
                nextButtonType="submit"
                isSubmitting={isUploadingCover}
                isSavingDraft={isSavingDraft}
                showPrimaryAction={false}
                onSaveDraft={async () => {
                  const values = form.getValues();
                  const draftIsFree = values.pricingMode === 'free';
                  const parsedDraftPrice = Number.parseFloat(values.price ?? '');
                  const draftPrice = draftIsFree
                    ? null
                    : Number.isFinite(parsedDraftPrice) && parsedDraftPrice >= 0
                      ? parsedDraftPrice
                      : 0;

                  setBasicInfo({
                    title: values.title,
                    summary: values.summary,
                    category: values.category,
                    resourceType: values.resourceType,
                    isFree: draftIsFree,
                    price: draftIsFree ? '' : (values.price ?? ''),
                    author: values.author,
                    readingTime: values.readingTime,
                    resourceDate: values.resourceDate,
                  });
                  await saveDraft({
                    title: values.title?.trim(),
                    summary: values.summary?.trim(),
                    category: values.category,
                    resourceType: values.resourceType
                      ? UI_TO_BACKEND_RESOURCE_TYPE[values.resourceType]
                      : undefined,
                    isFree: draftIsFree,
                    price: draftPrice,
                    author: values.author?.trim(),
                    estimatedReadTime: values.readingTime?.trim(),
                    resourceDate: values.resourceDate
                      ? new Date(values.resourceDate).toISOString()
                      : undefined,
                  });
                }}
              />
            </>
          );
        }}
      </DynamicForm>
    </section>
  );
}
