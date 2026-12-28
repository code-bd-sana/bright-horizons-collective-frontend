import type { NextRequest } from 'next/server';

import { proxyPrivateAskOtGet } from '@/app/api/ask-an-ot/_shared';

export async function GET(request: NextRequest) {
  const params = Object.fromEntries(request.nextUrl.searchParams.entries());
  return proxyPrivateAskOtGet(
    '/admin/ask-an-ot/orders',
    'Unable to load Ask an OT inbox orders.',
    params
  );
}
