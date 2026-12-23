import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

import { ParentResourceDetail } from '@/components/explore/parent-resource-detail';
import { AUTH_TOKEN_COOKIE, readTokenClaims } from '@/lib/auth/token';

export default async function ExploreParentResourceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_TOKEN_COOKIE)?.value;
  const claims = readTokenClaims(token);

  if (!claims) {
    redirect(`/login?redirect=${encodeURIComponent(`/parent-resources/${id}`)}`);
  }

  return <ParentResourceDetail resourceId={id} />;
}
