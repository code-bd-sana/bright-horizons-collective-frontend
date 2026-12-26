import type { Metadata } from 'next';

import { AskAnOtPage } from '@/components/ask-an-ot/ask-an-ot-page';

export const metadata: Metadata = {
  title: 'Ask an OT | Bright Horizons Collective',
  description:
    'Choose a question package for practical parent education from a licensed pediatric occupational therapist.',
};

export default function AskAnOtRoute() {
  return <AskAnOtPage />;
}
