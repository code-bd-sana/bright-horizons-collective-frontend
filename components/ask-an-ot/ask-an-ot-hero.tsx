export function AskAnOtHero() {
  return (
    <section className="relative overflow-hidden bg-linear-to-b from-[#FFFDF9] via-[#FDFDFC] to-[#F7FBF9] pb-10 pt-24 sm:pb-12 sm:pt-28 lg:pb-14 lg:pt-32">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-10 size-72 rounded-full bg-[#FCE9E3]/55 blur-3xl sm:size-96"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-16 size-72 rounded-full bg-[#DCEEEE]/65 blur-3xl sm:size-96"
      />

      <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center px-4 text-center sm:px-8">
        <h1 className="font-nunito text-[clamp(28px,5vw,50px)] font-semibold leading-[1.14] tracking-[-0.56px] text-[#263238]">
          You have questions. <span className="text-[#F2985E]">We’re here to help.</span>
        </h1>

        <p className="mt-3 max-w-2xl font-manrope text-sm leading-relaxed tracking-[-0.176px] text-[#607077] sm:text-base">
          Choose a question package for practical parent education from a pediatric OT.
        </p>
      </div>
    </section>
  );
}
