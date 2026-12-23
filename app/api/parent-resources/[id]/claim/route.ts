import { NextRequest, NextResponse } from 'next/server';

import { readAuthHeaders, safeBackendErrorResponse, unauthenticatedResponse } from '@/lib/api/bff';
import { serverApi } from '@/services/api/client/server-client';
import { parentResourceIdSchema } from '@/features/parent-resources/model/parent-resource.schemas';

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(_request: NextRequest, context: RouteContext) {
  const authHeaders = await readAuthHeaders();
  if (!authHeaders) return unauthenticatedResponse();

  const { id } = await context.params;
  const parsedId = parentResourceIdSchema.safeParse(id);
  if (!parsedId.success) {
    return NextResponse.json({ message: 'Invalid resource ID.' }, { status: 400 });
  }

  try {
    const response = await serverApi.post(
      `/parent-resources/${parsedId.data}/claim`,
      {},
      { headers: authHeaders }
    );
    const data = response.data?.data ?? response.data;
    return NextResponse.json({ data }, { status: response.status });
  } catch (error) {
    return safeBackendErrorResponse(error, 'Unable to claim this resource.');
  }
}
