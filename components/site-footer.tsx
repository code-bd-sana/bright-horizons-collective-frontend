import Image from 'next/image';
import Link from 'next/link';
import type { CSSProperties } from 'react';

const productLinks = [
  ['Activity Library', '/explore?tab=activities'],
  ['Parent Resources', '/explore?tab=parent-resources'],
  ['Toy Spotlight', '/explore?tab=therapy-toys'],
  ['Membership', '/membership'],
];

const companyLinks = [
  ['Contact', '/contact'],
  ['FAQs', '/faq'],
  ['Privacy Policy', '/privacy-policy'],
  ['Terms & Membership Agreement', '/terms-and-membership-agreement'],
  ['Affiliate Disclosure', '/affiliate-disclosure'],
  ['Medical Disclaimer', '/medical-disclaimer'],
];

const footerMask: CSSProperties = {
  WebkitMaskImage: 'url(/Home/figma-home-1183-12076-img-image135.svg)',
  maskImage: 'url(/Home/figma-home-1183-12076-img-image135.svg)',
  WebkitMaskPosition: '-588.771px 106.292px',
  maskPosition: '-588.771px 106.292px',
  WebkitMaskRepeat: 'no-repeat',
  maskRepeat: 'no-repeat',
  WebkitMaskSize: '4349.315px 2453.845px',
  maskSize: '4349.315px 2453.845px',
};

const footerWordmarkLetters = [
  {
    src: '/Home/figma-home-1183-12076-img-vector12.svg',
    left: -13.52,
    top: 1339,
    width: 163.856,
    height: 187.229,
    maskPosition: '-780.256px -1302.708px',
  },
  {
    src: '/Home/figma-home-1183-12076-img-vector11.svg',
    left: 165.35,
    top: 1385.39,
    width: 127.382,
    height: 140.841,
    maskPosition: '-959.123px -1349.095px',
  },
  {
    src: '/Home/figma-home-1183-12076-img-vector4.svg',
    left: 303.47,
    top: 1339,
    width: 49.737,
    height: 187.229,
    maskPosition: '-1097.24px -1302.708px',
  },
  {
    src: '/Home/figma-home-1183-12076-img-vector10.svg',
    left: 359.77,
    top: 1354.37,
    width: 153.079,
    height: 226.631,
    maskPosition: '-1153.545px -1318.075px',
  },
  {
    src: '/Home/figma-home-1183-12076-img-vector9.svg',
    left: 522.77,
    top: 1339,
    width: 135.395,
    height: 187.229,
    maskPosition: '-1316.545px -1302.708px',
  },
  {
    src: '/Home/figma-home-1183-12076-img-vector8.svg',
    left: 666.91,
    top: 1350.18,
    width: 110.25,
    height: 178.846,
    maskPosition: '-1460.678px -1313.888px',
  },
  {
    src: '/Home/figma-home-1183-12076-img-vector7.svg',
    left: 834.05,
    top: 1339,
    width: 165.79,
    height: 187.229,
    maskPosition: '-1627.818px -1302.708px',
  },
  {
    src: '/Home/figma-home-1183-12076-img-vector6.svg',
    left: 1014.13,
    top: 1385.39,
    width: 144.237,
    height: 143.635,
    maskPosition: '-1807.904px -1349.095px',
  },
  {
    src: '/Home/figma-home-1183-12076-img-vector5.svg',
    left: 1172.63,
    top: 1385.39,
    width: 127.382,
    height: 140.841,
    maskPosition: '-1966.396px -1349.095px',
  },
  {
    src: '/Home/figma-home-1183-12076-img-vector4.svg',
    left: 1310.74,
    top: 1339,
    width: 49.737,
    height: 187.229,
    maskPosition: '-2104.514px -1302.708px',
  },
  {
    src: '/Home/figma-home-1183-12076-img-vector3.svg',
    left: 1375.34,
    top: 1388.18,
    width: 129.869,
    height: 138.047,
    maskPosition: '-2169.107px -1351.888px',
  },
  {
    src: '/Home/figma-home-1183-12076-img-vector2.svg',
    left: 1508.33,
    top: 1385.39,
    width: 144.237,
    height: 143.635,
    maskPosition: '-2302.1px -1349.095px',
  },
  {
    src: '/Home/figma-home-1183-12076-img-vector1.svg',
    left: 1666.81,
    top: 1385.39,
    width: 135.395,
    height: 140.841,
    maskPosition: '-2460.584px -1349.095px',
  },
  {
    src: '/Home/figma-home-1183-12076-img-vector.svg',
    left: 1810.17,
    top: 1385.67,
    width: 129.316,
    height: 143.356,
    maskPosition: '-2603.943px -1349.376px',
  },
] as const;

function footerWordmarkMask(maskPosition: string): CSSProperties {
  return {
    ...footerMask,
    WebkitMaskPosition: maskPosition,
    maskPosition,
  };
}

const socialLinks = [
  {
    label: 'LinkedIn',
    icon: '/Home/figma-home-1183-12076-img-vector14.svg',
    inset: 'inset-[9.38%]',
    bordered: true,
  },
  {
    label: 'Twitter',
    icon: '/Home/figma-home-1183-12076-img-vector15.svg',
    inset: 'inset-[15.62%_3.12%_9.38%_12.5%]',
    bordered: false,
  },
];

function FooterLogo() {
  return (
    <Link
      href="/"
      aria-label="Bright Horizons Collective"
      className="relative block h-21.25 w-25.25 overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.05)]"
    >
      <Image
        src="/Home/figma-home-1183-12076-img-image1.png"
        alt="Bright Horizons Collective"
        fill
        sizes="101px"
        className="object-cover object-top"
      />
    </Link>
  );
}

function SocialLinks() {
  return (
    <div className="flex gap-3" aria-label="Social links">
      {socialLinks.map(({ label, icon, inset, bordered }) => (
        <Link
          key={label}
          href="#"
          aria-label={label}
          className={`flex size-10 items-center justify-center rounded-[50px] bg-[#FFFDF8] ${bordered ? 'border border-[#F6E6D4]' : ''}`}
        >
          <span className="relative size-5">
            <Image src={icon} alt="" fill sizes="20px" aria-hidden="true" className={inset} />
          </span>
        </Link>
      ))}
    </div>
  );
}

function FooterForm({ className = 'w-[384px]' }: { className?: string }) {
  return (
    <form action="#" className={`flex ${className} flex-col gap-2`}>
      <label
        htmlFor="footer-email"
        className="font-manrope text-sm font-medium leading-5.5 tracking-[0.84px] text-[#263238]"
      >
        Subscribe Newsletter
      </label>
      <div className="flex h-10.5 items-center gap-2">
        <input
          id="footer-email"
          type="email"
          placeholder="Email"
          className="h-full min-w-0 flex-1 rounded-full border border-[#E2E8F0] bg-white px-3 font-manrope text-sm leading-5.5 tracking-[-0.084px] text-[#263238] outline-none placeholder:text-[#64748B] focus:border-[#2F7D7E]"
        />
        <button
          type="submit"
          className="h-full shrink-0 min-w-20 rounded-full bg-[#F2B59F] px-4 font-nunito text-sm font-medium leading-5 tracking-[-0.084px] text-[#614840] hover:bg-[#F2B59F]/80 transition-colors"
        >
          Subscribe
        </button>
      </div>
    </form>
  );
}

function FooterMenu({ title, links, width }: { title: string; links: string[][]; width: string }) {
  return (
    <nav aria-label={`${title} links`} className={width}>
      <h2 className="font-manrope text-base font-medium leading-6 tracking-[0.96px] text-[#263238]">
        {title}
      </h2>
      <ul className="mt-3.5 space-y-2.5 font-manrope text-sm font-normal leading-5.5 tracking-[-0.084px] text-[#515B60]">
        {links.map(([label, href]) => (
          <li key={label}>
            <Link href={href} className="transition-colors hover:text-[#2F7D7E]">
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function FooterWordmark() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      {footerWordmarkLetters.map((letter) => (
        <Image
          key={`${letter.src}-${letter.left}`}
          src={letter.src}
          alt=""
          width={letter.width}
          height={letter.height}
          className="absolute max-w-none"
          style={{
            left: letter.left,
            top: letter.top,
            ...footerWordmarkMask(letter.maskPosition),
          }}
        />
      ))}
    </div>
  );
}

function FooterBackground() {
  return (
    <>
      <div
        aria-hidden="true"
        style={footerMask}
        className="pointer-events-none absolute -left-51.25 -top-17.5 h-[1537px] w-[2296px]"
      >
        <Image
          src="/Home/figma-home-1183-12076-img-image136.png"
          alt=""
          fill
          sizes="2296px"
          className="object-cover"
        />
      </div>
      <div className="pointer-events-none absolute left-177 top-177.25 flex size-[339.927px] items-center justify-center mix-blend-multiply">
        <div className="-scale-y-100 rotate-[-172.75deg]">
          <div className="relative size-76">
            <Image
              src="/Home/figma-home-1183-12076-img-image3.png"
              alt=""
              fill
              sizes="304px"
              className="object-cover"
            />
          </div>
        </div>
      </div>
      <div className="pointer-events-none absolute left-[1575px] top-124.25 h-48 w-97.5 overflow-hidden">
        <Image
          src="/Home/figma-home-1183-12076-img-image29.png"
          alt=""
          fill
          sizes="390px"
          className="h-[202.45%] w-full! max-w-none object-cover object-top"
        />
      </div>
      <div className="pointer-events-none absolute left-32.75 top-246.75 h-44.75 w-61.5 overflow-hidden">
        <Image
          src="/Home/figma-home-1183-12076-img-image2.png"
          alt=""
          fill
          sizes="246px"
          className="h-[117.12%] w-full! max-w-none object-cover object-top"
        />
      </div>
      <FooterWordmark />
    </>
  );
}

function DesktopFooter() {
  return (
    <footer
      id="contact"
      className="relative hidden h-366.75 overflow-hidden bg-[#FDFDFC] min-[1600px]:block"
      style={{
        backgroundImage:
          'linear-gradient(180deg, rgba(224, 242, 254, 0) 0%, rgb(224, 242, 254) 35.577%, rgb(224, 242, 254) 52.404%, rgb(224, 242, 254) 75.481%, rgb(224, 242, 254) 100%)',
      }}
    >
      <FooterBackground />
      <div className="absolute left-1/2 top-73 z-10 flex w-291.5 -translate-x-1/2 items-start gap-40">
        <div className="flex w-[384px] flex-col gap-8">
          <div className="flex w-full flex-col gap-4">
            <FooterLogo />
            <p className="font-manrope text-sm font-normal leading-5.5 tracking-[-0.084px] text-[#515B60]">
              Personalized pediatric OT activities and weekly plans for families, created by a
              licensed occupational therapist.
            </p>
            <FooterForm />
          </div>
          <SocialLinks />
        </div>
        <div className="flex items-start gap-6">
          <FooterMenu title="Product" links={productLinks} width="w-[346px]" />
          <FooterMenu title="Company" links={companyLinks} width="w-[280px]" />
        </div>
      </div>
    </footer>
  );
}

function CompactFooterDecoration() {
  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-130 -top-47.5 h-232.5 w-347.5 opacity-70"
      >
        <Image
          src="/Home/figma-home-1183-12076-img-image136.png"
          alt=""
          fill
          sizes="1390px"
          className="object-cover"
        />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-10 -bottom-8.5 size-52 -rotate-12 opacity-80 mix-blend-multiply sm:left-8 sm:size-64"
      >
        <Image
          src="/Home/figma-home-1183-12076-img-image3.png"
          alt=""
          fill
          sizes="256px"
          className="object-contain"
        />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-8 -bottom-5.5 h-36 w-36 overflow-hidden opacity-75 sm:right-8 sm:h-44 sm:w-44"
      >
        <Image
          src="/Home/figma-home-1183-12076-img-image29.png"
          alt=""
          fill
          sizes="176px"
          className="object-cover object-top"
        />
      </div>
    </>
  );
}

function CompactFooter() {
  return (
    <footer
      id="contact-compact"
      className="relative overflow-hidden bg-[#FDFDFC] px-4 py-16 sm:px-8 sm:py-24 min-[1600px]:hidden"
      style={{
        backgroundImage:
          'linear-gradient(180deg, rgba(224, 242, 254, 0) 0%, rgb(224, 242, 254) 35.577%, rgb(224, 242, 254) 100%)',
      }}
    >
      <CompactFooterDecoration />
      <div className="relative z-10 mx-auto max-w-290">
        <div className="grid gap-10 sm:grid-cols-2 sm:gap-12 lg:grid-cols-[1.5fr_1fr_1fr]">
          <div className="flex flex-col gap-4 max-w-md">
            <FooterLogo />
            <p className="font-manrope text-sm leading-5.5 tracking-[-0.084px] text-[#515B60]">
              Personalized pediatric OT activities and weekly plans for families, created by a
              licensed occupational therapist.
            </p>
            <FooterForm className="w-full" />
            <SocialLinks />
          </div>
          <div className="col-span-1 grid grid-cols-2 gap-6 sm:col-span-1 sm:gap-8 lg:col-span-2">
            <FooterMenu title="Product" links={productLinks} width="w-full" />
            <FooterMenu title="Company" links={companyLinks} width="w-full" />
          </div>
        </div>
      </div>
    </footer>
  );
}

export function SiteFooter() {
  return (
    <>
      <DesktopFooter />
      <CompactFooter />
    </>
  );
}
