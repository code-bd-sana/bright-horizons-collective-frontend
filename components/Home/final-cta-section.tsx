'use client';

import { ArrowRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRef, type CSSProperties } from 'react';
import { MagneticButton } from '@/components/animations';
import { HorizonPortalCanvas } from '@/components/Home/three/horizon-portal-canvas';
import { BHC_EASE, ensureGsapRegistered, gsap, SplitText, useGSAP } from '@/lib/animations/gsap';

const artworkMask: CSSProperties = {
  WebkitMaskImage: 'url(/Home/figma-home-1183-12060-img-image30.svg)',
  maskImage: 'url(/Home/figma-home-1183-12060-img-image30.svg)',
  WebkitMaskPosition: 'center',
  maskPosition: 'center',
  WebkitMaskRepeat: 'no-repeat',
  maskRepeat: 'no-repeat',
  WebkitMaskSize: 'cover',
  maskSize: 'cover',
};

function StaticPortalArtwork() {
  return (
    <div
      aria-hidden="true"
      style={artworkMask}
      className="pointer-events-none absolute inset-0 opacity-25 sm:opacity-30"
    >
      <Image
        src="/Home/figma-home-1183-12060-img-image31.png"
        alt=""
        fill
        sizes="(max-width: 1024px) 100vw, 1280px"
        className="object-cover"
      />
    </div>
  );
}

export function FinalCtaSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const portalCardRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      ensureGsapRegistered();
      const section = sectionRef.current;
      const card = portalCardRef.current;
      if (!section || !card) {
        return;
      }

      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          card,
          { scale: 0.93, y: 36, borderRadius: '44px' },
          {
            scale: 1,
            y: 0,
            borderRadius: '28px',
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top 88%',
              end: 'top 35%',
              scrub: 0.8,
            },
          }
        );

        let split: SplitText | null = null;
        if (headingRef.current) {
          try {
            split = new SplitText(headingRef.current, { type: 'words' });
          } catch {
            split = null;
          }
        }

        if (split?.words && split.words.length > 0) {
          gsap.from(split.words, {
            yPercent: 75,
            autoAlpha: 0,
            duration: 0.65,
            stagger: 0.04,
            ease: BHC_EASE.gentle,
            clearProps: 'transform,opacity,visibility',
            scrollTrigger: {
              trigger: card,
              start: 'top 78%',
              once: true,
            },
          });
        }

        if (copyRef.current) {
          gsap.from(copyRef.current, {
            y: 22,
            autoAlpha: 0,
            duration: 0.7,
            ease: BHC_EASE.smooth,
            clearProps: 'transform,opacity,visibility',
            scrollTrigger: {
              trigger: card,
              start: 'top 76%',
              once: true,
            },
          });
        }

        return () => {
          split?.revert();
        };
      });

      return () => {
        mm.revert();
      };
    },
    { scope: sectionRef }
  );

  return (
    <section ref={sectionRef} className="bg-[#FDFDFC] px-4 py-16 sm:px-8 sm:py-24 lg:py-28">
      <div
        ref={portalCardRef}
        className="relative mx-auto flex min-h-96 max-w-7xl items-center justify-center overflow-hidden rounded-[28px] border-2 border-[#FAF0ED] bg-[#FFFDF8] px-6 py-16 text-center shadow-[0_14px_48px_rgba(39,69,67,0.08)] sm:min-h-108 sm:px-10 sm:py-20"
      >
        {/* Subtle Static Illustration Texture Layer */}
        <StaticPortalArtwork />

        {/* Ambient 3D Horizon Portal */}
        <HorizonPortalCanvas
          className="pointer-events-none absolute inset-0 z-10 h-full w-full"
          fallback={null}
        />

        {/* Frosted Radial Wash for Crisp Typography Contrast */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 bg-radial from-[#FFFDF8]/85 via-[#FFFDF8]/55 to-transparent"
        />

        <div className="relative z-20 flex max-w-2xl flex-col items-center gap-6 sm:gap-7">
          <div className="flex flex-col items-center gap-3.5 sm:gap-4">
            <h2
              ref={headingRef}
              className="font-nunito text-[clamp(26px,5vw,42px)] font-semibold leading-tight tracking-[-0.4px] text-[#414D60]"
            >
              Ready to make everyday support simpler?
            </h2>

            <div ref={copyRef} className="flex flex-col items-center gap-6">
              <p className="max-w-xl font-manrope text-sm leading-6 text-[#607077] sm:text-base">
                Spend less time searching and more time connecting with free and purchasable parent
                guides, curated bundles, engaging activities, and practical developmental toolkits.
              </p>

              <MagneticButton strength={9}>
                <Link
                  href="/parent-resources"
                  className="group inline-flex h-12 items-center gap-2 rounded-full bg-[#F2B59F] px-6 font-nunito text-sm font-semibold text-[#263238] shadow-[0_8px_22px_rgba(242,181,159,0.4)] transition-all hover:bg-[#F2B59F]/90 hover:shadow-[0_12px_28px_rgba(242,181,159,0.5)] sm:px-7 sm:text-base"
                >
                  <span>Explore Parent Resources</span>
                  <ArrowRight
                    aria-hidden="true"
                    className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
                    strokeWidth={2.2}
                  />
                </Link>
              </MagneticButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
