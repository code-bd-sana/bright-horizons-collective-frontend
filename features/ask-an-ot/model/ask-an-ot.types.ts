export type AskOtPackageCode = string;

export type AskOtOrderStatus =
  'AWAITING_PAYMENT' | 'AWAITING_SUBMISSION' | 'PENDING_REPLY' | 'IN_REVIEW' | 'REPLIED' | 'CLOSED';

export type AskOtManualStatus = 'PENDING_REPLY' | 'IN_REVIEW' | 'REPLIED' | 'CLOSED';

export type AskOtSenderRole = 'ADMIN' | 'USER';

export type AskOtRecommendationType = 'PARENT_RESOURCE' | 'FREE_ACTIVITY' | 'TOY_SPOTLIGHT';

export type AskOtCatalogPackage = {
  id?: string;
  code: AskOtPackageCode;
  title: string;
  subtitle: string;
  questionCount: number;
  priceUsd: number;
  unitAmountCents: number;
  perQuestionText: string;
  badge?: string | null;
  badgeTone?: 'intro' | 'popular' | null;
  introOnlyOncePerCustomer: boolean;
  highlights: string[];
  sortOrder?: number;
  isActive?: boolean;
  eligible: boolean;
};

export type AskOtAdminPackage = {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  questionCount: number;
  priceUsd: number;
  unitAmountCents: number;
  perQuestionText: string;
  badge?: string | null;
  badgeTone?: 'intro' | 'popular' | null;
  introOnlyOncePerCustomer: boolean;
  highlights: string[];
  sortOrder: number;
  isActive: boolean;
  orderCount: number;
};

export type CreateAskOtPackageVariables = {
  code?: string;
  title: string;
  subtitle: string;
  questionCount: number;
  priceUsd: number;
  perQuestionText?: string;
  badge?: string | null;
  badgeTone?: 'intro' | 'popular' | null;
  introOnlyOncePerCustomer?: boolean;
  highlights?: string[];
  sortOrder?: number;
  isActive?: boolean;
};

export type UpdateAskOtPackageVariables = {
  packageId: string;
  title?: string;
  subtitle?: string;
  questionCount?: number;
  priceUsd?: number;
  perQuestionText?: string | null;
  badge?: string | null;
  badgeTone?: 'intro' | 'popular' | null;
  introOnlyOncePerCustomer?: boolean;
  highlights?: string[];
  sortOrder?: number;
  isActive?: boolean;
};

export type AskOtPackageCatalogResponse = {
  introOfferEligible: boolean;
  packages: AskOtCatalogPackage[];
};

export type AskOtQuotaSummary = {
  purchasedCount: number;
  submittedCount: number;
  answeredCount: number;
  remainingCount: number;
  totalAdminReplies: number;
  totalUserFollowUps: number;
  totalRecommendations: number;
};

export type AskOtRecommendationItem = {
  id: string;
  type: AskOtRecommendationType;
  targetId: string;
  title: string;
  subtitle?: string | null;
  href: string;
  badge?: string | null;
};

export type AskOtThreadMessage = {
  id: string;
  senderRole: AskOtSenderRole;
  senderName: string;
  body: string;
  isDraft: boolean;
  publishedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  recommendations: AskOtRecommendationItem[];
};

export type AskOtQuestionItem = {
  id: string;
  questionNumber: number;
  questionText: string;
  createdAt: string;
  updatedAt: string;
  isAnswered: boolean;
  adminReplyCount: number;
  userFollowUpCount: number;
  messages: AskOtThreadMessage[];
  draft?: AskOtThreadMessage | null;
};

export type AskOtOrderUser = {
  id: string;
  name: string;
  email: string;
};

export type AskOtOrder = {
  id: string;
  orderNumber: string;
  packageCode: AskOtPackageCode;
  packageTitle: string;
  purchasedQuestionsCount: number;
  amountPaid: number;
  currency: string;
  status: AskOtOrderStatus;
  caregiverFirstName?: string | null;
  contactEmail?: string | null;
  childAgeRange?: string | null;
  stateOfResidence?: string | null;
  medicalHistory?: string | null;
  consentVersion?: string | null;
  agreedToTermsAt?: string | null;
  submittedAt?: string | null;
  lastClientReplyAt?: string | null;
  lastAdminReplyAt?: string | null;
  closedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  quotaSummary: AskOtQuotaSummary;
  user?: AskOtOrderUser | null;
  questions: AskOtQuestionItem[];
};

export type AskOtOrderSubmissionStatus = {
  id: string;
  orderNumber: string;
  packageCode: AskOtPackageCode;
  packageTitle: string;
  purchasedQuestionsCount: number;
  amountPaid: number;
  currency: string;
  status: AskOtOrderStatus;
  alreadySubmitted: boolean;
  submittedAt?: string | null;
  quotaSummary: AskOtQuotaSummary;
};

export type AskOtPaymentOrderSummary = {
  id: string;
  orderNumber: string;
  packageCode: AskOtPackageCode;
  packageTitle: string;
  purchasedQuestionsCount: number;
  amountPaid: number;
  currency: string;
  status: AskOtOrderStatus;
  submittedAt?: string | null;
  createdAt: string;
};

export type AskOtSessionStatusResponse = {
  status: string;
  purchaseKind?: string;
  amountPaid?: number;
  order?: AskOtPaymentOrderSummary;
};

export type AskOtAdminOrdersFilters = {
  status?: AskOtOrderStatus;
  packageCode?: AskOtPackageCode;
  search?: string;
  page?: number;
  limit?: number;
};

export type AskOtAdminOrdersResponse = {
  items: AskOtOrder[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  statusCounts: Record<string, number>;
};

export type SubmitAskOtQuestionsVariables = {
  orderId: string;
  caregiverFirstName: string;
  contactEmail: string;
  childAgeRange: string;
  stateOfResidence: string;
  medicalHistory?: string;
  questions: string[];
  agreedToTerms: boolean;
};

export type SendCaregiverFollowUpVariables = {
  orderId: string;
  questionId: string;
  body: string;
};

export type AskOtRecommendationInput = {
  type: AskOtRecommendationType;
  targetId: string;
};

export type SaveOrPublishAdminReplyVariables = {
  orderId: string;
  questionId: string;
  body: string;
  isDraft?: boolean;
  recommendations?: AskOtRecommendationInput[];
};

export type UpdateAdminOrderStatusVariables = {
  orderId: string;
  status: AskOtManualStatus;
};
