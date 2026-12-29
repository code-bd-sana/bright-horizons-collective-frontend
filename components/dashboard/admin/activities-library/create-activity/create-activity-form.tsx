'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import {
  BookOpen,
  ClipboardList,
  Eye,
  FileText,
  Gift,
  ImageUp,
  Plus,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import {
  useCreateActivity,
  useUpdateActivity,
  useUploadActivityImage,
} from '@/features/activities/hooks/activities.mutations';
import type {
  Activity,
  ActivityInstruction,
  ActivityMaterial,
  CreateActivityInput,
} from '@/features/activities/model/activity.types';
import { ActivityFormSection } from './activity-form-section';
import { ActivityFormSelect } from './activity-form-select';
import { ScheduleActionBar } from '@/components/dashboard/admin/scheduling/schedule-action-controls';

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ALWAYS_FREE_ACCESS = ['LITTLE_STEPS', 'GROW_TOGETHER', 'PERSONALIZED_PATHWAYS'];

const categoryOptions = [
  { label: 'Fine Motor', value: 'Fine Motor' },
  { label: 'Gross Motor', value: 'Gross Motor' },
  { label: 'Sensory', value: 'Sensory' },
  { label: 'Coordination', value: 'Coordination' },
  { label: 'Visual-Motor', value: 'Visual-Motor' },
  { label: 'Speech & Language', value: 'Speech & Language' },
  { label: 'Social-Emotional', value: 'Social-Emotional' },
  { label: 'Self Regulation', value: 'Self Regulation' },
  { label: 'Other', value: 'Other' },
] as const;

const difficultyOptions = [
  { label: 'Easy', value: 'EASY' },
  { label: 'Moderate', value: 'MODERATE' },
  { label: 'Challenging', value: 'CHALLENGING' },
] as const;

const ageYearOptions = Array.from({ length: 18 }, (_, i) => ({
  label: `${i} ${i === 1 ? 'Year' : 'Years'}`,
  value: String(i),
}));

const ageMonthOptions = Array.from({ length: 13 }, (_, i) => ({
  label: `${i} ${i === 1 ? 'Month' : 'Months'}`,
  value: String(i),
}));

function decomposeAgeMonths(
  totalMonths?: number | null,
  fallbackYears = 0,
  fallbackMonths = 0
): { years: string; months: string } {
  if (totalMonths === undefined || totalMonths === null || isNaN(totalMonths)) {
    return { years: String(fallbackYears), months: String(fallbackMonths) };
  }
  const safeMonths = Math.max(0, Math.min(216, totalMonths));
  if (safeMonths > 204) {
    return { years: '17', months: String(safeMonths - 17 * 12) };
  }
  const y = Math.floor(safeMonths / 12);
  const m = safeMonths % 12;
  return { years: String(y), months: String(m) };
}

function parseMaterialsText(raw: string): ActivityMaterial[] {
  return raw
    .split(/[\r\n,]+/)
    .map((item) =>
      item
        .trim()
        .replace(/^[-*•]\s*/, '')
        .trim()
    )
    .filter(Boolean)
    .map((name) => ({ name }));
}

function formatMaterialsToText(activity?: Activity): string {
  if (!activity) return '';
  if (Array.isArray(activity.materialsNeeded) && activity.materialsNeeded.length > 0) {
    const names = activity.materialsNeeded
      .map((item) => (typeof item === 'string' ? item : item?.name))
      .filter((name): name is string => Boolean(name && name.trim()));
    if (names.length > 0) return names.join('\n');
  }
  return activity.materialsSummary?.trim() ?? '';
}

function mergeGoalAndObjective(activity?: Activity): string {
  if (!activity) return '';
  const goal = activity.developmentGoal?.trim() ?? '';
  const objective = activity.learningObjective?.trim() ?? '';
  if (!objective) return goal;
  if (!goal) return objective;
  if (goal.toLowerCase().includes(objective.toLowerCase())) return goal;
  return `${goal}\n\nLearning Objective: ${objective}`;
}

function mergeTipsAndModifications(activity?: Activity): string {
  if (!activity) return '';
  const parts: string[] = [];
  if (activity.parentTips?.trim()) {
    parts.push(activity.parentTips.trim());
  }
  const easier = activity.makeItEasier?.trim();
  if (easier) {
    parts.push(/^make it easier:/i.test(easier) ? easier : `Make it Easier: ${easier}`);
  }
  const harder = activity.makeItHarder?.trim();
  if (harder) {
    parts.push(/^make it harder:/i.test(harder) ? harder : `Make it Harder: ${harder}`);
  }
  return parts.join('\n');
}

function parseInstructionBlock(block: string): ActivityInstruction | null {
  const cleanedLines = block
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  if (cleanedLines.length === 0) return null;

  const firstLine = cleanedLines[0]
    .replace(/^(?:step\s*\d+[:.)\-]?|\d+[.)]|[-*•])\s+/i, '')
    .replace(/^\*\*(.+?)\*\*$/, '$1')
    .trim();

  if (cleanedLines.length > 1) {
    const rest = cleanedLines.slice(1).join('\n').trim();
    return {
      title: firstLine || rest,
      description: firstLine ? rest : '',
    };
  }

  const colonMatch = firstLine.match(/^([^:]{2,80}):\s+(.+)$/);
  if (colonMatch) {
    return {
      title: colonMatch[1].trim(),
      description: colonMatch[2].trim(),
    };
  }

  return { title: firstLine, description: '' };
}

function parseFormattedInstructions(raw: string): ActivityInstruction[] {
  const normalized = raw.replace(/\r\n/g, '\n').trim();
  if (!normalized) return [];

  const lines = normalized.split('\n');
  const stepHeaderRegex = /^(?:step\s*\d+[:.)\-]?|\d+[.)])\s+/i;
  const hasNumberedSteps = lines.some((line) => stepHeaderRegex.test(line.trim()));

  if (hasNumberedSteps) {
    const blocks: string[] = [];
    let current: string[] = [];
    for (const line of lines) {
      if (stepHeaderRegex.test(line.trim()) && current.length > 0) {
        blocks.push(current.join('\n'));
        current = [line];
      } else {
        current.push(line);
      }
    }
    if (current.length > 0) blocks.push(current.join('\n'));
    return blocks
      .map(parseInstructionBlock)
      .filter((step): step is ActivityInstruction => Boolean(step && step.title.trim()));
  }

  const paragraphBlocks = normalized.split(/\n\s*\n/).filter((b) => b.trim().length > 0);
  if (paragraphBlocks.length > 1) {
    return paragraphBlocks
      .map(parseInstructionBlock)
      .filter((step): step is ActivityInstruction => Boolean(step && step.title.trim()));
  }

  return lines
    .map((line) => line.trim())
    .filter(Boolean)
    .map(parseInstructionBlock)
    .filter((step): step is ActivityInstruction => Boolean(step && step.title.trim()));
}

function formatInstructionsToText(
  instructions?: Array<ActivityInstruction | string> | null
): string {
  if (!Array.isArray(instructions) || instructions.length === 0) return '';
  const hasDescriptions = instructions.some(
    (item) => typeof item !== 'string' && Boolean(item?.description?.trim())
  );
  return instructions
    .map((item, idx) => {
      if (typeof item === 'string') return `${idx + 1}. ${item.trim()}`;
      const title = item?.title?.trim() ?? '';
      const desc = item?.description?.trim() ?? '';
      if (!title && !desc) return '';
      if (desc) return `${idx + 1}. ${title}\n${desc}`;
      return `${idx + 1}. ${title}`;
    })
    .filter(Boolean)
    .join(hasDescriptions ? '\n\n' : '\n');
}

function toDateInputValue(dateStr?: string | Date | null): string {
  if (!dateStr) return new Date().toISOString().split('T')[0];
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return new Date().toISOString().split('T')[0];
    return d.toISOString().split('T')[0];
  } catch {
    return new Date().toISOString().split('T')[0];
  }
}

const activityFormSchema = z
  .object({
    title: z.string().trim().min(1, 'Please enter an activity title.').max(200),
    shortDescription: z.string().trim().min(1, 'Please enter a short description.').max(5000),
    category: z.string().min(1, 'Please select a development category.'),
    customCategory: z.string(),
    activityDate: z.string().min(1, 'Please select a publication date.'),
    startAgeYears: z.string().min(1, 'Please select starting year.'),
    startAgeMonths: z.string().min(1, 'Please select starting month.'),
    endAgeYears: z.string().min(1, 'Please select ending year.'),
    endAgeMonths: z.string().min(1, 'Please select ending month.'),
    estimatedDuration: z.string().trim().min(1, 'Please enter an estimated duration.'),
    difficultyLevel: z.enum(['EASY', 'MODERATE', 'CHALLENGING']),
    developmentGoal: z
      .string()
      .trim()
      .min(1, 'Please describe the learning objective and development goal.'),
    materialsText: z.string().trim().min(1, 'Please list at least one material.'),
    instructionsText: z.string().trim().min(1, 'Please enter activity instructions.'),
    parentTips: z.string(),
    safetyNotes: z.string(),
  })
  .refine(
    (val) => {
      const startTotal = Number(val.startAgeYears) * 12 + Number(val.startAgeMonths);
      const endTotal = Number(val.endAgeYears) * 12 + Number(val.endAgeMonths);
      return endTotal >= startTotal;
    },
    {
      message: 'Ending age must be greater than or equal to starting age.',
      path: ['endAgeYears'],
    }
  )
  .refine((val) => val.category !== 'Other' || Boolean(val.customCategory.trim()), {
    message: 'Please enter the custom development category.',
    path: ['customCategory'],
  })
  .refine((val) => parseMaterialsText(val.materialsText).length > 0, {
    message: 'Please list at least one material.',
    path: ['materialsText'],
  })
  .refine((val) => parseFormattedInstructions(val.instructionsText).length > 0, {
    message: 'Please add at least one instruction step.',
    path: ['instructionsText'],
  });

type ActivityFormValues = z.infer<typeof activityFormSchema>;

const labelClassName = 'font-nunito text-sm font-medium leading-5 text-[#263238]';
const inputClassName =
  'mt-1.5 h-11 w-full rounded-xl border border-[#e1e8e6] bg-[#f4f8f7] px-3.5 font-nunito text-sm font-medium leading-5 text-[#263238] outline-none transition-colors placeholder:text-[#9ba6ab] focus:border-[#2f7d7e]';
const textareaClassName =
  'mt-1.5 w-full resize-y rounded-xl border border-[#e1e8e6] bg-[#f4f8f7] px-3.5 py-3 font-nunito text-sm font-medium leading-5 text-[#263238] outline-none transition-colors placeholder:text-[#9ba6ab] focus:border-[#2f7d7e]';

function getInitialFormValues(activity?: Activity, isDuplicate = false): ActivityFormValues {
  if (!activity) {
    return {
      title: '',
      shortDescription: '',
      category: '',
      customCategory: '',
      activityDate: toDateInputValue(),
      startAgeYears: '0',
      startAgeMonths: '0',
      endAgeYears: '3',
      endAgeMonths: '0',
      estimatedDuration: '',
      difficultyLevel: 'EASY',
      developmentGoal: '',
      materialsText: '',
      instructionsText: '',
      parentTips: '',
      safetyNotes: '',
    };
  }

  const isStandard = categoryOptions.some(
    (opt) =>
      opt.value !== 'Other' &&
      opt.value.toLowerCase() === activity.developmentCategory?.toLowerCase()
  );
  const matchedCategory = isStandard
    ? (categoryOptions.find(
        (opt) => opt.value.toLowerCase() === activity.developmentCategory.toLowerCase()
      )?.value ?? activity.developmentCategory)
    : 'Other';

  const startAge = decomposeAgeMonths(activity.minAgeMonths, 0, 0);
  const endAge = decomposeAgeMonths(activity.maxAgeMonths, 3, 0);

  return {
    title: isDuplicate ? `${activity.title} (Copy)` : activity.title,
    shortDescription: activity.shortDescription ?? '',
    category: matchedCategory,
    customCategory: isStandard ? '' : activity.developmentCategory,
    activityDate: isDuplicate
      ? toDateInputValue()
      : toDateInputValue(activity.activityDate || activity.createdAt),
    startAgeYears: startAge.years,
    startAgeMonths: startAge.months,
    endAgeYears: endAge.years,
    endAgeMonths: endAge.months,
    estimatedDuration: activity.estimatedDuration ?? '',
    difficultyLevel: activity.difficultyLevel ?? 'EASY',
    developmentGoal: mergeGoalAndObjective(activity),
    materialsText: formatMaterialsToText(activity),
    instructionsText: formatInstructionsToText(activity.instructions),
    parentTips: mergeTipsAndModifications(activity),
    safetyNotes: activity.safetyNotes ?? '',
  };
}

type CreateActivityFormProps = {
  activity?: Activity;
  isDuplicate?: boolean;
};

export function CreateActivityForm({
  activity,
  isDuplicate = false,
}: CreateActivityFormProps = {}) {
  const router = useRouter();
  const isEditMode = Boolean(activity && !isDuplicate);

  const [activeAction, setActiveAction] = useState<
    'draft' | 'schedule' | 'publish' | 'cancel-schedule' | null
  >(null);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(
    activity?.featuredImageUrl ?? null
  );
  const [existingImageUrl, setExistingImageUrl] = useState<string | null>(
    activity?.featuredImageUrl ?? null
  );
  const [isDraggingImage, setIsDraggingImage] = useState(false);
  const [showInstructionsPreview, setShowInstructionsPreview] = useState(false);
  const objectUrlRef = useRef<string | null>(null);

  const createActivityMutation = useCreateActivity();
  const updateActivityMutation = useUpdateActivity();
  const uploadImageMutation = useUploadActivityImage();

  const isSubmitting =
    createActivityMutation.isPending ||
    updateActivityMutation.isPending ||
    uploadImageMutation.isPending;

  const form = useForm<ActivityFormValues>({
    resolver: zodResolver(activityFormSchema),
    mode: 'onBlur',
    defaultValues: getInitialFormValues(activity, isDuplicate),
  });

  const {
    register,
    control,
    getValues,
    setValue,
    handleSubmit,
    formState: { errors },
  } = form;

  const watchedCategory = useWatch({ control, name: 'category' });
  const watchedInstructions = useWatch({ control, name: 'instructionsText' });

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    };
  }, []);

  const applySelectedImage = (file: File | null) => {
    if (!file) return;
    if (file.size > MAX_IMAGE_SIZE) {
      toast.error('Image exceeds the 5 MB upload limit.');
      return;
    }
    if (
      !['image/png', 'image/jpeg', 'image/webp', 'image/gif'].includes(file.type) &&
      !/\.(png|jpe?g|webp|gif)$/i.test(file.name)
    ) {
      toast.error('Please upload a PNG, JPG, WebP, or GIF image.');
      return;
    }
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    objectUrlRef.current = URL.createObjectURL(file);
    setImagePreview(objectUrlRef.current);
    setSelectedImage(file);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    applySelectedImage(e.target.files?.[0] ?? null);
    e.target.value = '';
  };

  const clearImage = () => {
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    objectUrlRef.current = null;
    setImagePreview(null);
    setSelectedImage(null);
    setExistingImageUrl(null);
  };

  const appendInstructionStepTemplate = () => {
    const current = getValues('instructionsText') ?? '';
    const parsedCount = parseFormattedInstructions(current).length;
    const nextNumber = parsedCount + 1;
    const snippet = `${nextNumber}. Step title\nDescribe what to do in this step...`;
    const nextValue = current.trim() ? `${current.trim()}\n\n${snippet}` : snippet;
    setValue('instructionsText', nextValue, { shouldDirty: true, shouldValidate: true });
  };

  const handleFormSubmit = async (
    values: ActivityFormValues,
    targetStatus: 'DRAFT' | 'SCHEDULED' | 'PUBLISHED' = 'PUBLISHED',
    scheduledIso?: string | null
  ) => {
    setActiveAction(
      targetStatus === 'DRAFT' ? 'draft' : targetStatus === 'SCHEDULED' ? 'schedule' : 'publish'
    );
    try {
      let featuredImageUrl: string | undefined = existingImageUrl ?? undefined;

      if (selectedImage) {
        const uploadResult = await uploadImageMutation.mutateAsync(selectedImage);
        featuredImageUrl = uploadResult.url;
      } else if (!imagePreview) {
        featuredImageUrl = undefined;
      }

      const cleanMaterials = parseMaterialsText(values.materialsText);
      const cleanSteps = parseFormattedInstructions(values.instructionsText);
      const minAgeMonths = Number(values.startAgeYears) * 12 + Number(values.startAgeMonths);
      const maxAgeMonths = Number(values.endAgeYears) * 12 + Number(values.endAgeMonths);

      const resolvedActivityDate = values.activityDate
        ? new Date(values.activityDate).toISOString()
        : new Date().toISOString();

      const payload: CreateActivityInput = {
        title: values.title.trim(),
        shortDescription: values.shortDescription.trim(),
        learningObjective: '',
        developmentCategory:
          values.category === 'Other' ? values.customCategory.trim() : values.category,
        activityDate: resolvedActivityDate,
        minAgeMonths,
        maxAgeMonths,
        featuredImageUrl,
        developmentGoal: values.developmentGoal.trim(),
        materialsSummary: '',
        isOtDesigned: activity?.isOtDesigned ?? true,
        otDesigned: activity?.otDesigned ?? 'Therapist-approved',
        estimatedDuration: values.estimatedDuration.trim(),
        difficultyLevel: values.difficultyLevel,
        materialsNeeded: cleanMaterials,
        instructions: cleanSteps,
        makeItEasier: '',
        makeItHarder: '',
        parentTips: values.parentTips?.trim() || '',
        safetyNotes: values.safetyNotes?.trim() || '',
        accessLevel: ALWAYS_FREE_ACCESS,
        status: targetStatus,
        scheduledPublishAt: targetStatus === 'SCHEDULED' ? (scheduledIso ?? null) : null,
      };

      if (isEditMode && activity) {
        await updateActivityMutation.mutateAsync({
          id: activity.id,
          input: payload,
        });

        toast.success(
          targetStatus === 'PUBLISHED'
            ? `Activity “${values.title}” updated and published!`
            : targetStatus === 'SCHEDULED'
              ? `Activity “${values.title}” scheduled for publication!`
              : `Activity “${values.title}” updated as draft!`
        );
      } else {
        await createActivityMutation.mutateAsync(payload);

        toast.success(
          targetStatus === 'PUBLISHED'
            ? `Activity “${values.title}” has been published!`
            : targetStatus === 'SCHEDULED'
              ? `Activity “${values.title}” has been scheduled!`
              : `Activity “${values.title}” saved as draft!`
        );
      }

      router.push('/dashboard/admin/activities-library');
    } catch (error) {
      const err = error as Error;
      toast.error(err.message || 'Failed to save activity. Please try again.');
    } finally {
      setActiveAction(null);
    }
  };

  const submitWithStatus = (
    targetStatus: 'DRAFT' | 'SCHEDULED' | 'PUBLISHED',
    scheduledIso?: string
  ) => {
    void handleSubmit((values) => handleFormSubmit(values, targetStatus, scheduledIso))();
  };

  const handleCancelSchedule = async () => {
    if (!isEditMode || !activity) return;
    setActiveAction('cancel-schedule');
    try {
      await updateActivityMutation.mutateAsync({
        id: activity.id,
        input: { status: 'DRAFT', scheduledPublishAt: null },
      });
      toast.success('Schedule cancelled and activity moved back to Draft.');
      router.push('/dashboard/admin/activities-library');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to cancel schedule.');
    } finally {
      setActiveAction(null);
    }
  };

  const parsedPreviewSteps = showInstructionsPreview
    ? parseFormattedInstructions(watchedInstructions ?? '')
    : [];

  return (
    <form
      onSubmit={handleSubmit((values) => handleFormSubmit(values, 'PUBLISHED'))}
      className="min-w-0 space-y-5"
    >
      {/* Always Free & Auto Publication Notice */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#dceeee] bg-[#f2f9f7] px-4 py-3 text-xs text-[#174a4d] sm:text-sm">
        <div className="flex items-center gap-2 font-manrope font-semibold">
          <Gift className="size-4 shrink-0 text-[#2f7d7e]" />
          <span>
            Always Free — All activities are open to every family with no membership lock.
          </span>
        </div>
        <span className="font-manrope text-xs text-[#515b60]">
          Publication date is pre-filled with today&apos;s date.
        </span>
      </div>

      {/* 1. Overview & Media */}
      <ActivityFormSection title="Activity Overview & Media" icon={FileText}>
        <div className="space-y-5">
          <FormField label="Activity Title" required error={errors.title?.message}>
            <input
              {...register('title')}
              className={inputClassName}
              placeholder="e.g. Shape Puzzle Matching"
            />
          </FormField>

          <FormField label="Short Description" required error={errors.shortDescription?.message}>
            <textarea
              {...register('shortDescription')}
              rows={3}
              className={textareaClassName}
              placeholder="Brief overview shown on activity cards and the top of the activity page..."
            />
          </FormField>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <FormField label="Development Category" required error={errors.category?.message}>
              <Controller
                control={control}
                name="category"
                render={({ field }) => (
                  <div className="mt-1.5">
                    <ActivityFormSelect
                      value={field.value}
                      onChange={field.onChange}
                      placeholder="Select category"
                      options={categoryOptions}
                    />
                  </div>
                )}
              />
            </FormField>

            {watchedCategory === 'Other' ? (
              <FormField
                label="Custom Development Category"
                required
                error={errors.customCategory?.message}
              >
                <input
                  {...register('customCategory')}
                  placeholder="e.g. Cognitive Skills"
                  className={inputClassName}
                />
              </FormField>
            ) : (
              <FormField label="Difficulty Level" required error={errors.difficultyLevel?.message}>
                <Controller
                  control={control}
                  name="difficultyLevel"
                  render={({ field }) => (
                    <div className="mt-1.5">
                      <ActivityFormSelect
                        value={field.value}
                        onChange={field.onChange}
                        placeholder="Select difficulty"
                        options={difficultyOptions}
                      />
                    </div>
                  )}
                />
              </FormField>
            )}
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {watchedCategory === 'Other' && (
              <FormField label="Difficulty Level" required error={errors.difficultyLevel?.message}>
                <Controller
                  control={control}
                  name="difficultyLevel"
                  render={({ field }) => (
                    <div className="mt-1.5">
                      <ActivityFormSelect
                        value={field.value}
                        onChange={field.onChange}
                        placeholder="Select difficulty"
                        options={difficultyOptions}
                      />
                    </div>
                  )}
                />
              </FormField>
            )}

            <FormField
              label="Estimated Duration"
              required
              error={errors.estimatedDuration?.message}
            >
              <input
                {...register('estimatedDuration')}
                className={inputClassName}
                placeholder="e.g. 15 min, 20–30 min"
              />
            </FormField>

            <FormField label="Publication Date" required error={errors.activityDate?.message}>
              <input type="date" {...register('activityDate')} className={inputClassName} />
            </FormField>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className={labelClassName}>
                Starting Age <span className="text-[#df6b63]">*</span>
              </label>
              <div className="mt-1.5 grid grid-cols-2 gap-3">
                <Controller
                  control={control}
                  name="startAgeYears"
                  render={({ field }) => (
                    <ActivityFormSelect
                      value={field.value}
                      onChange={field.onChange}
                      placeholder="Select Year"
                      options={ageYearOptions}
                    />
                  )}
                />
                <Controller
                  control={control}
                  name="startAgeMonths"
                  render={({ field }) => (
                    <ActivityFormSelect
                      value={field.value}
                      onChange={field.onChange}
                      placeholder="Select Month"
                      options={ageMonthOptions}
                    />
                  )}
                />
              </div>
              {(errors.startAgeYears || errors.startAgeMonths) && (
                <span className="mt-1 block font-nunito text-xs text-[#c55750]">
                  {errors.startAgeYears?.message || errors.startAgeMonths?.message}
                </span>
              )}
            </div>

            <div>
              <label className={labelClassName}>
                Ending Age <span className="text-[#df6b63]">*</span>
              </label>
              <div className="mt-1.5 grid grid-cols-2 gap-3">
                <Controller
                  control={control}
                  name="endAgeYears"
                  render={({ field }) => (
                    <ActivityFormSelect
                      value={field.value}
                      onChange={field.onChange}
                      placeholder="Select Year"
                      options={ageYearOptions}
                    />
                  )}
                />
                <Controller
                  control={control}
                  name="endAgeMonths"
                  render={({ field }) => (
                    <ActivityFormSelect
                      value={field.value}
                      onChange={field.onChange}
                      placeholder="Select Month"
                      options={ageMonthOptions}
                    />
                  )}
                />
              </div>
              {(errors.endAgeYears || errors.endAgeMonths) && (
                <span className="mt-1 block font-nunito text-xs text-[#c55750]">
                  {errors.endAgeYears?.message || errors.endAgeMonths?.message}
                </span>
              )}
            </div>
          </div>

          <FormField label="Activity Image">
            <div
              className="relative mt-1.5"
              onDragEnter={(event) => {
                event.preventDefault();
                setIsDraggingImage(true);
              }}
              onDragOver={(event) => event.preventDefault()}
              onDragLeave={(event) => {
                event.preventDefault();
                setIsDraggingImage(false);
              }}
              onDrop={(event) => {
                event.preventDefault();
                setIsDraggingImage(false);
                applySelectedImage(event.dataTransfer.files?.[0] ?? null);
              }}
            >
              <label
                className={`flex min-h-24 cursor-pointer items-center gap-4 rounded-xl border-2 border-dashed p-4 text-[#607d8b] transition-colors ${
                  isDraggingImage
                    ? 'border-[#2f7d7e] bg-[#edf6f5]'
                    : 'border-[#d9e4e2] hover:bg-[#f8fbfa]'
                }`}
              >
                {imagePreview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={imagePreview}
                    alt="Activity preview"
                    className="size-16 shrink-0 rounded-lg object-cover"
                  />
                ) : (
                  <div className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-[#edf6f5] text-[#278488]">
                    <ImageUp aria-hidden="true" size={22} strokeWidth={1.8} />
                  </div>
                )}
                <span className="flex min-w-0 flex-col">
                  <span className="truncate font-nunito text-sm font-medium leading-5 text-[#263238]">
                    {selectedImage?.name ||
                      (existingImageUrl
                        ? 'Current activity image (drag & drop or click to replace)'
                        : 'Drag & drop or click to upload activity image')}
                  </span>
                  <span className="font-nunito text-xs leading-4 text-[#607d8b]">
                    PNG, JPG, WebP, GIF up to 5MB
                  </span>
                </span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  className="sr-only"
                  onChange={handleImageChange}
                />
              </label>
              {imagePreview && (
                <button
                  type="button"
                  onClick={clearImage}
                  aria-label="Remove image"
                  className="absolute right-3 top-3 flex size-7 items-center justify-center rounded-full bg-white text-[#607d8b] shadow-sm transition-colors hover:text-[#ed7770]"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </FormField>
        </div>
      </ActivityFormSection>

      {/* 2. Learning Objective & Goal, Materials, Formatted Instructions */}
      <ActivityFormSection title="Goals, Materials & Instructions" icon={ClipboardList}>
        <div className="space-y-5">
          <FormField
            label="Learning Objective & Development Goal"
            required
            error={errors.developmentGoal?.message}
          >
            <textarea
              {...register('developmentGoal')}
              rows={3}
              className={textareaClassName}
              placeholder="Describe the learning objective and developmental purpose of this activity..."
            />
          </FormField>

          <FormField label="Materials Needed" required error={errors.materialsText?.message}>
            <textarea
              {...register('materialsText')}
              rows={3}
              className={textareaClassName}
              placeholder={
                'List materials separated by new lines or commas, e.g.:\nWooden shape puzzle\nSorting bowls\nSoft floor mat'
              }
            />
            <span className="mt-1 block font-manrope text-xs text-[#607d8b]">
              One item per line or comma-separated — displayed automatically on cards and activity
              details.
            </span>
          </FormField>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="activity-instructions-input" className={labelClassName}>
                Instructions <span className="text-[#df6b63]">*</span>
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={appendInstructionStepTemplate}
                  className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-[#8bb9bb] bg-[#f4fafa] px-2.5 font-nunito text-xs font-bold text-[#278488] hover:bg-[#e5f4f4]"
                >
                  <Plus aria-hidden="true" size={13} strokeWidth={2} />
                  Add Step
                </button>
                <button
                  type="button"
                  onClick={() => setShowInstructionsPreview((prev) => !prev)}
                  className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-[#d9e1e0] bg-white px-2.5 font-nunito text-xs font-semibold text-[#515b60] hover:bg-[#f4f8f7]"
                >
                  <Eye aria-hidden="true" size={13} />
                  {showInstructionsPreview ? 'Hide Preview' : 'Preview Steps'}
                </button>
              </div>
            </div>

            <textarea
              id="activity-instructions-input"
              {...register('instructionsText')}
              rows={8}
              className={textareaClassName}
              placeholder={
                '1. Set up the space\nClear a soft mat and lay out 4–5 wooden blocks.\n\n2. Model stacking\nSlowly stack two blocks and invite your child to place the next one.'
              }
            />
            {errors.instructionsText?.message && (
              <span className="mt-1 block font-nunito text-xs text-[#c55750]">
                {errors.instructionsText.message}
              </span>
            )}
            <span className="mt-1 block font-manrope text-xs text-[#607d8b]">
              Use numbered steps (`1. Step title` with details on the next line) or `Title: detail`
              to format expandable steps cleanly.
            </span>

            {showInstructionsPreview && (
              <div className="mt-3 rounded-xl border border-[#dceeee] bg-[#fbfdfc] p-4">
                <p className="font-manrope text-xs font-semibold uppercase tracking-wide text-[#2f7d7e]">
                  Public Steps Preview ({parsedPreviewSteps.length})
                </p>
                {parsedPreviewSteps.length > 0 ? (
                  <ol className="mt-3 space-y-2.5">
                    {parsedPreviewSteps.map((step, idx) => (
                      <li
                        key={`${step.title}-${idx}`}
                        className="rounded-lg border border-[#e7eceb] bg-white px-3.5 py-2.5"
                      >
                        <p className="font-nunito text-sm font-bold text-[#263238]">
                          {idx + 1}. {step.title}
                        </p>
                        {step.description && (
                          <p className="mt-1 whitespace-pre-line font-manrope text-xs text-[#515b60]">
                            {step.description}
                          </p>
                        )}
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="mt-2 font-manrope text-xs italic text-[#7d8488]">
                    Start typing formatted instructions above to preview the steps.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </ActivityFormSection>

      {/* 3. Tips & Safety */}
      <ActivityFormSection title="Tips, Modifications & Safety" icon={BookOpen}>
        <div className="space-y-5">
          <FormField label="Tips & Modifications">
            <textarea
              {...register('parentTips')}
              rows={4}
              className={textareaClassName}
              placeholder={
                'Include helpful parent tips along with easier/harder variations, e.g.:\nModel one step at a time.\nEasier: Start with 2 large blocks.\nHarder: Try sorting by color and size.'
              }
            />
          </FormField>

          <FormField label="Safety Notes">
            <div className="mt-1.5 flex items-start gap-2.5 rounded-xl border border-[#fff0a8] bg-[#fffef3] p-3">
              <ShieldCheck
                aria-hidden="true"
                size={18}
                className="mt-2.5 shrink-0 text-[#e9a900]"
              />
              <textarea
                {...register('safetyNotes')}
                rows={3}
                className="w-full resize-y bg-transparent font-nunito text-sm font-medium leading-5 text-[#263238] outline-none placeholder:text-[#9ba6ab]"
                placeholder="Keep small puzzle pieces supervised for children under 3 years..."
              />
            </div>
          </FormField>
        </div>
      </ActivityFormSection>

      <ScheduleActionBar
        backHref="/dashboard/admin/activities-library"
        currentStatus={isDuplicate ? 'DRAFT' : activity?.status}
        currentScheduledAt={isDuplicate ? null : activity?.scheduledPublishAt}
        isEditMode={isEditMode}
        isBusy={isSubmitting}
        activeAction={activeAction}
        onSaveDraft={() => submitWithStatus('DRAFT')}
        onSchedule={(scheduledIso) => submitWithStatus('SCHEDULED', scheduledIso)}
        onCancelSchedule={isEditMode ? () => void handleCancelSchedule() : undefined}
        onPublishNow={() => submitWithStatus('PUBLISHED')}
      />
    </form>
  );
}

function FormField({
  label,
  required = false,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className={labelClassName}>
        {label} {required && <span className="text-[#df6b63]">*</span>}
      </span>
      {children}
      {error && <span className="mt-1 block font-nunito text-xs text-[#c55750]">{error}</span>}
    </label>
  );
}
