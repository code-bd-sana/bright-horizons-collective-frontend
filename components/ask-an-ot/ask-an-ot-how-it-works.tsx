import { Info } from 'lucide-react';
import Link from 'next/link';

import { HOW_IT_WORKS_STEPS } from '@/components/ask-an-ot/ask-an-ot-data';

export function AskAnOtHowItWorks() {
  return (
    <section className="bg-[#FDFDFC] px-4 py-12 sm:px-8 sm:py-16">
      <div className="mx-auto max-w-6xl">
        <div className="text-center">
          <h2 className="font-nunito text-2xl font-semibold tracking-[-0.3px] text-[#263238] sm:text-3xl">
            How Ask an OT Works
          </h2>
          <p className="mt-2 font-manrope text-sm text-[#607077] sm:text-base">
            Simple, thoughtful parent education from a pediatric occupational therapist.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {HOW_IT_WORKS_STEPS.map((item, index) => {
            const Icon = item.icon;
            return (
              <article
                key={item.step}
                className={`flex flex-col gap-3 rounded-3xl border p-5 sm:p-6 ${item.cardBg} ${item.cardBorder} ${
                  index === 2 ? 'sm:col-span-2 lg:col-span-1' : ''
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`flex size-11 items-center justify-center rounded-2xl shadow-2xs ${item.iconBg}`}
                  >
                    <Icon aria-hidden="true" className="size-5" strokeWidth={2} />
                  </span>
                  <span className="font-nunito text-xs font-bold tracking-widest text-[#7D8488]">
                    STEP {item.step}
                  </span>
                </div>
                <h3 className="mt-1 font-nunito text-lg font-semibold text-[#263238]">
                  {item.title}
                </h3>
                <p className="font-manrope text-sm leading-relaxed text-[#515B60]">
                  {item.description}
                </p>
              </article>
            );
          })}
        </div>

        <div className="mt-8 flex items-start gap-3 rounded-2xl border border-[#E8EBE8] bg-[#F8FAF9] p-4 sm:p-5">
          <Info aria-hidden="true" className="mt-0.5 size-4.5 shrink-0 text-[#2F7D7E]" />
          <p className="font-manrope text-xs leading-5 text-[#607077] sm:text-sm">
            <strong className="font-semibold text-[#263238]">Educational Guidance Only:</strong> Ask
            an OT provides practical parent education and developmental strategies—not medical
            advice, diagnosis, or occupational therapy treatment. See our{' '}
            <Link href="/medical-disclaimer" className="font-semibold text-[#2F7D7E] underline">
              Medical Disclaimer
            </Link>{' '}
            for full details.
          </p>
        </div>
      </div>
    </section>
  );
}
