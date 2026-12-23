import { Suspense } from 'react';
import { ParentResourcesPage } from '@/components/parent-resources/parent-resources-page';
import { constructMetadata } from '@/lib/metadata';

export const metadata = constructMetadata({
  title: 'Parent Resources | Bright Horizons Collective',
  description:
    'Practical support for real-life parenting. Explore OT-designed guides, printables, toolkits, and developmental resources to help you better understand your child.',
});

export default function ParentResourcesRoute() {
  return (
    <Suspense fallback={null}>
      <ParentResourcesPage />
    </Suspense>
  );
}
