import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

import {
  readAuthHeaders,
  safeBackendErrorResponse,
  unauthenticatedResponse,
  validateMutationContentType,
  validateSameOrigin,
} from '@/lib/api/bff';
import { serverApi } from '@/services/api/client/server-client';

const uuidSchema = z.string().uuid();
const NO_STORE_HEADERS = { 'Cache-Control': 'no-store' } as const;

export function parseUuidParam(value: string, label: string) {
  const parsed = uuidSchema.safeParse(value);
  if (!parsed.success) {
    return {
      response: NextResponse.json(
        { message: `Invalid ${label}.` },
        { status: 400, headers: NO_STORE_HEADERS }
      ),
    } as const;
  }

  return { value: parsed.data } as const;
}

export async function proxyPrivateAskOtGet(
  upstreamPath: string,
  fallbackError: string,
  params?: Record<string, string>
) {
  const authHeaders = await readAuthHeaders();
  if (!authHeaders) return unauthenticatedResponse();

  try {
    const response = await serverApi.get(upstreamPath, {
      headers: authHeaders,
      ...(params ? { params } : {}),
    });
    const data = response.data?.data ?? response.data;
    return NextResponse.json({ data }, { status: response.status, headers: NO_STORE_HEADERS });
  } catch (error) {
    return safeBackendErrorResponse(error, fallbackError);
  }
}

export async function proxyPrivateAskOtMutation(
  request: NextRequest,
  method: 'post' | 'patch',
  upstreamPath: string,
  fallbackError: string
) {
  const invalidContent = validateMutationContentType(request, 'json');
  if (invalidContent) return invalidContent;

  const authHeaders = await readAuthHeaders();
  if (!authHeaders) return unauthenticatedResponse();

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { message: 'Invalid request body.' },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const response =
      method === 'patch'
        ? await serverApi.patch(upstreamPath, body, { headers: authHeaders })
        : await serverApi.post(upstreamPath, body, { headers: authHeaders });
    const data = response.data?.data ?? response.data;
    return NextResponse.json({ data }, { status: response.status, headers: NO_STORE_HEADERS });
  } catch (error) {
    return safeBackendErrorResponse(error, fallbackError);
  }
}

export async function proxyPrivateAskOtDelete(
  request: NextRequest,
  upstreamPath: string,
  fallbackError: string
) {
  const invalidOrigin = validateSameOrigin(request);
  if (invalidOrigin) return invalidOrigin;

  const authHeaders = await readAuthHeaders();
  if (!authHeaders) return unauthenticatedResponse();

  try {
    const response = await serverApi.delete(upstreamPath, { headers: authHeaders });
    const data = response.data?.data ?? response.data;
    return NextResponse.json({ data }, { status: response.status, headers: NO_STORE_HEADERS });
  } catch (error) {
    return safeBackendErrorResponse(error, fallbackError);
  }
}
