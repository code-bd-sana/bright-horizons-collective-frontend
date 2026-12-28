import type { NextRequest } from 'next/server';

import { parseUuidParam, proxyPrivateAskOtGet } from '@/app/api/ask-an-ot/_shared';

type RouteContext = {
  params: Promise<{ orderId: string }>;
};

export async function GET(_request: NextRequest, context: RouteContext) {
  const { orderId } = await context.params;
  const parsed = parseUuidParam(orderId, 'order ID');
  if ('response' in parsed) return parsed.response;

  return proxyPrivateAskOtGet(
    `/ask-an-ot/my/orders/${parsed.value}/submission-status`,
    'Unable to load order submission status.'
  );
}
