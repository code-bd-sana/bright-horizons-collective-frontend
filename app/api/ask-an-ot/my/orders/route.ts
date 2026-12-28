import { proxyPrivateAskOtGet } from '@/app/api/ask-an-ot/_shared';

export async function GET() {
  return proxyPrivateAskOtGet('/ask-an-ot/my/orders', 'Unable to load your Ask an OT orders.');
}
