import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { DashboardExplorePage } from '@/components/dashboard/explore/dashboard-explore-page';
import { isExploreTab } from '@/features/explore/model/explore-types';

export default async function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string | string[] }>;
}) {
  const params = await searchParams;
  const requestedTab = Array.isArray(params.tab) ? params.tab[0] : params.tab;

  if (requestedTab === 'parent-resources') {
    redirect('/dashboard/parent-resources');
  }

  const initialTab = isExploreTab(requestedTab) ? requestedTab : 'activities';

  return (
    <Suspense fallback={null}>
      <DashboardExplorePage initialTab={initialTab} />
    </Suspense>
  );
}
