import type { ExploreContentType } from '@/lib/explore-data';
import Image from 'next/image';

const transitionArtwork = {
  Activities: 'kite',
  'Parent Resources': 'light',
  'Therapy Toys': 'sun',
} as const;

export function ExploreWaveTransition({ activeType }: { activeType: ExploreContentType }) {
  const artwork = transitionArtwork[activeType];

  return (
    <section
      aria-hidden="true"
      className="relative h-80 overflow-hidden bg-[#FDFDFC] max-lg:h-56 max-md:h-40 max-sm:h-32"
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-4 bg-[#dff1fd]" />
      <Image
        src="/Home/figma-home-1183-10956-img-union.svg"
        alt=""
        width={2140}
        height={502}
        className="z-10 pointer-events-none absolute left-1/2 top-[-219.33px] max-w-none -translate-x-1/2 max-lg:-top-36 max-lg:h-82.5 max-lg:w-350 max-md:-top-25.5 max-md:w-250 max-md:h-58.75 max-sm:-top-20.5 max-sm:w-200 max-sm:h-47"
        priority
      />

      {artwork === 'kite' ? (
        <div className="pointer-events-none relative z-20 mx-auto h-full max-w-480">
          <div className="absolute left-[calc(50%+372px)] top-16 flex h-70.25 w-68.5 items-center justify-center max-lg:left-auto max-lg:right-[2%] max-lg:top-6 max-lg:scale-75 max-lg:origin-top-right max-md:scale-50 max-md:top-6 max-sm:scale-[0.4] max-sm:top-6">
            <div className="rotate-[43.43deg]">
              <div className="relative h-[278.712px] w-[114.444px] overflow-hidden">
                <Image
                  src="/Home/figma-explore-kite.png"
                  alt=""
                  width={398}
                  height={627}
                  className="absolute left-[-29.02%] top-[-5.43%] h-[109.24%] w-[168.87%] max-w-none"
                  priority
                />
              </div>
            </div>
          </div>
        </div>
      ) : (
        <Image
          src={`/Home/figma-explore-${artwork}.png`}
          alt=""
          width={artwork === 'light' ? 313 : 413}
          height={artwork === 'light' ? 313 : 413}
          className="pointer-events-none relative z-20 ml-auto mr-[6%] mt-4 h-auto w-72 max-lg:w-52 max-md:w-36 max-sm:w-28"
          priority
        />
      )}
    </section>
  );
}

export default ExploreWaveTransition;
