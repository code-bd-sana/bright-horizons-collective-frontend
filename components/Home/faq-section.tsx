'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';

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

function FaqToggle({ open }: { open: boolean }) {
  return (
    <Image
      src={
        open
          ? '/Home/figma-home-1183-11826-img-vector1.svg'
          : '/Home/figma-home-1183-11826-img-vector2.svg'
      }
      alt=""
      width={16}
      height={16}
      aria-hidden="true"
      className="shrink-0"
    />
  );
}

function FaqList({ compact = false }: { compact?: boolean }) {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <div className={compact ? 'flex flex-col gap-3' : 'flex flex-col gap-4'}>
      {faqs.map((faq, index) => {
        const open = openIndex === index;

        return (
          <article
            key={faq.question}
            className={`rounded-[15px] border p-4 sm:p-5 transition-all ${
              open
                ? 'border-[#E9F1EE] bg-white shadow-[0_2px_8px_rgba(198,202,209,0.22)]'
                : 'border-[#D2E3DC] bg-white'
            }`}
          >
            <button
              type="button"
              aria-expanded={open}
              onClick={() => setOpenIndex(open ? -1 : index)}
              className="flex w-full items-center justify-between gap-4 text-left font-nunito text-base sm:text-[18px] font-medium leading-6 text-[#263238]"
            >
              <span>{faq.question}</span>
              <FaqToggle open={open} />
            </button>
            {open && (
              <p className="mt-2.5 font-manrope text-xs sm:text-base leading-5 sm:leading-6 text-[#7D8488]">
                {faq.answer}
              </p>
            )}
          </article>
        );
      })}
    </div>
  );
}

function DesktopFaq() {
  return (
    <section id="faq" className="hidden h-195.5 bg-[#FDFDFC] px-20 py-40 min-[1600px]:block">
      <div className="mx-auto flex h-115.5 max-w-[1760px] justify-between">
        <div className="flex h-115.5 w-179.75 flex-col gap-52.5">
          <div>
            <h2 className="font-nunito text-[40px] font-semibold leading-12 tracking-[-0.4px] text-[#263238]">
              Frequently asked questions
            </h2>
            <p className="mt-4 max-w-163.75 font-manrope text-base leading-6 text-[#607077]">
              Everything you need to know about Bright Horizons Collective and how we support your
              family&apos;s journey.
            </p>
          </div>

          <div className="relative h-35 w-68.25 overflow-hidden rounded-2xl bg-[#F6E6D4] text-center">
            <Image
              src="/Home/figma-home-1183-11826-img-image132-vectorized.svg"
              alt=""
              width={73}
              height={81}
              aria-hidden="true"
              className="pointer-events-none absolute -left-2 -top-12.25"
            />
            <p className="absolute left-0 top-5.5 w-full font-nunito text-[18px] font-semibold leading-6.75 text-[#614840]">
              Still have questions?
            </p>
            <Link
              href="/contact"
              className="absolute left-14.5 top-18.75 inline-flex h-10 items-center gap-2 rounded-full bg-white px-5 font-nunito text-sm font-medium leading-5 text-[#263238]"
            >
              Get in touch
              <Image
                src="/Home/figma-home-1183-11826-img-vector.svg"
                alt=""
                width={16}
                height={16}
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>
        <div className="w-217">
          <FaqList />
        </div>
      </div>
    </section>
  );
}

function CompactFaq() {
  return (
    <section
      id="faq"
      className="bg-[#FDFDFC] px-4 py-16 min-[1600px]:hidden sm:px-8 sm:py-24 lg:py-32"
    >
      <div className="mx-auto max-w-290">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.3fr] lg:gap-16 items-start">
          <div>
            <h2 className="font-nunito text-[clamp(28px,5vw,40px)] font-semibold leading-tight tracking-[-0.4px] text-[#263238]">
              Frequently asked questions
            </h2>
            <p className="mt-3 sm:mt-4 max-w-163.75 font-manrope text-sm sm:text-base leading-6 text-[#607077]">
              Everything you need to know about Bright Horizons Collective and how we support your
              family&apos;s journey.
            </p>
            <div className="relative mx-auto mt-8 h-35 w-full max-w-68.25 overflow-hidden rounded-2xl bg-[#F6E6D4] text-center sm:mt-10 lg:mx-0">
              <Image
                src="/Home/figma-home-1183-11826-img-image132-vectorized.svg"
                alt=""
                width={73}
                height={81}
                aria-hidden="true"
                className="pointer-events-none absolute -left-2 -top-12.25"
              />
              <p className="absolute left-0 top-5.5 w-full font-nunito text-[18px] font-semibold leading-6.75 text-[#614840]">
                Still have questions?
              </p>
              <Link
                href="/contact"
                className="absolute left-1/2 top-18.75 inline-flex h-10 -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-white px-5 font-nunito text-sm font-medium leading-5 text-[#263238] hover:bg-white/90 transition-colors"
              >
                Get in touch
                <Image
                  src="/Home/figma-home-1183-11826-img-vector.svg"
                  alt=""
                  width={16}
                  height={16}
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>
          <div>
            <FaqList compact />
          </div>
        </div>
      </div>
    </section>
  );
}

export function FaqSection() {
  return (
    <>
      <DesktopFaq />
      <CompactFaq />
    </>
  );
}
