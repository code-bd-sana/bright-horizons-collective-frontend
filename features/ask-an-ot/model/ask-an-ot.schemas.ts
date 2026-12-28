import { z } from 'zod';

export const askOtUuidSchema = z.string().uuid('Invalid identifier.');

export const askOtPackageCodeSchema = z.enum(['INTRO_2', 'SINGLE_1', 'BUNDLE_3', 'BUNDLE_5']);

export const askOtOrderStatusSchema = z.enum([
  'AWAITING_PAYMENT',
  'AWAITING_SUBMISSION',
  'PENDING_REPLY',
  'IN_REVIEW',
  'REPLIED',
  'CLOSED',
]);

export const askOtManualStatusSchema = z.enum(['PENDING_REPLY', 'IN_REVIEW', 'REPLIED', 'CLOSED']);

export const askOtSenderRoleSchema = z.enum(['ADMIN', 'USER']);

export const askOtRecommendationTypeSchema = z.enum([
  'PARENT_RESOURCE',
  'FREE_ACTIVITY',
  'TOY_SPOTLIGHT',
]);

export const askOtCatalogPackageSchema = z.object({
  code: askOtPackageCodeSchema,
  title: z.string(),
  subtitle: z.string(),
  questionCount: z.number().int().positive(),
  priceUsd: z.number(),
  unitAmountCents: z.number().int().nonnegative(),
  perQuestionText: z.string(),
  badge: z.string().nullable().optional(),
  badgeTone: z.enum(['intro', 'popular']).nullable().optional(),
  introOnlyOncePerCustomer: z.boolean(),
  highlights: z.array(z.string()),
  eligible: z.boolean(),
});

export const askOtPackageCatalogEnvelopeSchema = z.object({
  data: z.object({
    introOfferEligible: z.boolean(),
    packages: z.array(askOtCatalogPackageSchema),
  }),
});

export const askOtCheckoutSessionResponseSchema = z.object({
  url: z.string().nullable(),
  orderId: z.string(),
});

export const askOtQuotaSummarySchema = z.object({
  purchasedCount: z.number().int().nonnegative(),
  submittedCount: z.number().int().nonnegative(),
  answeredCount: z.number().int().nonnegative(),
  remainingCount: z.number().int().nonnegative(),
  totalAdminReplies: z.number().int().nonnegative(),
  totalUserFollowUps: z.number().int().nonnegative(),
  totalRecommendations: z.number().int().nonnegative(),
});

export const askOtRecommendationItemSchema = z.object({
  id: z.string(),
  type: askOtRecommendationTypeSchema,
  targetId: z.string(),
  title: z.string(),
  subtitle: z.string().nullable().optional(),
  href: z.string(),
  badge: z.string().nullable().optional(),
});

export const askOtThreadMessageSchema = z.object({
  id: z.string(),
  senderRole: askOtSenderRoleSchema,
  senderName: z.string(),
  body: z.string(),
  isDraft: z.boolean(),
  publishedAt: z.string().nullable().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
  recommendations: z.array(askOtRecommendationItemSchema),
});

export const askOtQuestionItemSchema = z.object({
  id: z.string(),
  questionNumber: z.number().int().positive(),
  questionText: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
  isAnswered: z.boolean(),
  adminReplyCount: z.number().int().nonnegative(),
  userFollowUpCount: z.number().int().nonnegative(),
  messages: z.array(askOtThreadMessageSchema),
  draft: askOtThreadMessageSchema.nullable().optional(),
});

export const askOtOrderSchema = z.object({
  id: z.string(),
  orderNumber: z.string(),
  packageCode: askOtPackageCodeSchema,
  packageTitle: z.string(),
  purchasedQuestionsCount: z.number().int().positive(),
  amountPaid: z.coerce.number(),
  currency: z.string(),
  status: askOtOrderStatusSchema,
  caregiverFirstName: z.string().nullable().optional(),
  contactEmail: z.string().nullable().optional(),
  childAgeRange: z.string().nullable().optional(),
  stateOfResidence: z.string().nullable().optional(),
  medicalHistory: z.string().nullable().optional(),
  consentVersion: z.string().nullable().optional(),
  agreedToTermsAt: z.string().nullable().optional(),
  submittedAt: z.string().nullable().optional(),
  lastClientReplyAt: z.string().nullable().optional(),
  lastAdminReplyAt: z.string().nullable().optional(),
  closedAt: z.string().nullable().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
  quotaSummary: askOtQuotaSummarySchema,
  user: z
    .object({
      id: z.string(),
      name: z.string(),
      email: z.string(),
    })
    .nullable()
    .optional(),
  questions: z.array(askOtQuestionItemSchema),
});

export const askOtOrderEnvelopeSchema = z.object({
  data: askOtOrderSchema,
});

export const askOtOrdersEnvelopeSchema = z.object({
  data: z.array(askOtOrderSchema),
});

export const askOtOrderSubmissionStatusEnvelopeSchema = z.object({
  data: z.object({
    id: z.string(),
    orderNumber: z.string(),
    packageCode: askOtPackageCodeSchema,
    packageTitle: z.string(),
    purchasedQuestionsCount: z.number().int().positive(),
    amountPaid: z.coerce.number(),
    currency: z.string(),
    status: askOtOrderStatusSchema,
    alreadySubmitted: z.boolean(),
    submittedAt: z.string().nullable().optional(),
    quotaSummary: askOtQuotaSummarySchema,
  }),
});

export const askOtPaymentOrderSummarySchema = z.object({
  id: z.string(),
  orderNumber: z.string(),
  packageCode: askOtPackageCodeSchema,
  packageTitle: z.string(),
  purchasedQuestionsCount: z.number().int().positive(),
  amountPaid: z.coerce.number(),
  currency: z.string(),
  status: askOtOrderStatusSchema,
  submittedAt: z.string().nullable().optional(),
  createdAt: z.string(),
});

export const askOtSessionStatusResponseSchema = z.object({
  status: z.string(),
  purchaseKind: z.string().optional(),
  amountPaid: z.coerce.number().optional(),
  order: askOtPaymentOrderSummarySchema.optional(),
});

export const askOtAdminOrdersEnvelopeSchema = z.object({
  data: z.object({
    items: z.array(askOtOrderSchema),
    meta: z.object({
      total: z.number().int().nonnegative(),
      page: z.number().int().positive(),
      limit: z.number().int().positive(),
      totalPages: z.number().int().positive(),
    }),
    statusCounts: z.record(z.string(), z.number().int().nonnegative()),
  }),
});

export const submitAskOtQuestionsInputSchema = z.object({
  orderId: askOtUuidSchema,
  caregiverFirstName: z.string().trim().min(1, 'Caregiver first name is required.').max(100),
  contactEmail: z.string().trim().email('Please enter a valid email address.').max(160),
  childAgeRange: z.string().trim().min(1, 'Please select a child age range.').max(80),
  stateOfResidence: z.string().trim().min(1, 'Please select a state of residence.').max(80),
  medicalHistory: z.string().trim().max(2000).optional(),
  questions: z
    .array(z.string().trim().min(1, 'Each question must not be empty.').max(3000))
    .min(1)
    .max(5),
  agreedToTerms: z.literal(true, {
    message: 'You must agree to the education-only terms and privacy notice.',
  }),
});

export const sendCaregiverFollowUpInputSchema = z.object({
  orderId: askOtUuidSchema,
  questionId: askOtUuidSchema,
  body: z.string().trim().min(1, 'Follow-up reply cannot be empty.').max(2000),
});

export const saveOrPublishAdminReplyInputSchema = z
  .object({
    orderId: askOtUuidSchema,
    questionId: askOtUuidSchema,
    body: z.string().max(5000),
    isDraft: z.boolean().optional(),
    recommendations: z
      .array(
        z.object({
          type: askOtRecommendationTypeSchema,
          targetId: askOtUuidSchema,
        })
      )
      .max(10)
      .optional(),
  })
  .refine((val) => Boolean(val.isDraft) || val.body.trim().length > 0, {
    message: 'Reply message cannot be empty when publishing.',
  });

export const updateAdminOrderStatusInputSchema = z.object({
  orderId: askOtUuidSchema,
  status: askOtManualStatusSchema,
});
