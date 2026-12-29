import type { NextRequest } from 'next/server';

import { proxyPrivateAskOtGet, proxyPrivateAskOtMutation } from '@/app/api/ask-an-ot/_shared';

export async function GET() {
  return proxyPrivateAskOtGet(
    '/admin/ask-an-ot/packages',
    'Unable to load Ask an OT question packages.'
  );
}

export async function POST(request: NextRequest) {
  return proxyPrivateAskOtMutation(
    request,
    'post',
    '/admin/ask-an-ot/packages',
    'Unable to create Ask an OT question package.'
  );
}
