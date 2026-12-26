'use client';

import Image from 'next/image';
import { useRef } from 'react';
import { TiltCard } from '@/components/animations';
import { BHC_EASE, ensureGsapRegistered, gsap, useGSAP } from '@/lib/animations/gsap';

const assetBase = '/Home/figma-home-1183-11743-img';

const credentialsList = [
  'Licensed Pediatric Occupational Therapist',
  'NBCOT Certified',
  '7+ years clinical practice',
  'Home Health Specialist',
  'Evidence-Based Practice',
  'Family-Centered Care',
];

export function FounderSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLElement>(null);
  const storyRef = useRef<HTMLDivElement>(null);
  const brushRef = useRef<HTMLDivElement>(null);
  const credentialsRef = useRef<HTMLDivElement>(null);
  const portraitWrapRef = useRef<HTMLDivElement>(null);
  const haloRef = useRef<HTMLDivElement>(null);
  const flareRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      ensureGsapRegistered();
      const section = sectionRef.current;
      if (!section) {
        return;
      }

      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        if (headingRef.current) {
          gsap.from(headingRef.current, {
            y: 30,
            autoAlpha: 0,
            duration: 0.8,
            ease: BHC_EASE.smooth,
            clearProps: 'transform,opacity,visibility',
            scrollTrigger: {
              trigger: headingRef.current,
              start: 'top 86%',
              once: true,
            },
          });
        }

        if (storyRef.current) {
          const paragraphs = Array.from(storyRef.current.children);
          paragraphs.forEach((p) => {
            gsap.from(p, {
              y: 16,
              opacity: 0.35,
              duration: 0.7,
              ease: BHC_EASE.smooth,
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: p,
                start: 'top 85%',
                once: true,
              },
            });
          });
        }

        // Animated brush stroke sweep reveal
        if (brushRef.current) {
          gsap.fromTo(
            brushRef.current,
            { clipPath: 'inset(0 100% 0 0)' },
            {
              clipPath: 'inset(0 0% 0 0)',
              duration: 1.15,
              ease: 'power2.inOut',
              clearProps: 'clipPath',
              scrollTrigger: {
                trigger: brushRef.current,
                start: 'top 88%',
                once: true,
              },
            }
          );
        }

        if (credentialsRef.current) {
          gsap.from(credentialsRef.current.children, {
            y: 20,
            scale: 0.94,
            autoAlpha: 0,
            duration: 0.6,
            stagger: { amount: 0.35, from: 'start' },
            ease: BHC_EASE.smooth,
            clearProps: 'transform,opacity,visibility',
            scrollTrigger: {
              trigger: credentialsRef.current,
              start: 'top 88%',
              once: true,
            },
          });
        }

        // Multi-depth portrait parallax & continuous slow halo rotation
        if (haloRef.current) {
          gsap.to(haloRef.current, {
            rotation: 360,
            duration: 42,
            repeat: -1,
            ease: 'none',
          });
        }

        if (portraitWrapRef.current) {
          gsap.from(portraitWrapRef.current, {
            y: 40,
            scale: 0.95,
            autoAlpha: 0,
            duration: 0.9,
            ease: BHC_EASE.smooth,
            clearProps: 'transform,opacity,visibility',
            scrollTrigger: {
              trigger: portraitWrapRef.current,
              start: 'top 85%',
              once: true,
            },
          });
        }

        if (flareRef.current) {
          gsap.to(flareRef.current, {
            y: -36,
            x: 18,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1,
            },
          });
        }
      });

      return () => {
        mm.revert();
      };
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden bg-linear-to-b from-[#F6E6D4] via-[#F6E6D4] to-[#F4DEC4] px-4 py-16 text-[#263238] sm:px-8 sm:py-24 lg:py-28"
    >
      {/* Subtle warm radial ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[12%] top-[18%] h-120 w-120 rounded-full bg-[#FFFDF8]/45 blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-7xl">
        <header ref={headingRef} className="flex flex-col items-center gap-3.5 text-center">
          <span className="rounded-xl border border-[#FAE1D9] bg-[#FFFDF8] px-2.5 py-1.5 font-manrope text-sm leading-5.5 tracking-[-0.084px] text-[#614840]">
            Who we are
          </span>
          <h2 className="max-w-3xl font-nunito text-[clamp(28px,5vw,48px)] font-semibold leading-[1.16] tracking-[-0.48px] text-[#263238]">
            Meet the OT Behind Bright Horizons Collective.
          </h2>
        </header>

        <div className="mt-12 grid items-center gap-12 sm:mt-16 lg:grid-cols-12 lg:gap-14">
          {/* Left Editorial Letter & Credentials */}
          <div className="flex flex-col items-start gap-6 lg:col-span-7">
            <div className="flex w-full flex-col gap-5 sm:gap-6">
              <div
                ref={storyRef}
                className="space-y-4 font-manrope text-sm leading-relaxed tracking-[-0.27px] text-[#263238] sm:text-base lg:text-lg lg:leading-7"
              >
                <p className="text-lg font-medium text-[#174A4D] sm:text-xl">Hi, I&apos;m Jaicy.</p>
                <p>
                  I&apos;m a licensed pediatric occupational therapist passionate about helping
                  children grow through meaningful play while empowering parents with practical,
                  evidence-based guidance.
                </p>
                <p>
                  Bright Horizons Collective was created to simplify developmental support by
                  bringing together therapist-designed activities, parent education, printable
                  toolkits, and trusted developmental resources into one easy-to-use platform.
                </p>
                <p>
                  My goal is to help families spend less time wondering what to do next and more
                  time creating meaningful moments together.
                </p>
              </div>

              <div ref={brushRef} className="w-full max-w-132.75">
                <Image
                  src={`${assetBase}-line4.svg`}
                  alt=""
                  width={531}
                  height={18}
                  className="h-auto w-full object-contain"
                />
              </div>
            </div>

            <div className="flex w-full flex-col items-start gap-4 pt-1">
              <h3 className="font-nunito text-2xl font-semibold leading-tight tracking-[-0.4px] text-[#515B60] sm:text-[32px] lg:text-[40px]">
                Jaicy
              </h3>

              <div
                ref={credentialsRef}
                className="grid w-full max-w-165 grid-cols-1 border-l border-t border-[#EBC0AF] sm:grid-cols-2 lg:grid-cols-3"
              >
                {credentialsList.map((cred) => (
                  <div
                    key={cred}
                    className="flex items-center justify-center border-b border-r border-[#EBC0AF] bg-[#FFFDF8]/35 p-3.5 text-center backdrop-blur-2xs transition-colors hover:bg-[#FFFDF8]/70 sm:p-4"
                  >
                    <p className="font-manrope text-xs leading-5 tracking-[-0.084px] text-[#493630] sm:text-sm sm:leading-5.5">
                      {cred}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right 3D-Layered Portrait Stack */}
          <div ref={portraitWrapRef} className="flex justify-center lg:col-span-5 lg:justify-end">
            <TiltCard maxTilt={5} scaleOnHover={1.02} glare={false} className="relative">
              <div className="relative h-96 w-76 sm:h-116 sm:w-94 lg:h-124 lg:w-102">
                {/* Back Rotating Botanical Halo Ring */}
                <div
                  ref={haloRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-4 rounded-full border-2 border-dashed border-[#F2985E]/35"
                />

                {/* Soft Sculpted Arch Card Behind Portrait */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-3 bottom-0 top-6 rounded-t-[190px] rounded-b-[36px] border-2 border-white/75 bg-[#FFFDF8]/65 shadow-[0_24px_60px_rgba(73,54,48,0.12)]"
                />

                {/* Masked Founder Portrait */}
                <div
                  className="relative h-full w-full overflow-hidden rounded-t-[200px] rounded-b-[36px] border-4 border-white/90 bg-[#F9F3ED] shadow-[0_18px_48px_rgba(73,54,48,0.14)]"
                  style={{ transform: 'translateZ(20px)' }}
                >
                  <Image
                    src={`${assetBase}-image131.png`}
                    alt="Jaicy, licensed pediatric occupational therapist"
                    fill
                    sizes="(max-width: 640px) 304px, (max-width: 1024px) 376px, 408px"
                    className="object-cover object-top"
                  />
                </div>

                {/* Front Warm Bokeh Flare */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-8 -top-10 size-44 opacity-80 sm:size-56"
                  style={{ mixBlendMode: 'plus-lighter', transform: 'translateZ(36px)' }}
                >
                  <div ref={flareRef} className="relative h-full w-full">
                    <Image
                      src={`${assetBase}-image132.png`}
                      alt=""
                      fill
                      sizes="224px"
                      className="rotate-24 object-contain"
                    />
                  </div>
                </div>
              </div>
            </TiltCard>
          </div>
        </div>
      </div>
    </section>
  );
}
