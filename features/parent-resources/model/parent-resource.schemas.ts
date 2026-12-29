import { z } from 'zod';

export const resourceTypeSchema = z.enum([
  'ARTICLE',
  'WORKSHEET',
  'CHECKLIST',
  'PRINTABLE',
  'GUIDE',
  'TOOLKIT',
  'BUNDLE',
  'PDF',
]);
export const contentStatusSchema = z.enum(['DRAFT', 'SCHEDULED', 'PUBLISHED', 'ARCHIVED']);

export const resourceAttachmentSchema = z.object({
  name: z.string(),
  url: z.string(),
  size: z.number().default(0),
  type: z.string().optional(),
});

export const backendParentResourceSchema = z.object({
  id: z.string(),
  title: z.string(),
  summary: z.string(),
  category: z.string(),
  categories: z.array(z.string()).optional(),
  resourceType: resourceTypeSchema,
  author: z.string().nullable().optional(),
  estimatedReadTime: z.string().nullable().optional(),
  coverImageUrl: z.string().nullable().optional(),
  content: z.string().nullable().optional(),
  attachments: z.array(resourceAttachmentSchema).or(z.any()).nullable().optional(),
  previews: z.array(resourceAttachmentSchema).or(z.any()).nullable().optional(),
  relatedActivitiesIds: z.array(z.string()).default([]),
  relatedResourcesIds: z.array(z.string()).default([]),
  isFree: z.boolean().default(true),
  price: z.number().nullable().optional(),
  isOwned: z.boolean().optional(),
  purchase: z
    .object({
      claimType: z.string(),
      amountPaid: z.number(),
      createdAt: z.string().or(z.date().transform((d) => d.toISOString())),
    })
    .nullable()
    .optional(),
  seoTitle: z.string().nullable().optional(),
  seoDescription: z.string().nullable().optional(),
  status: contentStatusSchema,
  scheduledPublishAt: z
    .string()
    .or(z.date().transform((d) => d.toISOString()))
    .nullable()
    .optional(),
  isFavorited: z.boolean().optional(),
  purchaseCount: z.number().int().nonnegative().optional(),
  resourceDate: z
    .string()
    .or(z.date().transform((d) => d.toISOString()))
    .nullable()
    .optional(),
  createdAt: z.string().or(z.date().transform((d) => d.toISOString())),
  updatedAt: z.string().or(z.date().transform((d) => d.toISOString())),
});

export const backendParentResourceEnvelopeSchema = z.object({
  statusCode: z.number().optional(),
  message: z.string().optional(),
  data: backendParentResourceSchema,
});

export const backendParentResourcesListEnvelopeSchema = z.object({
  statusCode: z.number().optional(),
  message: z.string().optional(),
  data: z.union([
    z.object({
      data: z.array(backendParentResourceSchema),
      meta: z.object({
        total: z.number(),
        page: z.number(),
        limit: z.number(),
        totalPages: z.number(),
      }),
    }),
    z.array(backendParentResourceSchema),
  ]),
});

export const parentResourceAdminSummaryEnvelopeSchema = z.object({
  statusCode: z.number().optional(),
  message: z.string().optional(),
  data: z.object({
    total: z.number().default(0),
    articles: z.number().default(0),
    guides: z.number().default(0),
    printables: z.number().default(0),
    pdfs: z.number().default(0),
    published: z.number().default(0),
    scheduled: z.number().default(0),
    draft: z.number().default(0),
    archived: z.number().default(0),
    totalClaims: z.number().default(0),
    totalIncome: z.number().default(0),
  }),
});

export const parentResourceUploadEnvelopeSchema = z.object({
  statusCode: z.number().optional(),
  message: z.string().optional(),
  data: z.object({
    url: z.string().min(1, 'Upload response must include a URL.'),
  }),
});

export const parentResourceAdminHistoryItemSchema = z.object({
  id: z.string(),
  userId: z.string(),
  resourceId: z.string(),
  claimType: z.string(),
  amountPaid: z.coerce.number(),
  currency: z.string().default('usd'),
  stripeSessionId: z.string().nullable().optional(),
  stripePaymentIntentId: z.string().nullable().optional(),
  createdAt: z.string().or(z.date().transform((d) => d.toISOString())),
  user: z.object({
    id: z.string(),
    name: z.string(),
    email: z.string(),
    profileImage: z.string().nullable().optional(),
  }),
  resource: z.object({
    id: z.string(),
    title: z.string(),
    category: z.string(),
    resourceType: resourceTypeSchema,
    isFree: z.boolean(),
    price: z.number().nullable().optional(),
    coverImageUrl: z.string().nullable().optional(),
    status: contentStatusSchema,
  }),
});

export const parentResourceAdminHistoryEnvelopeSchema = z.object({
  statusCode: z.number().optional(),
  message: z.string().optional(),
  data: z.object({
    items: z.array(parentResourceAdminHistoryItemSchema),
    summary: z.object({
      totalTransactions: z.number().int().nonnegative(),
      freeClaimsCount: z.number().int().nonnegative(),
      paidPurchasesCount: z.number().int().nonnegative(),
      totalIncome: z.number(),
    }),
    meta: z.object({
      total: z.number().int().nonnegative(),
      page: z.number().int().positive(),
      limit: z.number().int().positive(),
      totalPages: z.number().int().positive(),
    }),
  }),
});

export const parentResourceIdSchema = z.string().trim().min(1, 'Resource ID is required.');
