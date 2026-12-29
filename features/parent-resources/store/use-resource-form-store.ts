import { create } from 'zustand';
import {
  type ContentStatus,
  type CreateParentResourceInput,
  type ParentResource,
  type ResourceAttachment,
  type UiResourceType,
  UI_TO_BACKEND_RESOURCE_TYPE,
  BACKEND_TO_UI_RESOURCE_TYPE,
} from '../model/parent-resource.types';

export function toDateInputValue(dateStr?: string | Date | null): string {
  if (!dateStr) return new Date().toISOString().split('T')[0];
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return new Date().toISOString().split('T')[0];
    return d.toISOString().split('T')[0];
  } catch {
    return new Date().toISOString().split('T')[0];
  }
}

export interface ResourceFormState {
  // Step 1: Basic Info
  title: string;
  summary: string;
  category: string;
  categories: string[];
  resourceType: UiResourceType;
  author: string;
  readingTime: string;
  resourceDate: string;
  isFree: boolean;
  price: string;
  coverImageUrl: string;
  coverImageFile: File | null;
  coverImageName: string;

  // Step 2: Content
  content: string;

  // Step 3: Attachments
  attachments: ResourceAttachment[];
  previews: ResourceAttachment[];

  // Related Items
  relatedActivitiesIds: string[];
  relatedResourcesIds: string[];

  // Step 4: SEO
  seoTitle: string;
  seoDescription: string;
  keywords: string;

  // Status
  status: ContentStatus;
  scheduledPublishAt: string | null;

  // Edit Mode
  editingResourceId: string | null;

  // Actions
  setEditingResourceId: (id: string | null) => void;
  setBasicInfo: (
    info: Partial<{
      title: string;
      summary: string;
      category: string;
      categories: string[];
      resourceType: UiResourceType;
      author: string;
      readingTime: string;
      resourceDate: string;
      isFree: boolean;
      price: string;
      coverImageUrl: string;
      coverImageFile: File | null;
      coverImageName: string;
    }>
  ) => void;
  setContent: (content: string) => void;
  setAttachments: (attachments: ResourceAttachment[]) => void;
  addAttachment: (attachment: ResourceAttachment) => void;
  removeAttachment: (index: number) => void;
  setPreviews: (previews: ResourceAttachment[]) => void;
  addPreview: (preview: ResourceAttachment) => void;
  removePreview: (index: number) => void;
  setRelated: (related: {
    relatedActivitiesIds?: string[];
    relatedResourcesIds?: string[];
  }) => void;
  setSeo: (seo: Partial<{ seoTitle: string; seoDescription: string; keywords: string }>) => void;
  setStatus: (status: ContentStatus) => void;
  resetForm: () => void;
  populateFromResource: (resource: ParentResource) => void;
  getCreatePayload: () => CreateParentResourceInput;
}

const initialState = {
  editingResourceId: null as string | null,
  title: '',
  summary: '',
  category: '',
  categories: [] as string[],
  resourceType: 'Article' as UiResourceType,
  author: 'Sarah K.',
  readingTime: '',
  resourceDate: toDateInputValue(),
  isFree: true,
  price: '',
  coverImageUrl: '',
  coverImageFile: null,
  coverImageName: '',
  content: '',
  attachments: [],
  previews: [],
  relatedActivitiesIds: [],
  relatedResourcesIds: [],
  seoTitle: '',
  seoDescription: '',
  keywords: '',
  status: 'DRAFT' as ContentStatus,
  scheduledPublishAt: null as string | null,
};

export const useResourceFormStore = create<ResourceFormState>((set, get) => ({
  ...initialState,

  setEditingResourceId: (editingResourceId) => set({ editingResourceId }),

  setBasicInfo: (info) => set((state) => ({ ...state, ...info })),

  setContent: (content) => set({ content }),

  setAttachments: (attachments) => set({ attachments }),

  addAttachment: (attachment) =>
    set((state) => ({
      attachments: [...state.attachments, attachment],
    })),

  removeAttachment: (index) =>
    set((state) => ({
      attachments: state.attachments.filter((_, i) => i !== index),
    })),

  setPreviews: (previews) => set({ previews }),

  addPreview: (preview) =>
    set((state) => ({
      previews: [...state.previews, preview],
    })),

  removePreview: (index) =>
    set((state) => ({
      previews: state.previews.filter((_, i) => i !== index),
    })),

  setRelated: (related) =>
    set((state) => ({
      ...state,
      relatedActivitiesIds: related.relatedActivitiesIds ?? state.relatedActivitiesIds,
      relatedResourcesIds: related.relatedResourcesIds ?? state.relatedResourcesIds,
    })),

  setSeo: (seo) => set((state) => ({ ...state, ...seo })),

  setStatus: (status) => set({ status }),

  resetForm: () => set({ ...initialState }),

  populateFromResource: (resource: ParentResource) => {
    const isFree = resource.isFree ?? true;
    const priceValue =
      !isFree && typeof resource.price === 'number' && !Number.isNaN(resource.price)
        ? String(resource.price)
        : '';
    const categories = resource.categories?.length
      ? resource.categories
      : resource.category
        ? [resource.category]
        : [];

    set({
      editingResourceId: resource.id,
      title: resource.title || '',
      summary: resource.summary || '',
      category: categories[0] || resource.category || '',
      categories,
      resourceType: BACKEND_TO_UI_RESOURCE_TYPE[resource.resourceType] || 'Article',
      author: resource.author || 'Sarah K.',
      readingTime: resource.estimatedReadTime || '',
      resourceDate: toDateInputValue(resource.resourceDate || resource.createdAt),
      isFree,
      price: priceValue,
      coverImageUrl: resource.coverImageUrl || '',
      coverImageFile: null,
      coverImageName: resource.coverImageUrl ? resource.coverImageUrl.split('/').pop() || '' : '',
      content: resource.content || '',
      attachments: (resource.attachments as ResourceAttachment[]) || [],
      previews: (resource.previews as ResourceAttachment[]) || [],
      relatedActivitiesIds: resource.relatedActivitiesIds || [],
      relatedResourcesIds: resource.relatedResourcesIds || [],
      seoTitle: resource.seoTitle || '',
      seoDescription: resource.seoDescription || '',
      keywords: '',
      status: resource.status || 'DRAFT',
      scheduledPublishAt: resource.scheduledPublishAt ?? null,
    });
  },

  getCreatePayload: (): CreateParentResourceInput => {
    const state = get();
    const parsedPrice = Number.parseFloat(state.price);
    const price = state.isFree
      ? null
      : Number.isFinite(parsedPrice) && parsedPrice >= 0
        ? parsedPrice
        : 0;

    const normalizedCategories =
      state.categories.length > 0
        ? state.categories
        : state.category.trim()
          ? [state.category.trim()]
          : [];

    return {
      title: state.title.trim(),
      summary: state.summary.trim(),
      category: normalizedCategories[0] || '',
      categories: normalizedCategories,
      resourceType: UI_TO_BACKEND_RESOURCE_TYPE[state.resourceType] || 'ARTICLE',
      author: state.author.trim() || undefined,
      estimatedReadTime: state.readingTime.trim() || undefined,
      resourceDate: state.resourceDate ? new Date(state.resourceDate).toISOString() : undefined,
      isFree: state.isFree,
      price,
      coverImageUrl: state.coverImageUrl.trim() || undefined,
      content: state.content.trim() || undefined,
      attachments: state.attachments.map(({ name, url, size, type }) => ({
        name,
        url,
        size,
        type,
      })),
      previews: state.previews.map(({ name, url, size, type }) => ({
        name,
        url,
        size,
        type,
      })),
      relatedActivitiesIds: state.relatedActivitiesIds,
      relatedResourcesIds: state.relatedResourcesIds,
      seoTitle: state.seoTitle.trim() || undefined,
      seoDescription: state.seoDescription.trim() || undefined,
      status: state.status,
      scheduledPublishAt: state.status === 'SCHEDULED' ? state.scheduledPublishAt : null,
    };
  },
}));
