import Image from 'next/image';
import Link from 'next/link';

const assetBase = '/Home/figma-home-1183-11227-img';

const weeklyMask = {
  maskClip: 'no-clip',
  maskComposite: 'intersect',
  maskImage: `url('${assetBase}-image110.svg')`,
  maskMode: 'alpha',
  maskPosition: '26.294px 13.101px',
  maskRepeat: 'no-repeat',
  maskSize: '366.018px 336.594px',
  WebkitMaskImage: `url('${assetBase}-image110.svg')`,
  WebkitMaskPosition: '26.294px 13.101px',
  WebkitMaskRepeat: 'no-repeat',
  WebkitMaskSize: '366.018px 336.594px',
};

const activityMask = {
  maskClip: 'no-clip',
  maskComposite: 'intersect',
  maskImage: `url('${assetBase}-image109.svg')`,
  maskMode: 'alpha',
  maskPosition: '31.999px 130px',
  maskRepeat: 'no-repeat',
  maskSize: '389.828px 392.17px',
  WebkitMaskImage: `url('${assetBase}-image109.svg')`,
  WebkitMaskPosition: '31.999px 130px',
  WebkitMaskRepeat: 'no-repeat',
  WebkitMaskSize: '389.828px 392.17px',
};

const developmentMask = {
  maskClip: 'no-clip',
  maskComposite: 'intersect',
  maskImage: `url('${assetBase}-image110.svg')`,
  maskMode: 'alpha',
  maskPosition: '123.302px 158.101px',
  maskRepeat: 'no-repeat',
  maskSize: '366.018px 336.594px',
  WebkitMaskImage: `url('${assetBase}-image110.svg')`,
  WebkitMaskPosition: '123.302px 158.101px',
  WebkitMaskRepeat: 'no-repeat',
  WebkitMaskSize: '366.018px 336.594px',
};

const parentMask = {
  maskClip: 'no-clip',
  maskComposite: 'intersect',
  maskImage: `url('${assetBase}-image111.svg')`,
  maskMode: 'alpha',
  maskPosition: '17px 39px',
  maskRepeat: 'no-repeat',
  maskSize: '380.289px 430.558px',
  WebkitMaskImage: `url('${assetBase}-image111.svg')`,
  WebkitMaskPosition: '17px 39px',
  WebkitMaskRepeat: 'no-repeat',
  WebkitMaskSize: '380.289px 430.558px',
};

type BenefitItem = {
  title: string;
  description: string;
  color: string;
  contentWidth: number;
  href: string;
};

const benefits: BenefitItem[] = [
  {
    title: 'Parent Resources',
    description:
      'OT-written guides, milestone tools, and everyday strategies tailored to your child’s real-life routines.',
    color: '#FEEED7',
    contentWidth: 293,
    href: '/explore?tab=parent-resources',
  },
  {
    title: 'Explore',
    description:
      'Browse activities, play invitations, and therapist-picked toys filtered by age, skill, and goal.',
    color: '#FFE3E2',
    contentWidth: 297,
    href: '/explore',
  },
  {
    title: 'Toolkits',
    description:
      'Comprehensive printable packs and curated bundles designed to simplify big emotions, sleep, sensory play, and more.',
    color: '#D5E5E5',
    contentWidth: 288,
    href: '/explore?tab=parent-resources',
  },
  {
    title: 'Free Resources',
    description:
      'Start right away with free checklists, quick play prompts, and practical OT activities at no cost.',
    color: '#F7FEE7',
    contentWidth: 294,
    href: '/explore?tab=activities',
  },
];

function BenefitCaption({
  className,
  color,
  contentWidth,
  description,
  title,
}: {
  className: string;
  color: string;
  contentWidth: number;
  description: string;
  title: string;
}) {
  return (
    <article className={`absolute h-70.5 w-105.5 overflow-hidden ${className}`}>
      <div
        className="absolute left-0 -top-66.25 h-136.75 w-105.5 rounded-[249px]"
        style={{ backgroundColor: color }}
      />
      <div
        className="absolute left-1/2 top-[calc(50%-64px)] flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-3 text-center"
        style={{ width: contentWidth }}
      >
        <h3 className="whitespace-nowrap font-nunito text-xl font-medium leading-7 text-[#263238]">
          {title}
        </h3>
        <p className="font-manrope text-sm leading-5.5 tracking-[-0.084px] text-[#515B60]">
          {description}
        </p>
      </div>
    </article>
  );
}

function BenefitsHeading() {
  return (
    <header className="flex w-full items-start justify-between gap-10">
      <div className="flex flex-col items-start gap-4">
        <span className="rounded-xl border border-[#FAE1D9] bg-[#FCE9E3] px-2.5 py-1 font-manrope text-sm leading-5.5 tracking-[-0.084px] text-[#614840]">
          What You&apos;ll Find
        </span>
        <h2 className="font-nunito text-5xl font-semibold leading-14 tracking-[-0.48px] text-[#263238]">
          Practical Support Made Simple
        </h2>
      </div>
      <p className="w-142.75 shrink-0 font-manrope text-base leading-6 tracking-[-0.176px] text-[#515B60]">
        Whether you&apos;re looking for free starter activities, targeted parent guides, or
        comprehensive toolkits, explore trusted OT resources built for everyday family life.
      </p>
    </header>
  );
}

function BenefitArtwork() {
  const leftPositions = ['left-0', 'left-[446px]', 'left-[892px]', 'left-[1338px]'];

  return (
    <div className="relative h-133.25 w-full">
      <Link href={benefits[0].href} className="block" aria-label={`Explore ${benefits[0].title}`}>
        <div className="absolute left-[4.98px] top-3 size-101.5" style={weeklyMask}>
          <Image
            src={`${assetBase}-image108.png`}
            alt=""
            fill
            sizes="406px"
            className="pointer-events-none object-cover"
          />
        </div>
        <BenefitCaption
          className={`${leftPositions[0]} top-62.75`}
          color={benefits[0].color}
          contentWidth={benefits[0].contentWidth}
          title={benefits[0].title}
          description={benefits[0].description}
        />
      </Link>

      <Link href={benefits[1].href} className="block" aria-label={`Explore ${benefits[1].title}`}>
        <div className="absolute left-107.5 -top-26 flex size-[502.361px] items-center justify-center">
          <div className="relative size-[469.089px] rotate-[4.22deg]" style={activityMask}>
            <Image
              src={`${assetBase}-image114.png`}
              alt=""
              fill
              sizes="469px"
              className="pointer-events-none object-cover"
            />
          </div>
        </div>
        <BenefitCaption
          className={`${leftPositions[1]} top-62.75`}
          color={benefits[1].color}
          contentWidth={benefits[1].contentWidth}
          title={benefits[1].title}
          description={benefits[1].description}
        />
      </Link>

      <Link href={benefits[2].href} className="block" aria-label={`Explore ${benefits[2].title}`}>
        <div className="absolute left-[801.98px] -top-33 size-132.5" style={developmentMask}>
          <Image
            src={`${assetBase}-image113.png`}
            alt=""
            fill
            sizes="530px"
            className="pointer-events-none object-cover"
          />
        </div>
        <BenefitCaption
          className={`${leftPositions[2]} top-62.75`}
          color={benefits[2].color}
          contentWidth={benefits[2].contentWidth}
          title={benefits[2].title}
          description={benefits[2].description}
        />
      </Link>

      <Link href={benefits[3].href} className="block" aria-label={`Explore ${benefits[3].title}`}>
        <div className="absolute left-335.5 -top-3.5 size-[416.606px]" style={parentMask}>
          <Image
            src={`${assetBase}-image112.png`}
            alt=""
            fill
            sizes="417px"
            className="pointer-events-none object-cover"
          />
        </div>
        <BenefitCaption
          className={`${leftPositions[3]} top-62.75`}
          color={benefits[3].color}
          contentWidth={benefits[3].contentWidth}
          title={benefits[3].title}
          description={benefits[3].description}
        />
      </Link>
    </div>
  );
}

function DesktopHomeBenefits() {
  return (
    <div className="mx-auto hidden max-w-[1760px] pb-24 pt-28 min-[1600px]:block">
      <BenefitsHeading />
      <div className="mt-20">
        <BenefitArtwork />
      </div>
    </div>
  );
}

function ResponsiveBenefitArtwork({ index }: { index: number }) {
  if (index === 0) {
    return (
      <div className="absolute left-[4.98px] top-3 size-101.5" style={weeklyMask}>
        <Image
          src={`${assetBase}-image108.png`}
          alt=""
          fill
          sizes="406px"
          className="pointer-events-none object-cover"
        />
      </div>
    );
  }

  if (index === 1) {
    return (
      <div className="absolute -left-4 -top-26 size-[502.361px] items-center justify-center">
        <div className="relative size-[469.089px] rotate-[4.22deg]" style={activityMask}>
          <Image
            src={`${assetBase}-image114.png`}
            alt=""
            fill
            sizes="469px"
            className="pointer-events-none object-cover"
          />
        </div>
      </div>
    );
  }

  if (index === 2) {
    return (
      <div className="absolute -left-22.5 -top-33 size-132.5" style={developmentMask}>
        <Image
          src={`${assetBase}-image113.png`}
          alt=""
          fill
          sizes="530px"
          className="pointer-events-none object-cover"
        />
      </div>
    );
  }

  return (
    <div className="absolute left-1 -top-3.5 size-[416.606px]" style={parentMask}>
      <Image
        src={`${assetBase}-image112.png`}
        alt=""
        fill
        sizes="417px"
        className="pointer-events-none object-cover"
      />
    </div>
  );
}

function MobileBenefitCard({ benefit, index }: { benefit: BenefitItem; index: number }) {
  return (
    <Link href={benefit.href} className="group flex h-full w-full flex-col overflow-hidden">
      <div className="relative aspect-422/255 w-full shrink-0 overflow-hidden">
        <div className="pointer-events-none absolute left-1/2 top-0 h-68.75 w-105.5 -translate-x-1/2 origin-top scale-[0.34] min-[380px]:scale-[0.41] min-[480px]:scale-[0.49] sm:scale-[0.65]">
          <ResponsiveBenefitArtwork index={index} />
        </div>
      </div>

      <div
        className="relative z-10 -mt-3 flex flex-1 flex-col items-center rounded-b-[50%_64px] px-4 pb-10 pt-5 text-center sm:-mt-4 sm:rounded-b-[50%_96px] sm:px-6 sm:pb-12 sm:pt-7"
        style={{ backgroundColor: benefit.color }}
      >
        <h3 className="font-nunito text-sm font-semibold leading-snug text-[#263238] sm:text-lg">
          {benefit.title}
        </h3>
        <p className="mt-1.5 font-manrope text-[11px] leading-4 tracking-[-0.084px] text-[#515B60] sm:mt-2 sm:text-sm sm:leading-5">
          {benefit.description}
        </p>
      </div>
    </Link>
  );
}

function ResponsiveBenefitCard({ benefit, index }: { benefit: BenefitItem; index: number }) {
  return (
    <Link
      href={benefit.href}
      className="mx-auto block md:h-104 md:w-82.25 lg:h-133.25 lg:w-105.5 overflow-hidden"
    >
      <div className="relative h-133.25 w-105.5 origin-top-left overflow-hidden md:scale-[0.78] lg:scale-100">
        <ResponsiveBenefitArtwork index={index} />
        <BenefitCaption
          className="left-0 top-62.75"
          color={benefit.color}
          contentWidth={benefit.contentWidth}
          title={benefit.title}
          description={benefit.description}
        />
      </div>
    </Link>
  );
}

function ResponsiveHomeBenefits() {
  return (
    <div className="px-3 py-16 min-[1600px]:hidden sm:px-8 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-290">
        <div className="max-w-3xl px-1 sm:px-0 lg:flex lg:max-w-none lg:items-start lg:justify-between lg:gap-12">
          <div>
            <span className="inline-flex rounded-xl border border-[#FAE1D9] bg-[#FCE9E3] px-2.5 py-1 font-manrope text-sm leading-5.5 tracking-[-0.084px] text-[#614840]">
              What You&apos;ll Find
            </span>
            <h2 className="mt-4 font-nunito text-[clamp(28px,5vw,48px)] font-semibold leading-[1.16] tracking-[-0.48px] text-[#263238]">
              Practical Support Made Simple
            </h2>
          </div>
          <p className="mt-4 sm:mt-6 max-w-142.75 font-manrope text-sm sm:text-base leading-6 tracking-[-0.176px] text-[#515B60]">
            Whether you&apos;re looking for free starter activities, targeted parent guides, or
            comprehensive toolkits, explore trusted OT resources built for everyday family life.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-3 sm:mt-14 sm:gap-6 md:hidden">
          {benefits.map((benefit, index) => (
            <MobileBenefitCard key={benefit.title} benefit={benefit} index={index} />
          ))}
        </div>

        <div className="mt-14 hidden justify-items-center md:grid md:grid-cols-2 md:gap-8">
          {benefits.map((benefit, index) => (
            <ResponsiveBenefitCard key={benefit.title} benefit={benefit} index={index} />
          ))}
        </div>
      </div>
    </div>
  );
}

export function HomeBenefitsSection() {
  return (
    <section className="relative overflow-hidden bg-[#FDFDFC] text-[#263238]">
      <DesktopHomeBenefits />
      <ResponsiveHomeBenefits />
    </section>
  );
}
