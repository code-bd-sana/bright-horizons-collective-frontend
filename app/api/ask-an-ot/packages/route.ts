import { NextResponse } from 'next/server';

import { readAuthHeaders, safeBackendErrorResponse } from '@/lib/api/bff';
import { serverApi } from '@/services/api/client/server-client';

export async function GET() {
  const authHeaders = await readAuthHeaders();

  try {
    const response = await serverApi.get('/ask-an-ot/packages', {
      headers: authHeaders ?? {},
    });
    const data = response.data?.data ?? response.data;
    return NextResponse.json({ data }, { status: response.status });
  } catch (error) {
    return safeBackendErrorResponse(error, 'Unable to load Ask an OT packages.');
  }
}
