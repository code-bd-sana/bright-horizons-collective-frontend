import type { NextRequest } from 'next/server';

import { parseUuidParam, proxyPrivateAskOtMutation } from '@/app/api/ask-an-ot/_shared';

type RouteContext = {
  params: Promise<{ orderId: string }>;
};

export async function PATCH(request: NextRequest, context: RouteContext) {
  const { orderId } = await context.params;
  const parsed = parseUuidParam(orderId, 'order ID');
  if ('response' in parsed) return parsed.response;

  return proxyPrivateAskOtMutation(
    request,
    'patch',
    `/admin/ask-an-ot/orders/${parsed.value}/status`,
    'Unable to update order status.'
  );
}
