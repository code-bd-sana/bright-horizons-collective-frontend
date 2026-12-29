import type { ZodType } from 'zod';

import { ApiError, toApiError } from '@/services/api/client/api-error';
import { browserApi } from '@/services/api/client/browser-client';
import {
  askOtAdminOrdersEnvelopeSchema,
  askOtAdminPackageEnvelopeSchema,
  askOtAdminPackagesEnvelopeSchema,
  askOtCheckoutSessionResponseSchema,
  askOtDeletePackageEnvelopeSchema,
  askOtOrderEnvelopeSchema,
  askOtOrderSubmissionStatusEnvelopeSchema,
  askOtOrdersEnvelopeSchema,
  askOtPackageCatalogEnvelopeSchema,
  askOtPackageCodeSchema,
  askOtSessionStatusResponseSchema,
  askOtUuidSchema,
  createAskOtPackageInputSchema,
  saveOrPublishAdminReplyInputSchema,
  sendCaregiverFollowUpInputSchema,
  submitAskOtQuestionsInputSchema,
  updateAdminOrderStatusInputSchema,
  updateAskOtPackageInputSchema,
} from '../model/ask-an-ot.schemas';
import type {
  AskOtAdminOrdersFilters,
  AskOtAdminOrdersResponse,
  AskOtAdminPackage,
  AskOtOrder,
  AskOtOrderSubmissionStatus,
  AskOtPackageCatalogResponse,
  AskOtPackageCode,
  AskOtSessionStatusResponse,
  CreateAskOtPackageVariables,
  SaveOrPublishAdminReplyVariables,
  SendCaregiverFollowUpVariables,
  SubmitAskOtQuestionsVariables,
  UpdateAdminOrderStatusVariables,
  UpdateAskOtPackageVariables,
} from '../model/ask-an-ot.types';

function parseInput<T>(schema: ZodType<T>, value: unknown): T {
  const parsed = schema.safeParse(value);
  if (!parsed.success) {
    throw new ApiError(parsed.error.issues[0]?.message ?? 'Invalid request.', 400);
  }
  return parsed.data;
}

function parseResponse<T>(schema: ZodType<T>, value: unknown): T {
  const parsed = schema.safeParse(value);
  if (!parsed.success) {
    throw new ApiError('The server returned an invalid response.', 502, 'INVALID_RESPONSE');
  }
  return parsed.data;
}

async function handleApiCall<T>(request: () => Promise<T>): Promise<T> {
  try {
    return await request();
  } catch (error) {
    throw toApiError(error);
  }
}

export function getAskOtPackages(): Promise<AskOtPackageCatalogResponse> {
  return handleApiCall(async () => {
    const response = await browserApi.get('/ask-an-ot/packages');
    const envelope = parseResponse(askOtPackageCatalogEnvelopeSchema, response.data);
    return envelope.data;
  });
}

export function createAskOtCheckoutSession(
  packageCode: AskOtPackageCode
): Promise<{ url: string | null; orderId: string }> {
  const validatedCode = parseInput(askOtPackageCodeSchema, packageCode);
  return handleApiCall(async () => {
    const response = await browserApi.post('/payments/create-ask-ot-checkout-session', {
      packageCode: validatedCode,
    });
    return parseResponse(askOtCheckoutSessionResponseSchema, response.data);
  });
}

export function getAskOtSessionStatus(sessionId: string): Promise<AskOtSessionStatusResponse> {
  if (!sessionId.trim()) {
    return Promise.reject(new ApiError('Missing checkout session ID.', 400));
  }
  return handleApiCall(async () => {
    const response = await browserApi.get(
      `/payments/session-status/${encodeURIComponent(sessionId)}`
    );
    return parseResponse(askOtSessionStatusResponseSchema, response.data);
  });
}

export function getMyAskOtOrders(): Promise<AskOtOrder[]> {
  return handleApiCall(async () => {
    const response = await browserApi.get('/ask-an-ot/my/orders');
    const envelope = parseResponse(askOtOrdersEnvelopeSchema, response.data);
    return envelope.data;
  });
}

export function getMyAskOtOrderSubmissionStatus(
  orderId: string
): Promise<AskOtOrderSubmissionStatus> {
  const validOrderId = parseInput(askOtUuidSchema, orderId);
  return handleApiCall(async () => {
    const response = await browserApi.get(`/ask-an-ot/my/orders/${validOrderId}/submission-status`);
    const envelope = parseResponse(askOtOrderSubmissionStatusEnvelopeSchema, response.data);
    return envelope.data;
  });
}

export function getMyAskOtOrder(orderId: string): Promise<AskOtOrder> {
  const validOrderId = parseInput(askOtUuidSchema, orderId);
  return handleApiCall(async () => {
    const response = await browserApi.get(`/ask-an-ot/my/orders/${validOrderId}`);
    const envelope = parseResponse(askOtOrderEnvelopeSchema, response.data);
    return envelope.data;
  });
}

export function submitMyAskOtQuestions(
  variables: SubmitAskOtQuestionsVariables
): Promise<AskOtOrder> {
  const { orderId, ...payload } = parseInput(submitAskOtQuestionsInputSchema, variables);
  return handleApiCall(async () => {
    const response = await browserApi.post(`/ask-an-ot/my/orders/${orderId}/submit`, payload);
    const envelope = parseResponse(askOtOrderEnvelopeSchema, response.data);
    return envelope.data;
  });
}

export function sendCaregiverFollowUp(
  variables: SendCaregiverFollowUpVariables
): Promise<AskOtOrder> {
  const { orderId, questionId, body } = parseInput(sendCaregiverFollowUpInputSchema, variables);
  return handleApiCall(async () => {
    const response = await browserApi.post(
      `/ask-an-ot/my/orders/${orderId}/questions/${questionId}/replies`,
      { body }
    );
    const envelope = parseResponse(askOtOrderEnvelopeSchema, response.data);
    return envelope.data;
  });
}

export function getAdminAskOtOrders(
  filters: AskOtAdminOrdersFilters = {}
): Promise<AskOtAdminOrdersResponse> {
  return handleApiCall(async () => {
    const params: Record<string, string | number> = {};
    if (filters.status) params.status = filters.status;
    if (filters.packageCode) params.packageCode = filters.packageCode;
    if (filters.search?.trim()) params.search = filters.search.trim();
    if (filters.page) params.page = filters.page;
    if (filters.limit) params.limit = filters.limit;

    const response = await browserApi.get('/admin/ask-an-ot/orders', { params });
    const envelope = parseResponse(askOtAdminOrdersEnvelopeSchema, response.data);
    return envelope.data;
  });
}

export function getAdminAskOtOrder(orderId: string): Promise<AskOtOrder> {
  const validOrderId = parseInput(askOtUuidSchema, orderId);
  return handleApiCall(async () => {
    const response = await browserApi.get(`/admin/ask-an-ot/orders/${validOrderId}`);
    const envelope = parseResponse(askOtOrderEnvelopeSchema, response.data);
    return envelope.data;
  });
}

export function saveOrPublishAdminReply(
  variables: SaveOrPublishAdminReplyVariables
): Promise<AskOtOrder> {
  const { orderId, questionId, ...payload } = parseInput(
    saveOrPublishAdminReplyInputSchema,
    variables
  );
  return handleApiCall(async () => {
    const response = await browserApi.post(
      `/admin/ask-an-ot/orders/${orderId}/questions/${questionId}/reply`,
      payload
    );
    const envelope = parseResponse(askOtOrderEnvelopeSchema, response.data);
    return envelope.data;
  });
}

export function updateAdminAskOtOrderStatus(
  variables: UpdateAdminOrderStatusVariables
): Promise<AskOtOrder> {
  const { orderId, status } = parseInput(updateAdminOrderStatusInputSchema, variables);
  return handleApiCall(async () => {
    const response = await browserApi.patch(`/admin/ask-an-ot/orders/${orderId}/status`, {
      status,
    });
    const envelope = parseResponse(askOtOrderEnvelopeSchema, response.data);
    return envelope.data;
  });
}

export function getAdminAskOtPackages(): Promise<AskOtAdminPackage[]> {
  return handleApiCall(async () => {
    const response = await browserApi.get('/admin/ask-an-ot/packages');
    const envelope = parseResponse(askOtAdminPackagesEnvelopeSchema, response.data);
    return envelope.data;
  });
}

export function createAdminAskOtPackage(
  variables: CreateAskOtPackageVariables
): Promise<AskOtAdminPackage> {
  const payload = parseInput(createAskOtPackageInputSchema, variables);
  return handleApiCall(async () => {
    const response = await browserApi.post('/admin/ask-an-ot/packages', payload);
    const envelope = parseResponse(askOtAdminPackageEnvelopeSchema, response.data);
    return envelope.data;
  });
}

export function updateAdminAskOtPackage(
  variables: UpdateAskOtPackageVariables
): Promise<AskOtAdminPackage> {
  const { packageId, ...payload } = parseInput(updateAskOtPackageInputSchema, variables);
  return handleApiCall(async () => {
    const response = await browserApi.patch(`/admin/ask-an-ot/packages/${packageId}`, payload);
    const envelope = parseResponse(askOtAdminPackageEnvelopeSchema, response.data);
    return envelope.data;
  });
}

export function deleteAdminAskOtPackage(
  packageId: string
): Promise<{ deleted: boolean; id: string }> {
  const validId = parseInput(askOtUuidSchema, packageId);
  return handleApiCall(async () => {
    const response = await browserApi.delete(`/admin/ask-an-ot/packages/${validId}`);
    const envelope = parseResponse(askOtDeletePackageEnvelopeSchema, response.data);
    return envelope.data;
  });
}
