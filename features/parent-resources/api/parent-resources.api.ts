import type { ZodType } from 'zod';

import { ApiError, toApiError } from '@/services/api/client/api-error';
import { browserApi } from '@/services/api/client/browser-client';
import {
  backendParentResourceEnvelopeSchema,
  backendParentResourcesListEnvelopeSchema,
  parentResourceAdminHistoryEnvelopeSchema,
  parentResourceAdminSummaryEnvelopeSchema,
  parentResourceIdSchema,
  parentResourceUploadEnvelopeSchema,
} from '../model/parent-resource.schemas';
import type {
  AdminResourceHistoryFilters,
  AdminResourceHistoryResponse,
  CreateParentResourceInput,
  ParentResource,
  ParentResourcePurchaseRecord,
  ParentResourceSummary,
  ResourceAttachment,
  UpdateParentResourceVariables,
} from '../model/parent-resource.types';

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

export function createParentResource(input: CreateParentResourceInput): Promise<ParentResource> {
  return handleApiCall(async () => {
    const response = await browserApi.post('/parent-resources', input);
    const envelope = parseResponse(backendParentResourceEnvelopeSchema, response.data);
    return envelope.data as ParentResource;
  });
}

export function uploadParentResourceFile(file: File): Promise<{ url: string }> {
  return handleApiCall(async () => {
    const formData = new FormData();
    formData.set('file', file, file.name);

    const response = await browserApi.post('/uploads/parent-resources', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    const envelope = parseResponse(parentResourceUploadEnvelopeSchema, response.data);
    return envelope.data;
  });
}

export async function uploadResourceAttachment(file: File): Promise<ResourceAttachment> {
  const uploadResult = await uploadParentResourceFile(file);
  return {
    name: file.name,
    url: uploadResult.url,
    size: file.size,
    type: file.type,
  };
}

export function getParentResources(params: Record<string, unknown> = {}): Promise<{
  data: ParentResource[];
  meta: { total: number; page: number; limit: number; totalPages: number };
}> {
  return handleApiCall(async () => {
    const response = await browserApi.get('/parent-resources', { params });
    const envelope = parseResponse(backendParentResourcesListEnvelopeSchema, response.data);

    if (Array.isArray(envelope.data)) {
      return {
        data: envelope.data as ParentResource[],
        meta: {
          total: envelope.data.length,
          page: 1,
          limit: envelope.data.length,
          totalPages: 1,
        },
      };
    }

    return envelope.data as {
      data: ParentResource[];
      meta: { total: number; page: number; limit: number; totalPages: number };
    };
  });
}

export function getParentResource(id: string): Promise<ParentResource> {
  const resourceId = parseInput(parentResourceIdSchema, id);

  return handleApiCall(async () => {
    const response = await browserApi.get(`/parent-resources/${resourceId}`);
    const envelope = parseResponse(backendParentResourceEnvelopeSchema, response.data);
    return envelope.data as ParentResource;
  });
}

export function getAdminParentResourceSummary(): Promise<ParentResourceSummary> {
  return handleApiCall(async () => {
    const response = await browserApi.get('/parent-resources/admin/summary');
    const envelope = parseResponse(parentResourceAdminSummaryEnvelopeSchema, response.data);
    return envelope.data as ParentResourceSummary;
  });
}

export function getAdminParentResourceHistory(
  filters: AdminResourceHistoryFilters = {}
): Promise<AdminResourceHistoryResponse> {
  return handleApiCall(async () => {
    const params: Record<string, string | number> = {};
    if (filters.period) params.period = filters.period;
    if (filters.month) params.month = filters.month;
    if (filters.year) params.year = filters.year;
    if (filters.startDate) params.startDate = filters.startDate;
    if (filters.endDate) params.endDate = filters.endDate;
    if (filters.access) params.access = filters.access;
    if (filters.category?.trim()) params.category = filters.category.trim();
    if (filters.resourceType) params.resourceType = filters.resourceType;
    if (filters.resourceId?.trim()) params.resourceId = filters.resourceId.trim();
    if (filters.search?.trim()) params.search = filters.search.trim();
    if (filters.sortOrder) params.sortOrder = filters.sortOrder;
    if (filters.page) params.page = filters.page;
    if (filters.limit) params.limit = filters.limit;

    const response = await browserApi.get('/parent-resources/admin/history', { params });
    const envelope = parseResponse(parentResourceAdminHistoryEnvelopeSchema, response.data);
    return envelope.data as AdminResourceHistoryResponse;
  });
}

export function updateParentResource({
  id,
  input,
}: UpdateParentResourceVariables): Promise<ParentResource> {
  const resourceId = parseInput(parentResourceIdSchema, id);

  return handleApiCall(async () => {
    const response = await browserApi.patch(`/parent-resources/${resourceId}`, input);
    const envelope = parseResponse(backendParentResourceEnvelopeSchema, response.data);
    return envelope.data as ParentResource;
  });
}

export function deleteParentResource(id: string): Promise<ParentResource> {
  const resourceId = parseInput(parentResourceIdSchema, id);

  return handleApiCall(async () => {
    const response = await browserApi.delete(`/parent-resources/${resourceId}`);
    const envelope = parseResponse(backendParentResourceEnvelopeSchema, response.data);
    return envelope.data as ParentResource;
  });
}

export function toggleParentResourceFavorite(
  id: string
): Promise<{ status: string; type: string }> {
  const resourceId = parseInput(parentResourceIdSchema, id);

  return handleApiCall(async () => {
    const response = await browserApi.post(`/favorites/parent-resources/${resourceId}`);
    return response.data.data;
  });
}

export function getParentResourceFavorites(): Promise<{ resourceIds: string[] }> {
  return handleApiCall(async () => {
    try {
      const response = await browserApi.get('/favorites');
      const data = response.data?.data;
      const resources = (data?.resources ?? []) as Array<{
        resourceId?: string;
        resource?: { id?: string };
      }>;
      return {
        resourceIds: resources
          .map((favorite) => favorite.resource?.id ?? favorite.resourceId)
          .filter((id): id is string => Boolean(id)),
      };
    } catch {
      return { resourceIds: [] };
    }
  });
}

export function claimFreeParentResource(
  id: string
): Promise<{ id: string; resourceId: string; claimType: string; createdAt: string }> {
  const resourceId = parseInput(parentResourceIdSchema, id);

  return handleApiCall(async () => {
    const response = await browserApi.post(`/parent-resources/${resourceId}/claim`);
    return response.data?.data ?? response.data;
  });
}

export function createResourceCheckoutSession(resourceIds: string[]): Promise<{ url: string }> {
  return handleApiCall(async () => {
    const response = await browserApi.post('/payments/create-resource-checkout-session', {
      resourceIds,
    });
    const payload = response.data?.data ?? response.data;
    return payload as { url: string };
  });
}

export function getMyParentResourcePurchases(): Promise<string[]> {
  return handleApiCall(async () => {
    try {
      const response = await browserApi.get('/parent-resources/my/purchases');
      const raw = response.data?.data ?? response.data;
      const list = Array.isArray(raw) ? raw : Array.isArray(raw?.data) ? raw.data : [];
      return list
        .map(
          (entry: { resourceId?: string; resource?: { id?: string } }) =>
            entry.resource?.id ?? entry.resourceId
        )
        .filter((id: unknown): id is string => typeof id === 'string' && id.length > 0);
    } catch {
      return [];
    }
  });
}

export function getMyParentResourceLibrary(): Promise<ParentResourcePurchaseRecord[]> {
  return handleApiCall(async () => {
    const response = await browserApi.get('/parent-resources/my/purchases');
    const raw = response.data?.data ?? response.data;
    const list = Array.isArray(raw) ? raw : Array.isArray(raw?.data) ? raw.data : [];
    return (list as ParentResourcePurchaseRecord[]).filter((entry) =>
      Boolean(entry && entry.resource && entry.resource.id)
    );
  });
}
