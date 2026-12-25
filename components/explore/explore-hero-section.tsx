'use client';

import { Search, X } from 'lucide-react';

type ExploreHeroSectionProps = {
  searchQuery?: string;
  onSearchChange?: (value: string) => void;
};

export function ExploreHeroSection({ searchQuery = '', onSearchChange }: ExploreHeroSectionProps) {
  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (typeof document !== 'undefined') {
      document.getElementById('explore-catalog')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="relative overflow-hidden bg-[#dff1fd] pb-6 pt-24 text-[#263238] sm:pb-8 sm:pt-28 lg:pb-10 lg:pt-32">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-10 size-72 rounded-full bg-white/55 blur-3xl sm:size-96"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-16 size-72 rounded-full bg-[#BEE3FA]/70 blur-3xl sm:size-96"
      />

      <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center px-4 text-center sm:px-8">
        <h1 className="font-nunito text-[clamp(28px,5vw,50px)] font-semibold leading-[1.14] tracking-[-0.56px] text-[#263238]">
          Little moments. <span className="text-[#2F7D7E]">Meaningful play.</span>
        </h1>

        <p className="mt-3 max-w-2xl font-manrope text-sm leading-relaxed tracking-[-0.176px] text-[#515B60] sm:text-base">
          Free therapist-designed activities to support development through play.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-6 flex w-full max-w-2xl items-center gap-2 rounded-full border border-[#CBE4F6] bg-white p-1.5 pl-4 shadow-[0_8px_28px_rgba(23,74,77,0.08)] transition-colors focus-within:border-[#2F7D7E] sm:pl-5"
        >
          <Search aria-hidden="true" className="size-5 shrink-0 text-[#7D8488]" strokeWidth={1.8} />
          <input
            type="text"
            value={searchQuery}
            onChange={(event) => onSearchChange?.(event.target.value)}
            placeholder="Search free activities by skill, age, materials, or topic..."
            aria-label="Search free activities"
            className="min-w-0 flex-1 bg-transparent py-2 font-nunito text-sm text-[#263238] outline-none placeholder:text-[#7D8488] sm:text-base"
          />
          {searchQuery && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => onSearchChange?.('')}
              className="flex size-8 shrink-0 items-center justify-center rounded-full text-[#7D8488] transition-colors hover:bg-[#F4F8F6] hover:text-[#263238]"
            >
              <X className="size-4" />
            </button>
          )}
          <button
            type="submit"
            className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#2F7D7E] px-4 font-nunito text-sm font-semibold text-white transition-colors hover:bg-[#174A4D] sm:h-11 sm:px-6"
          >
            <span>Search</span>
          </button>
        </form>
      </div>
    </section>
  );
}

export default ExploreHeroSection;
