import { ArrowRight, ShoppingCart } from 'lucide-react';
import Link from 'next/link';

export default function CartPage() {
  return (
    <main className="min-h-[70vh] bg-[#FDFDFC] px-4 pt-36 pb-20 text-[#263238] sm:px-6 lg:pt-44">
      <section className="mx-auto flex max-w-2xl flex-col items-center rounded-3xl border border-[#E8EBE8] bg-white px-6 py-14 text-center shadow-[0_4px_16px_rgba(0,0,0,0.04)] sm:px-10">
        <span className="flex size-16 items-center justify-center rounded-2xl bg-[#EDF6F2] text-[#2F7D7E]">
          <ShoppingCart aria-hidden="true" className="size-7" strokeWidth={1.8} />
        </span>

        <h1 className="mt-6 font-nunito text-2xl font-bold text-[#263238] sm:text-3xl">
          Your Cart is Empty
        </h1>
        <p className="mt-3 max-w-md font-manrope text-sm leading-6 text-[#607077] sm:text-base">
          Looks like you haven&apos;t added anything to your cart yet. Browse our therapist-curated
          activities, parent resources, and therapy toys to get started.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/explore"
            className="inline-flex items-center gap-2 rounded-full border border-[#ACCBCB] bg-linear-to-b from-[#2F7D7E]/85 to-[#2F7D7E] px-6 py-2.5 font-nunito text-sm font-medium text-[#FFFDF8] shadow-xs transition-opacity hover:opacity-95"
          >
            <span>Explore Library</span>
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center rounded-full border border-[#E8EBE8] bg-white px-6 py-2.5 font-nunito text-sm font-medium text-[#263238] transition-colors hover:bg-[#F4F8F6]"
          >
            Back to Home
          </Link>
        </div>
      </section>
    </main>
  );
}
