import type { AskOtOrderStatus, AskOtRecommendationType } from '@/features/ask-an-ot';

export type DraftRecommendationItem = {
  targetId: string;
  type: AskOtRecommendationType;
  title: string;
  subtitle?: string | null;
  href: string;
  badge?: string | null;
};

export type QuestionReplyDraftState = {
  body: string;
  recommendations: DraftRecommendationItem[];
};

export const RECOMMENDATION_TYPE_META: Record<
  AskOtRecommendationType,
  { label: string; badgeClass: string }
> = {
  PARENT_RESOURCE: {
    label: 'Parent Resource',
    badgeClass: 'bg-[#FCE9E3] text-[#614840]',
  },
  FREE_ACTIVITY: {
    label: 'Free Activity',
    badgeClass: 'bg-[#E3F7EC] text-[#16643B]',
  },
  TOY_SPOTLIGHT: {
    label: 'Toy Spotlight',
    badgeClass: 'bg-[#E0F2FE] text-[#174A4D]',
  },
};

export const ASK_OT_ORDER_STATUS_META: Record<
  AskOtOrderStatus,
  { label: string; badgeClass: string }
> = {
  AWAITING_PAYMENT: {
    label: 'Awaiting Payment',
    badgeClass: 'bg-[#F4F5F4] text-[#607077]',
  },
  AWAITING_SUBMISSION: {
    label: 'Intake Pending',
    badgeClass: 'bg-[#FEF3C7] text-[#92400E]',
  },
  PENDING_REPLY: {
    label: 'Pending Reply',
    badgeClass: 'bg-[#FFF7ED] text-[#EA7B33]',
  },
  IN_REVIEW: {
    label: 'In Review',
    badgeClass: 'bg-[#EFF6FF] text-[#2563EB]',
  },
  REPLIED: {
    label: 'Replied',
    badgeClass: 'bg-[#E3F7EC] text-[#16643B]',
  },
  CLOSED: {
    label: 'Closed',
    badgeClass: 'bg-[#F1F4F2] text-[#515B60]',
  },
};

export function formatAskOtDate(dateStr?: string | null): string {
  if (!dateStr) return 'N/A';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatAskOtDateTime(value?: string | null): string {
  if (!value) return 'N/A';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}
