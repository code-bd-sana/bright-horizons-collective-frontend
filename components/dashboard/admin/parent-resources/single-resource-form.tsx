'use client';

import {
  ChevronDown,
  DollarSign,
  Download,
  FileText,
  Gift,
  ImageUp,
  Loader2,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { toast } from 'sonner';
import { z } from 'zod';

import { DynamicForm } from '@/components/ui/dynamic-form';
import {
  PARENT_RESOURCE_CATEGORIES,
  UI_TO_BACKEND_RESOURCE_TYPE,
  toDateInputValue,
  useCreateParentResource,
  useResourceFormStore,
  useSaveResourceDraft,
  useUpdateParentResource,
  useUploadParentResourceFile,
  useUploadResourceAttachment,
  type CreateParentResourceInput,
  type ResourceAttachment,
} from '@/features/parent-resources';

const resourceTypes = ['Article', 'PDF', 'Printable', 'Checklist', 'Guide'] as const;
const acceptedFileTypes = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'image/png',
  'image/jpeg',
  'image/webp',
] as const;
const maximumFileSize = 10 * 1024 * 1024;

function isAcceptedFile(file: File) {
  const lower = file.name.toLowerCase();
  return (
    acceptedFileTypes.includes(file.type as (typeof acceptedFileTypes)[number]) ||
    lower.endsWith('.pdf') ||
    lower.endsWith('.docx') ||
    lower.endsWith('.xlsx') ||
    lower.endsWith('.png') ||
    lower.endsWith('.jpg') ||
    lower.endsWith('.jpeg') ||
    lower.endsWith('.webp')
  );
}

function formatFileSize(bytes: number) {
  if (!bytes) return '0 KB';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const singleResourceSchema = z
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
    content: z.string().trim().min(1, 'Please add the resource content.'),
    seoTitle: z.string().optional(),
    seoDescription: z
      .string()
      .max(155, 'Short description must be 155 characters or less.')
      .optional(),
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

type SingleResourceValues = z.infer<typeof singleResourceSchema>;

const inputClassName =
  'h-10.75 w-full rounded-[14px] border border-[#d9e1e0] bg-white px-3.75 font-manrope text-sm leading-5.25 text-[#263238] shadow-[0_1px_2px_rgba(16,24,40,0.05)] outline-none placeholder:text-[#9aa8ae] focus:border-[#2f7d7e]';

export function SingleResourceForm() {
  const router = useRouter();
  const attachmentInputRef = useRef<HTMLInputElement>(null);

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
    content,
    attachments: storeAttachments,
    relatedActivitiesIds,
    relatedResourcesIds,
    seoTitle,
    seoDescription,
    editingResourceId,
    resetForm,
  } = useResourceFormStore();

  const hasLegacyCategory =
    Boolean(category) &&
    !PARENT_RESOURCE_CATEGORIES.includes(category as (typeof PARENT_RESOURCE_CATEGORIES)[number]);

  const [currentCoverUrl, setCurrentCoverUrl] = useState(coverImageUrl);
  const [currentCoverName, setCurrentCoverName] = useState(coverImageName);
  const [isUploadingCover, setIsUploadingCover] = useState(false);

  const [attachments, setAttachments] = useState<ResourceAttachment[]>(storeAttachments);
  const [isDraggingAttachment, setIsDraggingAttachment] = useState(false);
  const [isUploadingAttachments, setIsUploadingAttachments] = useState(false);

  const uploadCoverMutation = useUploadParentResourceFile();
  const uploadAttachmentMutation = useUploadResourceAttachment();
  const createResourceMutation = useCreateParentResource();
  const updateResourceMutation = useUpdateParentResource();
  const { saveDraft, isSavingDraft } = useSaveResourceDraft();

  const isBusy =
    isUploadingCover ||
    isUploadingAttachments ||
    createResourceMutation.isPending ||
    updateResourceMutation.isPending ||
    isSavingDraft;

  function buildPayload(
    values: Partial<SingleResourceValues>,
    status: 'PUBLISHED' | 'DRAFT'
  ): CreateParentResourceInput {
    const nextIsFree = values.pricingMode !== 'paid';
    const parsedPrice = Number.parseFloat(values.price ?? '');
    const effectivePrice = nextIsFree
      ? null
      : Number.isFinite(parsedPrice) && parsedPrice >= 0
        ? parsedPrice
        : 0;

    return {
      title: (values.title ?? '').trim(),
      summary: (values.summary ?? '').trim(),
      category: (values.category ?? '').trim(),
      resourceType: UI_TO_BACKEND_RESOURCE_TYPE[values.resourceType ?? 'Article'] ?? 'ARTICLE',
      author: values.author?.trim() || undefined,
      estimatedReadTime: values.readingTime?.trim() || undefined,
      resourceDate: values.resourceDate ? new Date(values.resourceDate).toISOString() : undefined,
      isFree: nextIsFree,
      price: effectivePrice,
      coverImageUrl: currentCoverUrl.trim() || undefined,
      content: values.content?.trim() || undefined,
      attachments: attachments.map(({ name, url, size, type }) => ({
        name,
        url,
        size,
        type,
      })),
      relatedActivitiesIds,
      relatedResourcesIds,
      seoTitle: values.seoTitle?.trim() || undefined,
      seoDescription: values.seoDescription?.trim() || undefined,
      status,
    };
  }

  async function handleAddAttachments(files: FileList | File[]) {
    const validFiles = Array.from(files).filter((file) => {
      if (file.size > maximumFileSize) {
        toast.error(`“${file.name}” is larger than the 10MB file limit.`);
        return false;
      }
      if (!isAcceptedFile(file)) {
        toast.error(`“${file.name}” is not a supported attachment type.`);
        return false;
      }
      return true;
    });

    if (!validFiles.length) return;

    setIsUploadingAttachments(true);
    const uploadedList: ResourceAttachment[] = [];

    for (const file of validFiles) {
      try {
        const uploaded = await uploadAttachmentMutation.mutateAsync(file);
        uploadedList.push(uploaded);
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Upload failed';
        toast.error(`Failed to upload “${file.name}”: ${message}`);
      }
    }

    if (uploadedList.length > 0) {
      setAttachments((prev) => [...prev, ...uploadedList]);
      toast.success(
        `Uploaded ${uploadedList.length} attachment${uploadedList.length === 1 ? '' : 's'} successfully.`
      );
    }
    setIsUploadingAttachments(false);
  }

  async function handlePublishSubmit(values: SingleResourceValues) {
    const payload = buildPayload(values, 'PUBLISHED');

    try {
      if (editingResourceId) {
        await updateResourceMutation.mutateAsync({
          id: editingResourceId,
          input: payload,
        });
        toast.success(`“${payload.title}” has been updated successfully!`);
      } else {
        await createResourceMutation.mutateAsync(payload);
        toast.success(`“${payload.title}” has been added successfully!`);
      }
      resetForm();
      router.push('/dashboard/admin/parent-resources');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to save resource.';
      toast.error(message);
    }
  }

  return (
    <section className="mx-auto w-full min-w-0 max-w-4xl pb-12 pt-4 text-[#263238] lg:pt-0">
      <Link
        href="/dashboard/admin/parent-resources"
        className="inline-flex items-center gap-1.5 font-manrope text-sm font-medium leading-5 text-[#607d8b] hover:text-[#2f7d7e]"
      >
        <span aria-hidden="true">←</span>
        Back to Parent Resources
      </Link>

      <div className="mt-4">
        <h1 className="font-nunito text-2xl font-bold leading-9 sm:text-[28px]">
          {editingResourceId ? 'Edit Resource' : 'Create Resource'}
        </h1>
        <p className="mt-1 font-manrope text-sm text-[#607d8b]">
          Fill out the resource details, full content, downloadable files, and optional SEO on one
          page.
        </p>
      </div>

      <DynamicForm
        key={editingResourceId ?? 'new-resource'}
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
          content: content || '',
          seoTitle: seoTitle || '',
          seoDescription: seoDescription || '',
        }}
        fields={[]}
        onSubmit={handlePublishSubmit}
        schema={singleResourceSchema}
      >
        {(form) => {
          const pricingMode = form.watch('pricingMode');
          const selectedType = form.watch('resourceType');

          return (
            <div className="mt-6 space-y-6">
              {/* 1. Basic Info */}
              <section className="rounded-2xl border border-[#e7eceb] bg-white p-4 shadow-[0_4px_6px_rgba(0,0,0,0.04)] sm:p-6">
                <h2 className="font-nunito text-lg font-bold text-[#174a4d]">Basic Info</h2>

                <div className="mt-4 space-y-5">
                  <label className="block">
                    <span className="font-manrope text-sm font-semibold text-[#263238]">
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

                  <label className="block">
                    <span className="font-manrope text-sm font-semibold text-[#263238]">
                      Summary *
                    </span>
                    <textarea
                      {...form.register('summary')}
                      rows={3}
                      className="mt-1.5 w-full resize-y rounded-[14px] border border-[#d9e1e0] bg-white px-3.75 py-2.75 font-manrope text-sm leading-5.25 text-[#263238] shadow-[0_1px_2px_rgba(16,24,40,0.05)] outline-none placeholder:text-[#9aa8ae] focus:border-[#2f7d7e]"
                      placeholder="Brief description shown in the library and search results..."
                    />
                    {form.formState.errors.summary && (
                      <span className="mt-1 block font-manrope text-xs text-[#b24b4b]">
                        {form.formState.errors.summary.message}
                      </span>
                    )}
                  </label>

                  <div className="grid gap-5 md:grid-cols-2">
                    <label className="block">
                      <span className="font-manrope text-sm font-semibold text-[#263238]">
                        Category *
                      </span>
                      <span className="relative mt-1.5 block">
                        <select
                          {...form.register('category')}
                          className={`${inputClassName} appearance-none pr-10`}
                        >
                          <option value="">Select category</option>
                          {PARENT_RESOURCE_CATEGORIES.map((cat) => (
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
                      <legend className="font-manrope text-sm font-semibold text-[#263238]">
                        Resource Type *
                      </legend>
                      <div className="mt-1.5 grid grid-cols-2 gap-2 sm:grid-cols-3">
                        {resourceTypes.map((type) => {
                          const selected = selectedType === type;
                          return (
                            <label
                              key={type}
                              className={`flex h-9.5 cursor-pointer items-center gap-1.5 rounded-[14px] border px-3 font-manrope text-sm transition-colors ${
                                selected
                                  ? 'border-[#2f7d7e] bg-[rgba(47,125,126,0.08)] text-[#2f7d7e]'
                                  : 'border-[#e7eceb] text-[#607d8b] hover:border-[#accbcb]'
                              }`}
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

                  {/* Pricing Option */}
                  <div className="grid gap-5 md:grid-cols-2">
                    <fieldset>
                      <legend className="font-manrope text-sm font-semibold text-[#263238]">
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
                        <span className="font-manrope text-sm font-semibold text-[#263238]">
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

                  <div className="grid gap-5 sm:grid-cols-3">
                    <label className="block">
                      <span className="font-manrope text-sm font-semibold text-[#263238]">
                        Author *
                      </span>
                      <input {...form.register('author')} className={`mt-1.5 ${inputClassName}`} />
                      {form.formState.errors.author && (
                        <span className="mt-1 block font-manrope text-xs text-[#b24b4b]">
                          {form.formState.errors.author.message}
                        </span>
                      )}
                    </label>

                    <label className="block">
                      <span className="font-manrope text-sm font-semibold text-[#263238]">
                        Reading Time *
                      </span>
                      <input
                        {...form.register('readingTime')}
                        className={`mt-1.5 ${inputClassName}`}
                        placeholder="e.g. 8 min read"
                      />
                      {form.formState.errors.readingTime && (
                        <span className="mt-1 block font-manrope text-xs text-[#b24b4b]">
                          {form.formState.errors.readingTime.message}
                        </span>
                      )}
                    </label>

                    <label className="block">
                      <span className="font-manrope text-sm font-semibold text-[#263238]">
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
                    <span className="font-manrope text-sm font-semibold text-[#263238]">
                      Cover Image
                    </span>
                    <span className="mt-1.5 flex h-14 min-w-0 cursor-pointer items-center gap-3 rounded-[14px] border border-dashed border-[#c8d3d1] px-4.5 font-manrope text-sm text-[#607d8b] hover:bg-[#f8fbfa]">
                      {isUploadingCover ? (
                        <Loader2 className="size-4.5 animate-spin text-[#2f7d7e]" />
                      ) : (
                        <ImageUp className="shrink-0" size={18} strokeWidth={1.7} />
                      )}
                      <span className="truncate">
                        {isUploadingCover
                          ? 'Uploading cover image...'
                          : currentCoverName ||
                            (currentCoverUrl
                              ? 'Change cover image'
                              : 'Click to upload cover image')}
                      </span>
                      <input
                        accept="image/png,image/jpeg,image/webp"
                        className="sr-only"
                        type="file"
                        disabled={isUploadingCover}
                        onChange={async (event) => {
                          const file = event.target.files?.[0];
                          if (!file) return;
                          setCurrentCoverName(file.name);
                          setIsUploadingCover(true);
                          try {
                            const result = await uploadCoverMutation.mutateAsync(file);
                            setCurrentCoverUrl(result.url);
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
                    {currentCoverUrl && (
                      <span className="mt-1 block font-manrope text-xs text-[#2f7d7e]">
                        ✓ Image uploaded and attached
                      </span>
                    )}
                  </label>
                </div>
              </section>

              {/* 2. Content */}
              <section className="rounded-2xl border border-[#e7eceb] bg-white p-4 shadow-[0_4px_6px_rgba(0,0,0,0.04)] sm:p-6">
                <h2 className="font-nunito text-lg font-bold text-[#174a4d]">Content *</h2>
                <p className="mt-1 font-manrope text-sm text-[#607d8b]">
                  Write the full resource article or guidance shown once unlocked.
                </p>

                <label className="mt-3 block">
                  <span className="sr-only">Resource content</span>
                  <textarea
                    {...form.register('content')}
                    rows={10}
                    className="w-full resize-y rounded-xl border border-[#e7eceb] bg-[#f4f8f6] px-3.75 py-3 font-manrope text-sm leading-6 text-[#263238] outline-none placeholder:text-[rgba(38,50,56,0.5)] focus:border-[#2f7d7e] focus:bg-white"
                    placeholder="Write the full content of this resource here..."
                  />
                  {form.formState.errors.content && (
                    <span className="mt-1 block font-manrope text-xs text-[#b24b4b]">
                      {form.formState.errors.content.message}
                    </span>
                  )}
                </label>
              </section>

              {/* 3. Downloadable Attachments */}
              <section className="rounded-2xl border border-[#e7eceb] bg-white p-4 shadow-[0_4px_6px_rgba(0,0,0,0.04)] sm:p-6">
                <h2 className="font-nunito text-lg font-bold text-[#174a4d]">
                  Downloadable Attachments{' '}
                  <span className="font-manrope text-xs font-normal text-[#7d8488]">
                    (optional)
                  </span>
                </h2>
                <p className="mt-1 font-manrope text-sm text-[#607d8b]">
                  Upload PDFs, printable worksheets, checklists, or images for parents to download.
                </p>

                <div
                  className={`mt-4 rounded-[14px] border-2 border-dashed px-4 py-7 text-center transition-colors sm:px-8 ${
                    isDraggingAttachment
                      ? 'border-[#2f7d7e] bg-[#edf6f2]'
                      : 'border-[#e7eceb] bg-white'
                  }`}
                  onDragEnter={(event) => {
                    event.preventDefault();
                    setIsDraggingAttachment(true);
                  }}
                  onDragOver={(event) => event.preventDefault()}
                  onDragLeave={(event) => {
                    event.preventDefault();
                    setIsDraggingAttachment(false);
                  }}
                  onDrop={(event) => {
                    event.preventDefault();
                    setIsDraggingAttachment(false);
                    void handleAddAttachments(event.dataTransfer.files);
                  }}
                >
                  {isUploadingAttachments ? (
                    <Loader2 className="mx-auto size-7 animate-spin text-[#2f7d7e]" />
                  ) : (
                    <Download
                      aria-hidden="true"
                      className="mx-auto size-6 text-[#b0bec5]"
                      strokeWidth={1.7}
                    />
                  )}
                  <p className="mt-2.5 font-manrope text-sm text-[#607d8b]">
                    {isUploadingAttachments ? (
                      'Uploading attachment...'
                    ) : (
                      <>
                        Drag &amp; drop files here, or{' '}
                        <button
                          type="button"
                          onClick={() => attachmentInputRef.current?.click()}
                          className="font-semibold text-[#2f7d7e] underline-offset-2 hover:underline cursor-pointer"
                        >
                          browse to upload
                        </button>
                      </>
                    )}
                  </p>
                  <p className="mt-1 font-manrope text-xs text-[#9aa8ae]">
                    Supported: PDF, DOCX, XLSX, PNG, JPG, WEBP · Max 10MB per file
                  </p>
                  <input
                    ref={attachmentInputRef}
                    accept=".pdf,.docx,.xlsx,.png,.jpg,.jpeg,.webp"
                    className="sr-only"
                    multiple
                    disabled={isUploadingAttachments}
                    type="file"
                    onChange={(event) => {
                      if (event.target.files) void handleAddAttachments(event.target.files);
                      event.target.value = '';
                    }}
                  />
                </div>

                {attachments.length > 0 && (
                  <ul className="mt-4 divide-y divide-[#e7eceb] overflow-hidden rounded-[14px] border border-[#e7eceb]">
                    {attachments.map((attachment, index) => (
                      <li
                        key={`${attachment.name}-${index}`}
                        className="flex items-center gap-3 p-3"
                      >
                        <FileText aria-hidden="true" className="size-4 shrink-0 text-[#2f7d7e]" />
                        <span className="min-w-0 flex-1 truncate font-manrope text-sm text-[#263238]">
                          {attachment.name}
                        </span>
                        <span className="shrink-0 font-manrope text-xs text-[#607d8b]">
                          {formatFileSize(attachment.size)}
                        </span>
                        <button
                          type="button"
                          aria-label={`Remove ${attachment.name}`}
                          onClick={() =>
                            setAttachments((prev) => prev.filter((_, i) => i !== index))
                          }
                          className="flex size-7 shrink-0 items-center justify-center rounded-[10px] text-[#607d8b] hover:bg-[#fee2e2] hover:text-[#dc2626] cursor-pointer"
                        >
                          <X aria-hidden="true" size={15} strokeWidth={1.8} />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              {/* 4. Optional SEO */}
              <section className="rounded-2xl border border-[#e7eceb] bg-white p-4 shadow-[0_4px_6px_rgba(0,0,0,0.04)] sm:p-6">
                <h2 className="font-nunito text-lg font-bold text-[#174a4d]">
                  SEO Settings{' '}
                  <span className="font-manrope text-xs font-normal text-[#7d8488]">
                    (optional)
                  </span>
                </h2>

                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <label className="block">
                    <span className="font-manrope text-sm font-semibold text-[#263238]">
                      Meta Title
                    </span>
                    <input
                      {...form.register('seoTitle')}
                      placeholder="Defaults to resource title if left blank"
                      className={`mt-1.5 ${inputClassName}`}
                    />
                  </label>

                  <label className="block">
                    <span className="font-manrope text-sm font-semibold text-[#263238]">
                      Short Description (max 155 chars)
                    </span>
                    <input
                      {...form.register('seoDescription')}
                      maxLength={155}
                      placeholder="Brief preview text for search results..."
                      className={`mt-1.5 ${inputClassName}`}
                    />
                    {form.formState.errors.seoDescription && (
                      <span className="mt-1 block font-manrope text-xs text-[#b24b4b]">
                        {form.formState.errors.seoDescription.message}
                      </span>
                    )}
                  </label>
                </div>
              </section>

              {/* Action Bar */}
              <div className="flex flex-col-reverse gap-3 rounded-2xl border border-[#e7eceb] bg-white p-4 shadow-[0_4px_6px_rgba(0,0,0,0.04)] sm:flex-row sm:items-center sm:justify-between sm:p-5">
                <Link
                  href="/dashboard/admin/parent-resources"
                  className="inline-flex h-10 items-center justify-center rounded-full border border-[#dce4e2] bg-white px-5 font-nunito text-sm font-semibold text-[#515b60] hover:bg-[#f4f8f6]"
                >
                  Cancel
                </Link>

                <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={async () => {
                      const values = form.getValues();
                      const payload = buildPayload(values, 'DRAFT');
                      await saveDraft(payload);
                    }}
                    className="inline-flex h-10 items-center justify-center rounded-full border border-[#accbcb] bg-white px-5 font-nunito text-sm font-semibold text-[#174a4d] transition-colors hover:bg-[#edf6f2] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
                  >
                    {isSavingDraft ? 'Saving Draft...' : 'Save as Draft'}
                  </button>

                  <button
                    type="submit"
                    disabled={isBusy}
                    className="inline-flex h-10 items-center justify-center rounded-full bg-[#2f7d7e] px-6 font-nunito text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#174a4d] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
                  >
                    {createResourceMutation.isPending || updateResourceMutation.isPending
                      ? 'Saving...'
                      : editingResourceId
                        ? 'Save Changes'
                        : 'Publish Resource'}
                  </button>
                </div>
              </div>
            </div>
          );
        }}
      </DynamicForm>
    </section>
  );
}
