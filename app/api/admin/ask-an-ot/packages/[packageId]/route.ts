import type { NextRequest } from 'next/server';

import {
  parseUuidParam,
  proxyPrivateAskOtDelete,
  proxyPrivateAskOtMutation,
} from '@/app/api/ask-an-ot/_shared';

type RouteContext = {
  params: Promise<{ packageId: string }>;
};

export async function PATCH(request: NextRequest, context: RouteContext) {
  const { packageId } = await context.params;
  const parsed = parseUuidParam(packageId, 'package ID');
  if ('response' in parsed) return parsed.response;

  return proxyPrivateAskOtMutation(
    request,
    'patch',
    `/admin/ask-an-ot/packages/${parsed.value}`,
    'Unable to update Ask an OT question package.'
  );
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  const { packageId } = await context.params;
  const parsed = parseUuidParam(packageId, 'package ID');
  if ('response' in parsed) return parsed.response;

  return proxyPrivateAskOtDelete(
    request,
    `/admin/ask-an-ot/packages/${parsed.value}`,
    'Unable to delete Ask an OT question package.'
  );
}
