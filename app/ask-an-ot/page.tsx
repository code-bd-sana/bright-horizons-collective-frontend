import type { Metadata } from 'next';
import { Suspense } from 'react';

import { AskAnOtPage } from '@/components/ask-an-ot/ask-an-ot-page';

export const metadata: Metadata = {
  title: 'Ask an OT | Bright Horizons Collective',
  description:
    'Choose a question package for practical parent education from a licensed pediatric occupational therapist.',
};

export default function AskAnOtRoute() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center bg-[#FDFDFC] px-4 font-manrope text-sm text-[#607077]">
          Loading Ask an OT...
        </div>
      }
    >
      <AskAnOtPage />
    </Suspense>
  );
}
