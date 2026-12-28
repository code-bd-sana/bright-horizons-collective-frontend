import type { NextRequest } from 'next/server';

import { parseUuidParam, proxyPrivateAskOtMutation } from '@/app/api/ask-an-ot/_shared';

type RouteContext = {
  params: Promise<{ orderId: string }>;
};

export async function POST(request: NextRequest, context: RouteContext) {
  const { orderId } = await context.params;
  const parsed = parseUuidParam(orderId, 'order ID');
  if ('response' in parsed) return parsed.response;

  return proxyPrivateAskOtMutation(
    request,
    'post',
    `/ask-an-ot/my/orders/${parsed.value}/submit`,
    'Unable to submit your Ask an OT questions.'
  );
}
