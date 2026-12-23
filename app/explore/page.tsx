'use client';

import { Suspense, useCallback, useEffect } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

import { ExploreCatalog } from '@/components/explore/explore-catalog';
import { ExploreHeroSection } from '@/components/explore/explore-hero-section';
import { ExploreWaveTransition } from '@/components/explore/explore-wave-transition';
import type { ExploreContentType } from '@/lib/explore-data';

const TAB_TO_TYPE: Record<string, ExploreContentType> = {
  activities: 'Activities',
  'therapy-toys': 'Therapy Toys',
};

const TYPE_TO_TAB: Record<string, string> = {
  Activities: 'activities',
  'Therapy Toys': 'therapy-toys',
};

function ExplorePageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const tabParam = searchParams.get('tab')?.toLowerCase() ?? 'activities';
  const activeType: ExploreContentType = TAB_TO_TYPE[tabParam] || 'Activities';

  useEffect(() => {
    if (tabParam === 'parent-resources') {
      const nextParams = new URLSearchParams();
      const category = searchParams.get('category');
      const search = searchParams.get('search');
      if (category) nextParams.set('category', category);
      if (search) nextParams.set('search', search);
      const qs = nextParams.toString();
      router.replace(qs ? `/parent-resources?${qs}` : '/parent-resources');
    }
  }, [router, searchParams, tabParam]);

  const handleActiveTypeChange = useCallback(
    (newType: ExploreContentType) => {
      const newTab = TYPE_TO_TAB[newType] || 'activities';
      const params = new URLSearchParams(searchParams.toString());
      params.set('tab', newTab);
      router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    },
    [router, pathname, searchParams]
  );

  if (tabParam === 'parent-resources') {
    return null;
  }

  return (
    <main>
      <ExploreHeroSection />
      <ExploreWaveTransition activeType={activeType} />
      <ExploreCatalog activeType={activeType} onActiveTypeChange={handleActiveTypeChange} />
    </main>
  );
}

export default function ExplorePage() {
  return (
    <Suspense fallback={null}>
      <ExplorePageContent />
    </Suspense>
  );
}
