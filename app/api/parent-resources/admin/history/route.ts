import type { NextRequest } from 'next/server';

import {
  readAuthHeaders,
  safeBackendErrorResponse,
  unauthenticatedResponse,
  validatedUpstreamResponse,
} from '@/lib/api/bff';
import { parentResourceAdminHistoryEnvelopeSchema } from '@/features/parent-resources/model/parent-resource.schemas';
import { serverApi } from '@/services/api/client/server-client';

export async function GET(request: NextRequest) {
  const authHeaders = await readAuthHeaders();
  if (!authHeaders) return unauthenticatedResponse();

  const params = Object.fromEntries(request.nextUrl.searchParams.entries());

  try {
    const response = await serverApi.get('/parent-resources/admin/history', {
      headers: authHeaders,
      params,
    });
    return validatedUpstreamResponse(response.data, parentResourceAdminHistoryEnvelopeSchema);
  } catch (error) {
    return safeBackendErrorResponse(error, 'Unable to load parent resources history.');
  }
}
