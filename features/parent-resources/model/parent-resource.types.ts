export type ResourceType =
  'ARTICLE' | 'WORKSHEET' | 'CHECKLIST' | 'PRINTABLE' | 'GUIDE' | 'TOOLKIT' | 'BUNDLE' | 'PDF';
export type ContentStatus = 'DRAFT' | 'SCHEDULED' | 'PUBLISHED' | 'ARCHIVED';

export type UiResourceType =
  'Article' | 'Worksheet' | 'Checklist' | 'Printable' | 'Guide' | 'Toolkit' | 'Bundle' | 'PDF';

export const UI_TO_BACKEND_RESOURCE_TYPE: Record<UiResourceType, ResourceType> = {
  Article: 'ARTICLE',
  Worksheet: 'WORKSHEET',
  Checklist: 'CHECKLIST',
  Printable: 'PRINTABLE',
  Guide: 'GUIDE',
  Toolkit: 'TOOLKIT',
  Bundle: 'BUNDLE',
  PDF: 'PDF',
};

export const BACKEND_TO_UI_RESOURCE_TYPE: Record<ResourceType, UiResourceType> = {
  ARTICLE: 'Article',
  WORKSHEET: 'Worksheet',
  CHECKLIST: 'Checklist',
  PRINTABLE: 'Printable',
  GUIDE: 'Guide',
  TOOLKIT: 'Toolkit',
  BUNDLE: 'Bundle',
  PDF: 'PDF',
};

export type ResourceAttachment = {
  name: string;
  url: string;
  size: number;
  type?: string;
  file?: File;
};

export type ParentResource = {
  id: string;
  title: string;
  summary: string;
  category: string;
  categories?: string[];
  resourceType: ResourceType;
  author?: string | null;
  estimatedReadTime?: string | null;
  coverImageUrl?: string | null;
  content?: string | null;
  attachments?: ResourceAttachment[] | null;
  previews?: ResourceAttachment[] | null;
  relatedActivitiesIds?: string[];
  relatedResourcesIds?: string[];
  isFree: boolean;
  price?: number | null;
  isOwned?: boolean;
  purchase?: {
    claimType: string;
    amountPaid: number;
    createdAt: string;
  } | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
  status: ContentStatus;
  scheduledPublishAt?: string | null;
  isFavorited?: boolean;
  purchaseCount?: number;
  resourceDate?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type CreateParentResourceInput = {
  title: string;
  summary: string;
  category?: string;
  categories?: string[];
  resourceType: ResourceType;
  author?: string;
  estimatedReadTime?: string;
  coverImageUrl?: string;
  content?: string;
  attachments?: ResourceAttachment[];
  previews?: ResourceAttachment[];
  relatedActivitiesIds?: string[];
  relatedResourcesIds?: string[];
  isFree?: boolean;
  price?: number | null;
  seoTitle?: string;
  seoDescription?: string;
  resourceDate?: string;
  status?: ContentStatus;
  scheduledPublishAt?: string | null;
};

export type ParentResourcePurchaseRecord = {
  id: string;
  userId?: string;
  resourceId: string;
  claimType: string;
  amountPaid: number;
  currency?: string;
  stripeSessionId?: string | null;
  createdAt: string;
  resource: ParentResource;
};

export type UpdateParentResourceInput = Partial<CreateParentResourceInput>;

export type UpdateParentResourceVariables = {
  id: string;
  input: UpdateParentResourceInput;
};

export type ParentResourceSummary = {
  total: number;
  articles: number;
  guides: number;
  printables: number;
  pdfs: number;
  published: number;
  scheduled?: number;
  draft: number;
  archived: number;
  totalClaims?: number;
  totalIncome?: number;
};

export type AdminResourceHistoryPeriod = 'all' | 'month' | 'year' | 'custom';
export type AdminResourceHistoryAccess = 'all' | 'free' | 'paid';

export type AdminResourceHistoryFilters = {
  period?: AdminResourceHistoryPeriod;
  month?: number;
  year?: number;
  startDate?: string;
  endDate?: string;
  access?: AdminResourceHistoryAccess;
  category?: string;
  resourceType?: ResourceType;
  resourceId?: string;
  search?: string;
  sortOrder?: 'desc' | 'asc';
  page?: number;
  limit?: number;
};

export type AdminResourceHistoryItem = {
  id: string;
  userId: string;
  resourceId: string;
  claimType: string;
  amountPaid: number;
  currency: string;
  stripeSessionId?: string | null;
  stripePaymentIntentId?: string | null;
  createdAt: string;
  user: {
    id: string;
    name: string;
    email: string;
    profileImage?: string | null;
  };
  resource: {
    id: string;
    title: string;
    category: string;
    resourceType: ResourceType;
    isFree: boolean;
    price?: number | null;
    coverImageUrl?: string | null;
    status: ContentStatus;
  };
};

export type AdminResourceHistorySummary = {
  totalTransactions: number;
  freeClaimsCount: number;
  paidPurchasesCount: number;
  totalIncome: number;
};

export type AdminResourceHistoryResponse = {
  items: AdminResourceHistoryItem[];
  summary: AdminResourceHistorySummary;
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
};
