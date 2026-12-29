'use client';

import {
  Check,
  ChevronDown,
  DollarSign,
  Download,
  Eye,
  FileText,
  Gift,
  ImageUp,
  Loader2,
  Lock,
  Settings2,
  Upload,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { toast } from 'sonner';
import { z } from 'zod';

import { DynamicForm } from '@/components/ui/dynamic-form';
import { ScheduleActionBar } from '@/components/dashboard/admin/scheduling/schedule-action-controls';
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
  type UiResourceType,
} from '@/features/parent-resources';

const RESOURCE_TYPES: UiResourceType[] = [
  'Article',
  'Worksheet',
  'Checklist',
  'Printable',
  'Guide',
  'Toolkit',
  'Bundle',
];

const ACCEPTED_COVER_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'] as const;
const ACCEPTED_FILE_TYPES = [
  'application/pdf',
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
] as const;
const MAX_UPLOAD_SIZE = 5 * 1024 * 1024; // 5 MB backend limit

function isAcceptedCoverImage(file: File): boolean {
  const lower = file.name.toLowerCase();
  return (
    ACCEPTED_COVER_TYPES.includes(file.type as (typeof ACCEPTED_COVER_TYPES)[number]) ||
    lower.endsWith('.png') ||
    lower.endsWith('.jpg') ||
    lower.endsWith('.jpeg') ||
    lower.endsWith('.webp') ||
    lower.endsWith('.gif')
  );
}

function isAcceptedResourceFile(file: File): boolean {
  const lower = file.name.toLowerCase();
  return (
    ACCEPTED_FILE_TYPES.includes(file.type as (typeof ACCEPTED_FILE_TYPES)[number]) ||
    lower.endsWith('.pdf') ||
    lower.endsWith('.png') ||
    lower.endsWith('.jpg') ||
    lower.endsWith('.jpeg') ||
    lower.endsWith('.webp') ||
    lower.endsWith('.gif')
  );
}

function formatFileSize(bytes: number): string {
  if (!bytes) return '0 KB';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const singleResourceSchema = z
  .object({
    title: z.string().trim().min(1, 'Please enter a resource title.'),
    summary: z.string().trim().min(1, 'Please enter a brief summary.'),
    resourceType: z.string().min(1, 'Please select a resource type.'),
    pricingMode: z.enum(['free', 'paid']),
    price: z.string().optional(),
    author: z.string().optional(),
    readingTime: z.string().optional(),
    resourceDate: z.string().optional(),
    content: z.string().optional(),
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

type FileDropzoneProps = {
  title: string;
  description: string;
  badgeText?: string;
  badgeTone?: 'lock' | 'public';
  accept: string;
  helperText: string;
  files: ResourceAttachment[];
  isUploading: boolean;
  emptyLabel?: string;
  onAddFiles: (files: FileList | File[]) => void;
  onRemoveFile: (index: number) => void;
};

function ResourceFileDropzone({
  title,
  description,
  badgeText,
  badgeTone = 'lock',
  accept,
  helperText,
  files,
  isUploading,
  onAddFiles,
  onRemoveFile,
}: FileDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-nunito text-base font-bold text-[#174a4d]">{title}</h3>
          <p className="font-manrope text-xs text-[#607d8b] sm:text-sm">{description}</p>
        </div>
        {badgeText && (
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-manrope text-xs font-semibold ${
              badgeTone === 'lock' ? 'bg-[#edf6f2] text-[#174a4d]' : 'bg-[#fef3c7] text-[#92400e]'
            }`}
          >
            {badgeTone === 'lock' ? (
              <Lock aria-hidden="true" className="size-3" />
            ) : (
              <Eye aria-hidden="true" className="size-3" />
            )}
            {badgeText}
          </span>
        )}
      </div>

      <div
        className={`rounded-[14px] border-2 border-dashed px-4 py-6 text-center transition-colors sm:px-6 ${
          isDragging ? 'border-[#2f7d7e] bg-[#edf6f2]' : 'border-[#d9e1e0] bg-[#fbfdfc]'
        }`}
        onDragEnter={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragOver={(event) => event.preventDefault()}
        onDragLeave={(event) => {
          event.preventDefault();
          setIsDragging(false);
        }}
        onDrop={(event) => {
          event.preventDefault();
          setIsDragging(false);
          if (event.dataTransfer.files.length) {
            onAddFiles(event.dataTransfer.files);
          }
        }}
      >
        {isUploading ? (
          <Loader2 className="mx-auto size-6 animate-spin text-[#2f7d7e]" />
        ) : (
          <Download
            aria-hidden="true"
            className="mx-auto size-6 text-[#9aa8ae]"
            strokeWidth={1.7}
          />
        )}
        <p className="mt-2 font-manrope text-sm text-[#607d8b]">
          {isUploading ? (
            'Uploading file...'
          ) : (
            <>
              Drag &amp; drop files here, or{' '}
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="cursor-pointer font-semibold text-[#2f7d7e] underline-offset-2 hover:underline"
              >
                browse to upload
              </button>
            </>
          )}
        </p>
        <p className="mt-1 font-manrope text-xs text-[#9aa8ae]">{helperText}</p>
        <input
          ref={inputRef}
          accept={accept}
          className="sr-only"
          multiple
          disabled={isUploading}
          type="file"
          onChange={(event) => {
            if (event.target.files?.length) onAddFiles(event.target.files);
            event.target.value = '';
          }}
        />
      </div>

      {files.length > 0 && (
        <ul className="divide-y divide-[#e7eceb] overflow-hidden rounded-[14px] border border-[#e7eceb] bg-white">
          {files.map((file, index) => (
            <li key={`${file.url}-${index}`} className="flex items-center gap-3 p-3">
              <FileText aria-hidden="true" className="size-4 shrink-0 text-[#2f7d7e]" />
              <span className="min-w-0 flex-1 truncate font-manrope text-sm text-[#263238]">
                {file.name}
              </span>
              <span className="shrink-0 font-manrope text-xs text-[#607d8b]">
                {formatFileSize(file.size)}
              </span>
              <button
                type="button"
                aria-label={`Remove ${file.name}`}
                onClick={() => onRemoveFile(index)}
                className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-[10px] text-[#607d8b] hover:bg-[#fee2e2] hover:text-[#dc2626]"
              >
                <X aria-hidden="true" size={15} strokeWidth={1.8} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function SingleResourceForm() {
  const router = useRouter();
  const coverInputRef = useRef<HTMLInputElement>(null);

  const {
    title,
    summary,
    category,
    categories: storeCategories,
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
    previews: storePreviews,
    relatedActivitiesIds,
    relatedResourcesIds,
    seoTitle,
    seoDescription,
    status: storeStatus,
    scheduledPublishAt: storeScheduledPublishAt,
    editingResourceId,
    resetForm,
  } = useResourceFormStore();

  const initialCategories =
    storeCategories.length > 0 ? storeCategories : category ? [category] : [];

  const [selectedCategories, setSelectedCategories] = useState<string[]>(initialCategories);
  const [categoryError, setCategoryError] = useState<string | null>(null);
  const [contentOrFileError, setContentOrFileError] = useState<string | null>(null);

  const [currentCoverUrl, setCurrentCoverUrl] = useState(coverImageUrl);
  const [currentCoverName, setCurrentCoverName] = useState(coverImageName);
  const [isDraggingCover, setIsDraggingCover] = useState(false);
  const [isUploadingCover, setIsUploadingCover] = useState(false);

  const [attachments, setAttachments] = useState<ResourceAttachment[]>(storeAttachments);
  const [isUploadingAttachments, setIsUploadingAttachments] = useState(false);

  const [previews, setPreviews] = useState<ResourceAttachment[]>(storePreviews);
  const [isUploadingPreviews, setIsUploadingPreviews] = useState(false);

  const [showWrittenContent, setShowWrittenContent] = useState(Boolean(content?.trim()));
  const [showPublishingOverrides, setShowPublishingOverrides] = useState(
    Boolean(seoTitle?.trim() || seoDescription?.trim() || readingTime?.trim())
  );

  const availableCategoryOptions = Array.from(
    new Set([...PARENT_RESOURCE_CATEGORIES, ...selectedCategories])
  );
  const availableTypeOptions =
    resourceType === 'PDF' ? [...RESOURCE_TYPES, 'PDF' as UiResourceType] : RESOURCE_TYPES;

  const [activeAction, setActiveAction] = useState<
    'draft' | 'schedule' | 'publish' | 'cancel-schedule' | null
  >(null);

  const uploadCoverMutation = useUploadParentResourceFile();
  const uploadAttachmentMutation = useUploadResourceAttachment();
  const createResourceMutation = useCreateParentResource();
  const updateResourceMutation = useUpdateParentResource();
  const { saveDraft, isSavingDraft } = useSaveResourceDraft();

  const isBusy =
    isUploadingCover ||
    isUploadingAttachments ||
    isUploadingPreviews ||
    createResourceMutation.isPending ||
    updateResourceMutation.isPending ||
    isSavingDraft;

  function toggleCategory(cat: string) {
    setSelectedCategories((prev) => {
      const next = prev.includes(cat) ? prev.filter((item) => item !== cat) : [...prev, cat];
      if (next.length > 0) setCategoryError(null);
      return next;
    });
  }

  async function handleUploadCover(file: File) {
    if (file.size > MAX_UPLOAD_SIZE) {
      toast.error(`“${file.name}” exceeds the 5 MB upload limit.`);
      return;
    }
    if (!isAcceptedCoverImage(file)) {
      toast.error('Please upload a PNG, JPG, JPEG, WEBP, or GIF cover image.');
      return;
    }
    setCurrentCoverName(file.name);
    setIsUploadingCover(true);
    try {
      const result = await uploadCoverMutation.mutateAsync(file);
      setCurrentCoverUrl(result.url);
      toast.success('Cover image uploaded.');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Cover upload failed.';
      toast.error(message);
    } finally {
      setIsUploadingCover(false);
    }
  }

  async function uploadMultipleFiles(
    files: FileList | File[],
    setUploading: (flag: boolean) => void,
    onUploaded: (items: ResourceAttachment[]) => void,
    label: string
  ) {
    const validFiles = Array.from(files).filter((file) => {
      if (file.size > MAX_UPLOAD_SIZE) {
        toast.error(`“${file.name}” exceeds the 5 MB limit.`);
        return false;
      }
      if (!isAcceptedResourceFile(file)) {
        toast.error(`“${file.name}” must be a PDF or image (PNG, JPG, WEBP, GIF).`);
        return false;
      }
      return true;
    });

    if (!validFiles.length) return;

    setUploading(true);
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
      onUploaded(uploadedList);
      toast.success(
        `Uploaded ${uploadedList.length} ${label}${uploadedList.length === 1 ? '' : 's'}.`
      );
    }
    setUploading(false);
  }

  function buildPayload(
    values: Partial<SingleResourceValues>,
    status: 'PUBLISHED' | 'DRAFT' | 'SCHEDULED',
    scheduledPublishAt?: string | null
  ): CreateParentResourceInput {
    const nextIsFree = values.pricingMode !== 'paid';
    const parsedPrice = Number.parseFloat(values.price ?? '');
    const effectivePrice = nextIsFree
      ? null
      : Number.isFinite(parsedPrice) && parsedPrice >= 0
        ? parsedPrice
        : 0;

    const uiType = (values.resourceType || 'Article') as UiResourceType;

    return {
      title: (values.title ?? '').trim(),
      summary: (values.summary ?? '').trim(),
      category: selectedCategories[0] || '',
      categories: selectedCategories,
      resourceType: UI_TO_BACKEND_RESOURCE_TYPE[uiType] ?? 'ARTICLE',
      author: values.author?.trim() || 'Sarah K.',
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
      previews: previews.map(({ name, url, size, type }) => ({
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
      scheduledPublishAt: status === 'SCHEDULED' ? (scheduledPublishAt ?? null) : null,
    };
  }

  async function saveWithStatus(
    values: SingleResourceValues,
    targetStatus: 'PUBLISHED' | 'SCHEDULED',
    scheduledIso?: string
  ) {
    let hasCustomError = false;
    if (selectedCategories.length === 0) {
      setCategoryError('Please select at least one category.');
      hasCustomError = true;
    } else {
      setCategoryError(null);
    }

    const hasAttachments = attachments.length > 0;
    const hasWrittenBody = Boolean(values.content?.trim());
    if (!hasAttachments && !hasWrittenBody) {
      setContentOrFileError(
        'Upload at least one finished resource PDF/file or add optional written body text.'
      );
      hasCustomError = true;
    } else {
      setContentOrFileError(null);
    }

    if (hasCustomError) {
      toast.error('Please complete the highlighted fields before continuing.');
      return;
    }

    setActiveAction(targetStatus === 'SCHEDULED' ? 'schedule' : 'publish');
    const payload = buildPayload(values, targetStatus, scheduledIso);

    try {
      if (editingResourceId) {
        await updateResourceMutation.mutateAsync({
          id: editingResourceId,
          input: payload,
        });
        toast.success(
          targetStatus === 'SCHEDULED'
            ? `“${payload.title}” scheduled for publication!`
            : `“${payload.title}” updated successfully!`
        );
      } else {
        await createResourceMutation.mutateAsync(payload);
        toast.success(
          targetStatus === 'SCHEDULED'
            ? `“${payload.title}” scheduled for publication!`
            : `“${payload.title}” published successfully!`
        );
      }
      resetForm();
      router.push('/dashboard/admin/parent-resources');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to save resource.';
      toast.error(message);
    } finally {
      setActiveAction(null);
    }
  }

  async function handlePublishSubmit(values: SingleResourceValues) {
    await saveWithStatus(values, 'PUBLISHED');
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
          Add categories, upload finished PDFs or guides, and configure pricing on one page.
        </p>
      </div>

      <DynamicForm
        key={editingResourceId ?? 'new-resource'}
        defaultValues={{
          title: title || '',
          summary: summary || '',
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
          const currentAuthor = form.watch('author') || 'Sarah K.';
          const currentDate = form.watch('resourceDate') || toDateInputValue();

          return (
            <div className="mt-6 space-y-6">
              {/* 1. Core Details & Categories */}
              <section className="rounded-2xl border border-[#e7eceb] bg-white p-4 shadow-[0_4px_6px_rgba(0,0,0,0.04)] sm:p-6">
                <h2 className="font-nunito text-lg font-bold text-[#174a4d]">Resource Details</h2>

                <div className="mt-4 space-y-5">
                  <label className="block">
                    <span className="font-manrope text-sm font-semibold text-[#263238]">
                      Title *
                    </span>
                    <input
                      {...form.register('title')}
                      className={`mt-1.5 ${inputClassName}`}
                      placeholder="e.g. Big Emotions Calm-Down Visual Toolkit"
                    />
                    {form.formState.errors.title && (
                      <span className="mt-1 block font-manrope text-xs text-[#b24b4b]">
                        {form.formState.errors.title.message}
                      </span>
                    )}
                  </label>

                  <label className="block">
                    <span className="font-manrope text-sm font-semibold text-[#263238]">
                      Brief Summary *
                    </span>
                    <textarea
                      {...form.register('summary')}
                      rows={3}
                      className="mt-1.5 w-full resize-y rounded-[14px] border border-[#d9e1e0] bg-white px-3.75 py-2.75 font-manrope text-sm leading-5.25 text-[#263238] shadow-[0_1px_2px_rgba(16,24,40,0.05)] outline-none placeholder:text-[#9aa8ae] focus:border-[#2f7d7e]"
                      placeholder="Shown on storefront cards and preview header..."
                    />
                    {form.formState.errors.summary && (
                      <span className="mt-1 block font-manrope text-xs text-[#b24b4b]">
                        {form.formState.errors.summary.message}
                      </span>
                    )}
                  </label>

                  {/* Multi-select Categories */}
                  <fieldset>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <legend className="font-manrope text-sm font-semibold text-[#263238]">
                        Categories *{' '}
                        <span className="font-normal text-[#607d8b]">(Select one or more)</span>
                      </legend>
                      {selectedCategories.length > 0 && (
                        <span className="font-manrope text-xs font-medium text-[#2f7d7e]">
                          {selectedCategories.length} selected
                        </span>
                      )}
                    </div>
                    <div className="mt-2 grid gap-2 sm:grid-cols-2">
                      {availableCategoryOptions.map((cat) => {
                        const checked = selectedCategories.includes(cat);
                        return (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => toggleCategory(cat)}
                            aria-pressed={checked}
                            className={`flex min-h-10 cursor-pointer items-center gap-2.5 rounded-[14px] border px-3 py-2 text-left font-manrope text-xs font-medium transition-colors sm:text-sm ${
                              checked
                                ? 'border-[#2f7d7e] bg-[rgba(47,125,126,0.08)] text-[#174a4d]'
                                : 'border-[#e7eceb] bg-white text-[#515b60] hover:border-[#accbcb]'
                            }`}
                          >
                            <span
                              className={`grid size-4 shrink-0 place-items-center rounded border ${
                                checked
                                  ? 'border-[#2f7d7e] bg-[#2f7d7e] text-white'
                                  : 'border-[#cbd5d1] bg-white'
                              }`}
                            >
                              {checked && <Check aria-hidden="true" className="size-3" />}
                            </span>
                            <span className="leading-snug">{cat}</span>
                          </button>
                        );
                      })}
                    </div>
                    {categoryError && (
                      <span className="mt-1.5 block font-manrope text-xs text-[#b24b4b]">
                        {categoryError}
                      </span>
                    )}
                  </fieldset>

                  {/* Resource Type */}
                  <fieldset>
                    <legend className="font-manrope text-sm font-semibold text-[#263238]">
                      Resource Type *
                    </legend>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {availableTypeOptions.map((type) => {
                        const selected = selectedType === type;
                        return (
                          <label
                            key={type}
                            className={`inline-flex h-9.5 cursor-pointer items-center gap-1.5 rounded-[14px] border px-3.5 font-manrope text-sm font-medium transition-colors ${
                              selected
                                ? 'border-[#2f7d7e] bg-[rgba(47,125,126,0.08)] text-[#174a4d]'
                                : 'border-[#e7eceb] bg-white text-[#607d8b] hover:border-[#accbcb]'
                            }`}
                          >
                            <FileText aria-hidden="true" size={14} strokeWidth={1.7} />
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

                  {/* Pricing Option (Price input ONLY for paid items) */}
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
                            placeholder="e.g. 9.99"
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
                </div>
              </section>

              {/* 2. Drag & Drop Files: Cover Image, Finished PDFs, Optional Previews */}
              <section className="space-y-6 rounded-2xl border border-[#e7eceb] bg-white p-4 shadow-[0_4px_6px_rgba(0,0,0,0.04)] sm:p-6">
                <div>
                  <h2 className="font-nunito text-lg font-bold text-[#174a4d]">
                    Files &amp; Media
                  </h2>
                  <p className="mt-0.5 font-manrope text-sm text-[#607d8b]">
                    Drag and drop your cover image, finished resource PDFs, and optional sample
                    previews. No need to re-type document text.
                  </p>
                </div>

                {/* Cover Image Drag & Drop */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-manrope text-sm font-semibold text-[#263238]">
                      Cover Image <span className="font-normal text-[#7d8488]">(optional)</span>
                    </span>
                    {currentCoverUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          setCurrentCoverUrl('');
                          setCurrentCoverName('');
                        }}
                        className="cursor-pointer font-manrope text-xs font-medium text-[#b24b4b] hover:underline"
                      >
                        Remove cover
                      </button>
                    )}
                  </div>

                  <div
                    className={`flex flex-col items-center justify-center rounded-[14px] border-2 border-dashed px-4 py-5 text-center transition-colors sm:flex-row sm:justify-between sm:text-left ${
                      isDraggingCover
                        ? 'border-[#2f7d7e] bg-[#edf6f2]'
                        : 'border-[#d9e1e0] bg-[#fbfdfc]'
                    }`}
                    onDragEnter={(event) => {
                      event.preventDefault();
                      setIsDraggingCover(true);
                    }}
                    onDragOver={(event) => event.preventDefault()}
                    onDragLeave={(event) => {
                      event.preventDefault();
                      setIsDraggingCover(false);
                    }}
                    onDrop={(event) => {
                      event.preventDefault();
                      setIsDraggingCover(false);
                      const file = event.dataTransfer.files?.[0];
                      if (file) void handleUploadCover(file);
                    }}
                  >
                    <div className="flex items-center gap-3">
                      {currentCoverUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={currentCoverUrl}
                          alt="Cover preview"
                          className="size-14 shrink-0 rounded-xl border border-[#e7eceb] object-cover"
                        />
                      ) : (
                        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-[#edf6f2] text-[#2f7d7e]">
                          {isUploadingCover ? (
                            <Loader2 className="size-5 animate-spin" />
                          ) : (
                            <ImageUp className="size-5" />
                          )}
                        </span>
                      )}
                      <div>
                        <p className="font-manrope text-sm text-[#263238]">
                          {isUploadingCover
                            ? 'Uploading cover image...'
                            : currentCoverName ||
                              (currentCoverUrl ? 'Cover image ready' : 'Drag & drop cover image')}
                        </p>
                        <p className="font-manrope text-xs text-[#9aa8ae]">
                          PNG, JPG, WEBP, or GIF · Max 5 MB
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={isUploadingCover}
                      onClick={() => coverInputRef.current?.click()}
                      className="mt-3 inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-[#accbcb] bg-white px-4 font-manrope text-xs font-semibold text-[#174a4d] hover:bg-[#edf6f2] sm:mt-0"
                    >
                      <Upload className="size-3.5" />
                      {currentCoverUrl ? 'Replace Image' : 'Browse Image'}
                    </button>

                    <input
                      ref={coverInputRef}
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      className="sr-only"
                      type="file"
                      disabled={isUploadingCover}
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        if (file) void handleUploadCover(file);
                        event.target.value = '';
                      }}
                    />
                  </div>
                </div>

                {/* Finished Resource PDFs / Files */}
                <ResourceFileDropzone
                  title="Finished Resource Files (PDFs & Materials)"
                  description="Upload finished PDFs, worksheets, printables, or bundles delivered to users."
                  badgeText={
                    pricingMode === 'paid' ? 'Locked until purchase' : 'Unlocked after free claim'
                  }
                  badgeTone="lock"
                  accept=".pdf,.png,.jpg,.jpeg,.webp,.gif"
                  helperText="Drag & drop or browse · PDF, PNG, JPG, WEBP, GIF · Max 5 MB per file"
                  files={attachments}
                  isUploading={isUploadingAttachments}
                  onAddFiles={(files) => {
                    void uploadMultipleFiles(
                      files,
                      setIsUploadingAttachments,
                      (uploaded) => {
                        setAttachments((prev) => [...prev, ...uploaded]);
                        setContentOrFileError(null);
                      },
                      'resource file'
                    );
                  }}
                  onRemoveFile={(index) =>
                    setAttachments((prev) => prev.filter((_, i) => i !== index))
                  }
                />

                {contentOrFileError && (
                  <p className="rounded-xl border border-[#f5c6c6] bg-[#fff5f5] px-3.5 py-2.5 font-manrope text-xs font-medium text-[#b24b4b]">
                    {contentOrFileError}
                  </p>
                )}

                {/* Optional Previews */}
                <ResourceFileDropzone
                  title="Optional Preview Files"
                  description="Optional sample pages or preview images shown publicly before purchase."
                  badgeText="Public preview"
                  badgeTone="public"
                  accept=".pdf,.png,.jpg,.jpeg,.webp,.gif"
                  helperText="Drag & drop or browse · PNG, JPG, WEBP, GIF, or sample PDF · Max 5 MB"
                  files={previews}
                  isUploading={isUploadingPreviews}
                  onAddFiles={(files) => {
                    void uploadMultipleFiles(
                      files,
                      setIsUploadingPreviews,
                      (uploaded) => setPreviews((prev) => [...prev, ...uploaded]),
                      'preview file'
                    );
                  }}
                  onRemoveFile={(index) =>
                    setPreviews((prev) => prev.filter((_, i) => i !== index))
                  }
                />
              </section>

              {/* 3. Optional Written Article Content (No duplicate entry required for PDFs) */}
              <section className="rounded-2xl border border-[#e7eceb] bg-white shadow-[0_4px_6px_rgba(0,0,0,0.04)]">
                <button
                  type="button"
                  onClick={() => setShowWrittenContent((prev) => !prev)}
                  className="flex w-full cursor-pointer items-center justify-between gap-3 p-4 text-left sm:p-6"
                >
                  <div>
                    <h2 className="font-nunito text-base font-bold text-[#174a4d] sm:text-lg">
                      Written Article Body{' '}
                      <span className="font-manrope text-xs font-normal text-[#7d8488]">
                        (optional — skip when uploading finished PDFs)
                      </span>
                    </h2>
                    <p className="mt-0.5 font-manrope text-xs text-[#607d8b]">
                      Only needed for web articles or supplemental notes shown after unlock.
                    </p>
                  </div>
                  <ChevronDown
                    className={`size-5 shrink-0 text-[#607d8b] transition-transform ${
                      showWrittenContent ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {showWrittenContent && (
                  <div className="border-t border-[#e7eceb] px-4 pb-5 pt-4 sm:px-6">
                    <textarea
                      {...form.register('content', {
                        onChange: () => {
                          if (contentOrFileError) setContentOrFileError(null);
                        },
                      })}
                      rows={9}
                      className="w-full resize-y rounded-xl border border-[#e7eceb] bg-[#f4f8f6] px-3.75 py-3 font-manrope text-sm leading-6 text-[#263238] outline-none placeholder:text-[rgba(38,50,56,0.5)] focus:border-[#2f7d7e] focus:bg-white"
                      placeholder="Write optional article content or guidance here..."
                    />
                  </div>
                )}
              </section>

              {/* 4. Optional Publishing Defaults, Reading Time & SEO Overrides */}
              <section className="rounded-2xl border border-[#e7eceb] bg-white shadow-[0_4px_6px_rgba(0,0,0,0.04)]">
                <button
                  type="button"
                  onClick={() => setShowPublishingOverrides((prev) => !prev)}
                  className="flex w-full cursor-pointer items-center justify-between gap-3 p-4 text-left sm:p-6"
                >
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#edf6f2] text-[#2f7d7e]">
                      <Settings2 className="size-4.5" />
                    </span>
                    <div>
                      <h2 className="font-nunito text-base font-bold text-[#174a4d] sm:text-lg">
                        Publishing &amp; SEO Overrides{' '}
                        <span className="font-manrope text-xs font-normal text-[#7d8488]">
                          (optional)
                        </span>
                      </h2>
                      <p className="mt-0.5 font-manrope text-xs text-[#607d8b]">
                        Defaults: Author <strong className="text-[#263238]">{currentAuthor}</strong>
                        {' · '}Publish Date{' '}
                        <strong className="text-[#263238]">{currentDate}</strong>
                        {' · '}Reading time &amp; SEO auto-handled if blank
                      </p>
                    </div>
                  </div>
                  <ChevronDown
                    className={`size-5 shrink-0 text-[#607d8b] transition-transform ${
                      showPublishingOverrides ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {showPublishingOverrides && (
                  <div className="space-y-4 border-t border-[#e7eceb] px-4 pb-6 pt-4 sm:px-6">
                    <div className="grid gap-4 sm:grid-cols-3">
                      <label className="block">
                        <span className="font-manrope text-sm font-semibold text-[#263238]">
                          Author
                        </span>
                        <input
                          {...form.register('author')}
                          placeholder="Sarah K."
                          className={`mt-1.5 ${inputClassName}`}
                        />
                      </label>

                      <label className="block">
                        <span className="font-manrope text-sm font-semibold text-[#263238]">
                          Publish Date
                        </span>
                        <input
                          type="date"
                          {...form.register('resourceDate')}
                          className={`mt-1.5 ${inputClassName}`}
                        />
                      </label>

                      <label className="block">
                        <span className="font-manrope text-sm font-semibold text-[#263238]">
                          Article Reading Time
                        </span>
                        <input
                          {...form.register('readingTime')}
                          placeholder="e.g. 6 min read (optional)"
                          className={`mt-1.5 ${inputClassName}`}
                        />
                      </label>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <label className="block">
                        <span className="font-manrope text-sm font-semibold text-[#263238]">
                          SEO Title
                        </span>
                        <input
                          {...form.register('seoTitle')}
                          placeholder="Defaults to resource title if blank"
                          className={`mt-1.5 ${inputClassName}`}
                        />
                      </label>

                      <label className="block">
                        <span className="font-manrope text-sm font-semibold text-[#263238]">
                          SEO Description (max 155 chars)
                        </span>
                        <input
                          {...form.register('seoDescription')}
                          maxLength={155}
                          placeholder="Defaults to brief summary if blank"
                          className={`mt-1.5 ${inputClassName}`}
                        />
                        {form.formState.errors.seoDescription && (
                          <span className="mt-1 block font-manrope text-xs text-[#b24b4b]">
                            {form.formState.errors.seoDescription.message}
                          </span>
                        )}
                      </label>
                    </div>
                  </div>
                )}
              </section>

              <ScheduleActionBar
                backHref="/dashboard/admin/parent-resources"
                currentStatus={storeStatus}
                currentScheduledAt={storeScheduledPublishAt}
                isEditMode={Boolean(editingResourceId)}
                isBusy={isBusy}
                activeAction={activeAction}
                onSaveDraft={async () => {
                  setActiveAction('draft');
                  try {
                    const values = form.getValues();
                    const payload = buildPayload(values, 'DRAFT', null);
                    await saveDraft(payload);
                  } finally {
                    setActiveAction(null);
                  }
                }}
                onSchedule={(scheduledIso) => {
                  void form.handleSubmit((values) =>
                    saveWithStatus(values, 'SCHEDULED', scheduledIso)
                  )();
                }}
                onCancelSchedule={async () => {
                  if (!editingResourceId) return;
                  setActiveAction('cancel-schedule');
                  try {
                    await updateResourceMutation.mutateAsync({
                      id: editingResourceId,
                      input: { status: 'DRAFT', scheduledPublishAt: null },
                    });
                    toast.success('Schedule cancelled and moved back to Draft.');
                    resetForm();
                    router.push('/dashboard/admin/parent-resources');
                  } catch (err: unknown) {
                    toast.error(err instanceof Error ? err.message : 'Failed to cancel schedule.');
                  } finally {
                    setActiveAction(null);
                  }
                }}
                onPublishNow={() => {
                  void form.handleSubmit((values) => saveWithStatus(values, 'PUBLISHED'))();
                }}
              />
            </div>
          );
        }}
      </DynamicForm>
    </section>
  );
}
