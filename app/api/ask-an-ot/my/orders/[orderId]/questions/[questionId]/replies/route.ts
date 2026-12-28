import type { NextRequest } from 'next/server';

import { parseUuidParam, proxyPrivateAskOtMutation } from '@/app/api/ask-an-ot/_shared';

type RouteContext = {
  params: Promise<{ orderId: string; questionId: string }>;
};

export async function POST(request: NextRequest, context: RouteContext) {
  const { orderId, questionId } = await context.params;
  const parsedOrder = parseUuidParam(orderId, 'order ID');
  if ('response' in parsedOrder) return parsedOrder.response;

  const parsedQuestion = parseUuidParam(questionId, 'question ID');
  if ('response' in parsedQuestion) return parsedQuestion.response;

  return proxyPrivateAskOtMutation(
    request,
    'post',
    `/ask-an-ot/my/orders/${parsedOrder.value}/questions/${parsedQuestion.value}/replies`,
    'Unable to send your follow-up reply.'
  );
}
