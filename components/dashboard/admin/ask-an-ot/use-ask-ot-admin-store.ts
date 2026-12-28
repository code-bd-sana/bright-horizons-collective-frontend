'use client';

import { create } from 'zustand';

import {
  DEMO_ASK_OT_ORDERS,
  type AskOtOrderStatus,
  type AskOtOrderSubmission,
  type AskOtThreadMessage,
  type WebsiteRecommendation,
} from '@/components/dashboard/admin/ask-an-ot/ask-an-ot-admin-data';

export type QuestionReplyDraft = {
  body: string;
  recommendations: WebsiteRecommendation[];
};

const EMPTY_DRAFT: QuestionReplyDraft = {
  body: '',
  recommendations: [],
};

type AskOtAdminState = {
  orders: AskOtOrderSubmission[];
  drafts: Record<string, QuestionReplyDraft>;
  updateDraftBody: (questionId: string, body: string) => void;
  toggleDraftRecommendation: (questionId: string, recommendation: WebsiteRecommendation) => void;
  removeDraftRecommendation: (questionId: string, recommendationId: string) => void;
  sendQuestionReply: (orderId: string, questionId: string, senderName?: string) => void;
  sendCaregiverReply: (
    orderId: string,
    questionId: string,
    body: string,
    caregiverName?: string
  ) => void;
  updateOrderStatus: (orderId: string, status: AskOtOrderStatus) => void;
};

export const useAskOtAdminStore = create<AskOtAdminState>((set) => ({
  orders: DEMO_ASK_OT_ORDERS,
  drafts: {},

  updateDraftBody: (questionId, body) =>
    set((state) => {
      const current = state.drafts[questionId] ?? EMPTY_DRAFT;
      return {
        drafts: {
          ...state.drafts,
          [questionId]: { ...current, body },
        },
      };
    }),

  toggleDraftRecommendation: (questionId, recommendation) =>
    set((state) => {
      const current = state.drafts[questionId] ?? EMPTY_DRAFT;
      const exists = current.recommendations.some((item) => item.id === recommendation.id);
      return {
        drafts: {
          ...state.drafts,
          [questionId]: {
            ...current,
            recommendations: exists
              ? current.recommendations.filter((item) => item.id !== recommendation.id)
              : [...current.recommendations, recommendation],
          },
        },
      };
    }),

  removeDraftRecommendation: (questionId, recommendationId) =>
    set((state) => {
      const current = state.drafts[questionId] ?? EMPTY_DRAFT;
      return {
        drafts: {
          ...state.drafts,
          [questionId]: {
            ...current,
            recommendations: current.recommendations.filter((item) => item.id !== recommendationId),
          },
        },
      };
    }),

  sendQuestionReply: (orderId, questionId, senderName = 'Jaicy (Pediatric OT)') =>
    set((state) => {
      const draft = state.drafts[questionId] ?? EMPTY_DRAFT;
      if (!draft.body.trim() && draft.recommendations.length === 0) {
        return state;
      }

      const now = new Date().toISOString();
      const newMessage: AskOtThreadMessage = {
        id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        senderRole: 'ADMIN',
        senderName,
        body: draft.body.trim(),
        recommendations: draft.recommendations,
        createdAt: now,
      };

      const nextDrafts = { ...state.drafts };
      delete nextDrafts[questionId];

      return {
        drafts: nextDrafts,
        orders: state.orders.map((order) => {
          if (order.id !== orderId) return order;
          return {
            ...order,
            status: 'REPLIED',
            repliedAt: now,
            questions: order.questions.map((q) =>
              q.id !== questionId ? q : { ...q, messages: [...q.messages, newMessage] }
            ),
          };
        }),
      };
    }),

  sendCaregiverReply: (orderId, questionId, body, caregiverName) =>
    set((state) => {
      const trimmed = body.trim();
      if (!trimmed) return state;

      const now = new Date().toISOString();

      return {
        orders: state.orders.map((order) => {
          if (order.id !== orderId) return order;
          const newMessage: AskOtThreadMessage = {
            id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            senderRole: 'USER',
            senderName: caregiverName || `${order.caregiverFirstName} (Caregiver)`,
            body: trimmed,
            recommendations: [],
            createdAt: now,
          };
          return {
            ...order,
            status: 'PENDING_REPLY',
            questions: order.questions.map((q) =>
              q.id !== questionId ? q : { ...q, messages: [...q.messages, newMessage] }
            ),
          };
        }),
      };
    }),

  updateOrderStatus: (orderId, status) =>
    set((state) => ({
      orders: state.orders.map((order) => (order.id === orderId ? { ...order, status } : order)),
    })),
}));
