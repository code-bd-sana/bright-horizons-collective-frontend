'use client';

import { ArrowRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { MagneticButton, TiltCard } from '@/components/animations';
import {
  BHC_EASE,
  ensureGsapRegistered,
  gsap,
  ScrollTrigger,
  useGSAP,
} from '@/lib/animations/gsap';

const faqs = [
  {
    question: 'What age range do the activities and resources cover?',
    answer:
      'Resources and activities are designed for children aged 0–8 years, organized by developmental stage and topic so you can quickly find practical support for where your child is right now.',
  },
  {
    question: 'How is Bright Horizons Collective different from other activity websites?',
    answer:
      "Every resource and activity is written by pediatric occupational therapists to support your child's development, explaining both what to do and why it works in everyday routines.",
  },
  {
    question: 'Do I need special materials or equipment?',
    answer:
      'No. Activities and printable guides use simple, everyday items and include clear guidance so you can prepare with confidence.',
  },
  {
    question: 'How do free and paid parent resources work?',
    answer:
      'Every category includes free resources alongside individual guides, curated bundles, and comprehensive toolkits you can purchase whenever your family needs them—with no ongoing commitment required.',
  },
  {
    question: 'What happens after I download or purchase a resource?',
    answer:
      'You get instant access to your guides, printable checklists, bundles, or toolkits in your account so you can revisit and use them anytime with your family.',
  },
];

function FaqAccordionItem({
  question,
  answer,
  isOpen,
  onToggle,
}: {
  question: string;
  answer: string;
  isOpen: boolean;
  onToggle: () => void;
}) {
  const answerWrapRef = useRef<HTMLDivElement>(null);
  const answerInnerRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    ensureGsapRegistered();
    const wrap = answerWrapRef.current;
    const inner = answerInnerRef.current;
    if (!wrap || !inner) {
      return;
    }

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion) {
      gsap.set(wrap, {
        height: isOpen ? 'auto' : 0,
        autoAlpha: isOpen ? 1 : 0,
      });
      return;
    }

    if (isOpen) {
      gsap.to(wrap, {
        height: 'auto',
        autoAlpha: 1,
        duration: 0.38,
        ease: BHC_EASE.smooth,
        overwrite: 'auto',
        onComplete: () => {
          ScrollTrigger.refresh();
        },
      });
      gsap.fromTo(
        inner,
        { y: -6, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.32, delay: 0.06, ease: 'power2.out', overwrite: 'auto' }
      );
    } else {
      gsap.to(wrap, {
        height: 0,
        autoAlpha: 0,
        duration: 0.3,
        ease: 'power2.inOut',
        overwrite: 'auto',
        onComplete: () => {
          ScrollTrigger.refresh();
        },
      });
    }
  }, [isOpen]);

  return (
    <article
      className={`rounded-2xl border p-5 transition-all duration-300 sm:p-6 ${
        isOpen
          ? 'border-[#2F7D7E]/35 bg-white shadow-[0_10px_28px_rgba(23,74,77,0.08)]'
          : 'border-[#DCEAE4] bg-white hover:border-[#ACCBCB]'
      }`}
    >
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={onToggle}
        className="flex w-full cursor-pointer items-center justify-between gap-4 text-left font-nunito text-base font-medium leading-6 text-[#263238] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2F7D7E] sm:text-lg"
      >
        <span>{question}</span>
        {/* Animated + to - morph icon */}
        <span
          aria-hidden="true"
          className={`relative flex size-7 shrink-0 items-center justify-center rounded-full transition-colors duration-300 ${
            isOpen ? 'bg-[#174A4D]/10 text-[#174A4D]' : 'bg-[#F4F9F9] text-[#2F7D7E]'
          }`}
        >
          <span className="h-0.5 w-3 rounded-full bg-current" />
          <span
            className={`absolute h-3 w-0.5 rounded-full bg-current transition-transform duration-300 ${
              isOpen ? 'scale-y-0 rotate-90' : 'scale-y-100 rotate-0'
            }`}
          />
        </span>
      </button>

      <div
        ref={answerWrapRef}
        style={{
          height: isOpen ? 'auto' : 0,
          overflow: 'hidden',
          opacity: isOpen ? 1 : 0,
          visibility: isOpen ? 'visible' : 'hidden',
        }}
      >
        <p
          ref={answerInnerRef}
          className="pt-3 font-manrope text-sm leading-6 text-[#607077] sm:text-base"
        >
          {answer}
        </p>
      </div>
    </article>
  );
}

export function FaqSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const leftRailRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [openIndex, setOpenIndex] = useState(0);

  useGSAP(
    () => {
      ensureGsapRegistered();
      const section = sectionRef.current;
      if (!section) {
        return;
      }

      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        if (leftRailRef.current) {
          gsap.from(leftRailRef.current, {
            x: -24,
            autoAlpha: 0,
            duration: 0.75,
            ease: BHC_EASE.smooth,
            clearProps: 'transform,opacity,visibility',
            scrollTrigger: {
              trigger: leftRailRef.current,
              start: 'top 86%',
              once: true,
            },
          });
        }

        if (listRef.current) {
          gsap.from(listRef.current.children, {
            y: 28,
            autoAlpha: 0,
            duration: 0.65,
            stagger: 0.08,
            ease: BHC_EASE.smooth,
            clearProps: 'transform,opacity,visibility',
            scrollTrigger: {
              trigger: listRef.current,
              start: 'top 85%',
              once: true,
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
      id="faq"
      className="bg-[#FDFDFC] px-4 py-16 text-[#263238] sm:px-8 sm:py-24 lg:py-32"
    >
      <div className="mx-auto max-w-7xl">
        <div className="grid items-start gap-10 lg:grid-cols-[1fr_1.35fr] lg:gap-16">
          {/* Left Sticky Support Rail */}
          <div ref={leftRailRef} className="lg:sticky lg:top-28">
            <h2 className="font-nunito text-[clamp(28px,5vw,42px)] font-semibold leading-tight tracking-[-0.4px] text-[#263238]">
              Frequently asked questions
            </h2>
            <p className="mt-3.5 max-w-lg font-manrope text-sm leading-6 text-[#607077] sm:text-base">
              Everything you need to know about Bright Horizons Collective and how we support your
              family&apos;s journey.
            </p>

            <div className="mt-8 max-w-72 sm:mt-10">
              <TiltCard
                maxTilt={7}
                scaleOnHover={1.02}
                glareColor="rgba(255, 253, 248, 0.7)"
                className="rounded-2xl"
              >
                <div className="group relative overflow-hidden rounded-2xl border border-[#F3D7BC] bg-[#F6E6D4] px-6 py-6 text-center shadow-[0_10px_28px_rgba(73,54,48,0.08)]">
                  <Image
                    src="/Home/figma-home-1183-11826-img-image132-vectorized.svg"
                    alt=""
                    width={73}
                    height={81}
                    aria-hidden="true"
                    className="pointer-events-none absolute -left-2 -top-11 transition-transform duration-500 group-hover:rotate-12 group-hover:scale-110"
                  />
                  <p className="relative z-10 font-nunito text-lg font-semibold leading-6.75 text-[#614840]">
                    Still have questions?
                  </p>
                  <div className="relative z-10 mt-4 flex justify-center">
                    <MagneticButton strength={7}>
                      <Link
                        href="/contact"
                        className="group/btn inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-full bg-white px-5 font-nunito text-sm font-semibold leading-5 text-[#263238] shadow-xs transition-colors hover:bg-[#FFFDF8]"
                      >
                        <span>Get in touch</span>
                        <ArrowRight
                          aria-hidden="true"
                          className="size-4 transition-transform duration-200 group-hover/btn:translate-x-0.5"
                          strokeWidth={2}
                        />
                      </Link>
                    </MagneticButton>
                  </div>
                </div>
              </TiltCard>
            </div>
          </div>

          {/* Right Animated Accordion List */}
          <div ref={listRef} className="flex flex-col gap-3.5 sm:gap-4">
            {faqs.map((faq, index) => (
              <FaqAccordionItem
                key={faq.question}
                question={faq.question}
                answer={faq.answer}
                isOpen={openIndex === index}
                onToggle={() => setOpenIndex((prev) => (prev === index ? -1 : index))}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
