'use client';

import { ChevronDown, Menu, ShoppingCart, User, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { MagneticButton } from '@/components/animations';
import { Logo } from '@/components/logo';
import { useCartStore, useHasMounted } from '@/features/cart/store/use-cart-store';
import {
  PARENT_RESOURCE_CATEGORY_DETAILS,
  getParentResourceCategoryHref,
} from '@/features/parent-resources';
import { BHC_EASE, ensureGsapRegistered, gsap, useGSAP } from '@/lib/animations/gsap';
import { useSession } from '@/services/api/auth/auth.queries';

export interface NavItem {
  label: string;
  href: string;
  isExternal?: boolean;
}

const defaultNavItems: NavItem[] = [
  { label: 'Home', href: '/' },
  { label: 'Parent Resources', href: '/parent-resources' },
  { label: 'Explore', href: '/explore' },
  { label: 'Ask an OT', href: '/ask-an-ot' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
];

export interface NavbarProps {
  navItems?: NavItem[];
  className?: string;
}

function isNavItemActive(href: string, pathname: string, activeTab: string | null): boolean {
  if (href === '/') {
    return pathname === '/';
  }
  if (href === '/parent-resources') {
    return (
      pathname === '/parent-resources' ||
      pathname.startsWith('/parent-resources/') ||
      (pathname === '/explore' && activeTab === 'parent-resources') ||
      pathname.startsWith('/explore/parent-resources')
    );
  }
  if (href === '/explore') {
    return (
      (pathname === '/explore' && activeTab !== 'parent-resources') ||
      pathname.startsWith('/explore/activities')
    );
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavbarContent({ navItems = defaultNavItems, className = '' }: NavbarProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const activeTab = searchParams.get('tab')?.toLowerCase() ?? null;
  const activeCategory = searchParams.get('category') ?? '';

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileResourcesOpen, setMobileResourcesOpen] = useState(false);
  const [desktopResourcesOpen, setDesktopResourcesOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const navRef = useRef<HTMLElement>(null);
  const linksWrapRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const itemRefs = useRef<Record<string, HTMLElement | null>>({});
  const resourcesMenuRef = useRef<HTMLDivElement>(null);
  const dropdownPanelRef = useRef<HTMLDivElement>(null);

  const { data: session } = useSession();
  const mounted = useHasMounted();
  const cartCount = useCartStore((state) => state.items.length);
  const showCartBadge = mounted && cartCount > 0;

  const isAuthenticated = Boolean(session?.user);
  const accountHref = isAuthenticated
    ? session?.role === 'admin'
      ? '/dashboard/admin/settings'
      : '/dashboard/settings'
    : '/login';
  const isAccountActive =
    pathname === '/login' ||
    pathname === '/register' ||
    pathname.startsWith('/dashboard/settings') ||
    pathname.startsWith('/dashboard/admin/settings');
  const isCartActive = pathname === '/cart';

  const activeItem = navItems.find((item) => isNavItemActive(item.href, pathname, activeTab));

  const moveIndicatorToLabel = useCallback((label: string | null, immediate = false) => {
    const indicator = indicatorRef.current;
    const container = linksWrapRef.current;
    if (!indicator || !container) {
      return;
    }

    if (!label) {
      gsap.to(indicator, {
        autoAlpha: 0,
        duration: immediate ? 0 : 0.2,
        overwrite: 'auto',
      });
      return;
    }

    const target = itemRefs.current[label];
    if (!target) {
      return;
    }

    const left = target.offsetLeft;
    const width = target.offsetWidth;

    if (immediate) {
      gsap.set(indicator, { x: left, width, autoAlpha: 1 });
    } else {
      gsap.to(indicator, {
        x: left,
        width,
        autoAlpha: 1,
        duration: 0.34,
        ease: BHC_EASE.smooth,
        overwrite: 'auto',
      });
    }
  }, []);

  // Subtle floating entrance on mount
  useGSAP(
    () => {
      ensureGsapRegistered();
      const nav = navRef.current;
      if (!nav) {
        return;
      }

      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from(nav, {
          y: -16,
          autoAlpha: 0,
          duration: 0.6,
          ease: BHC_EASE.smooth,
          clearProps: 'transform,opacity,visibility',
        });
      });

      return () => {
        mm.revert();
      };
    },
    { scope: navRef }
  );

  // Keep sliding active pill aligned with route & window resizes
  useEffect(() => {
    ensureGsapRegistered();
    moveIndicatorToLabel(activeItem?.label ?? null, true);

    const handleResize = () => {
      moveIndicatorToLabel(activeItem?.label ?? null, true);
    };
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [activeItem?.label, moveIndicatorToLabel]);

  // Subtle scroll elevation transition
  useEffect(() => {
    const onScroll = () => {
      const scrolled = window.scrollY > 24;
      setIsScrolled((prev) => (prev === scrolled ? prev : scrolled));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  // Smooth GSAP pop animation for Parent Resources dropdown
  useEffect(() => {
    if (!desktopResourcesOpen || !dropdownPanelRef.current) {
      return;
    }
    ensureGsapRegistered();

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion) {
      return;
    }

    gsap.fromTo(
      dropdownPanelRef.current,
      { y: -8, scale: 0.97, autoAlpha: 0 },
      { y: 0, scale: 1, autoAlpha: 1, duration: 0.24, ease: BHC_EASE.smooth, overwrite: 'auto' }
    );
  }, [desktopResourcesOpen]);

  useEffect(() => {
    if (!desktopResourcesOpen) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (!resourcesMenuRef.current?.contains(event.target as Node)) {
        setDesktopResourcesOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setDesktopResourcesOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [desktopResourcesOpen]);

  return (
    <nav ref={navRef} className={`relative z-50 w-full ${className}`}>
      {/* Frosted Floating Header Shell */}
      <div
        className={`w-full rounded-full border font-nunito backdrop-blur-md transition-all duration-300 ${
          isScrolled
            ? 'border-[#DCEAE4]/90 bg-white/88 px-3 py-2 shadow-[0_12px_34px_rgba(23,74,77,0.1)] sm:px-5'
            : 'border-white/80 bg-[#FFFDF8]/68 px-3 py-2 shadow-[0_8px_28px_rgba(23,74,77,0.06)] sm:px-5'
        } ${mobileMenuOpen ? 'rounded-3xl' : ''}`}
      >
        <div className="flex w-full items-center justify-between gap-3">
          {/* Left Unified Logo */}
          <div className="flex shrink-0 items-center">
            <Logo
              width={44}
              height={44}
              showBackdrop={false}
              className="transition-transform duration-300 hover:scale-105"
            />
          </div>

          {/* Center Desktop Navigation Links with Sliding GSAP Pill */}
          <div
            ref={linksWrapRef}
            onMouseLeave={() => moveIndicatorToLabel(activeItem?.label ?? null)}
            className="relative hidden items-center gap-0.5 lg:flex xl:gap-1"
          >
            {/* Animated Sliding Pill Indicator */}
            <span
              ref={indicatorRef}
              aria-hidden="true"
              className="pointer-events-none invisible absolute bottom-0.5 top-0.5 left-0 rounded-full bg-[#E5F2F2]/85 opacity-0"
            />

            {navItems.map((item) => {
              const isActive = isNavItemActive(item.href, pathname, activeTab);
              const isParentResources = item.label === 'Parent Resources';

              if (isParentResources) {
                return (
                  <div
                    key={item.label}
                    ref={(el) => {
                      resourcesMenuRef.current = el;
                      itemRefs.current[item.label] = el;
                    }}
                    onMouseEnter={() => {
                      setDesktopResourcesOpen(true);
                      moveIndicatorToLabel(item.label);
                    }}
                    onMouseLeave={() => setDesktopResourcesOpen(false)}
                    className="relative z-10 flex items-center"
                  >
                    <button
                      type="button"
                      aria-expanded={desktopResourcesOpen}
                      aria-haspopup="menu"
                      onClick={() => setDesktopResourcesOpen((open) => !open)}
                      className={`inline-flex shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-full px-3.5 py-2 text-[14px] font-medium leading-5 tracking-[-0.01em] transition-colors xl:px-4 xl:text-[15px] ${
                        isActive || desktopResourcesOpen
                          ? 'text-[#174A4D] font-semibold'
                          : 'text-[#263238] hover:text-[#174A4D]'
                      }`}
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        aria-hidden="true"
                        className={`size-3.5 transition-transform duration-200 ${
                          desktopResourcesOpen ? 'rotate-180' : ''
                        }`}
                        strokeWidth={2}
                      />
                    </button>

                    {desktopResourcesOpen && (
                      <div
                        role="menu"
                        aria-label="Parent Resource Categories"
                        className="absolute left-0 top-full z-50 pt-2.5"
                      >
                        <div
                          ref={dropdownPanelRef}
                          className="w-76 rounded-2xl border border-[#DCEAE4] bg-white/95 p-2 shadow-[0_18px_44px_rgba(23,74,77,0.14)] backdrop-blur-md"
                        >
                          <Link
                            role="menuitem"
                            href="/parent-resources"
                            onClick={() => setDesktopResourcesOpen(false)}
                            className={`flex items-center justify-between rounded-xl px-3 py-2 font-nunito text-sm font-semibold transition-colors ${
                              pathname === '/parent-resources' && !activeCategory
                                ? 'bg-[#EDF6F2] text-[#2F7D7E]'
                                : 'text-[#263238] hover:bg-[#F4F8F6] hover:text-[#2F7D7E]'
                            }`}
                          >
                            <span>All Parent Resources</span>
                            <span className="rounded-full bg-[#FCE9E3] px-2 py-0.5 font-manrope text-[10px] font-semibold text-[#614840]">
                              Free &amp; Paid
                            </span>
                          </Link>

                          <div className="my-1.5 h-px bg-[#E8EBE8]" />

                          <div className="flex flex-col gap-0.5">
                            {PARENT_RESOURCE_CATEGORY_DETAILS.map((category) => {
                              const isCatActive =
                                pathname === '/parent-resources' &&
                                activeCategory.toLowerCase() === category.name.toLowerCase();

                              return (
                                <Link
                                  key={category.name}
                                  role="menuitem"
                                  href={getParentResourceCategoryHref(category.name)}
                                  onClick={() => setDesktopResourcesOpen(false)}
                                  className={`rounded-xl px-3 py-2 font-manrope text-[13px] font-medium leading-4.5 transition-colors ${
                                    isCatActive
                                      ? 'bg-[#EDF6F2] font-semibold text-[#2F7D7E]'
                                      : 'text-[#263238] hover:bg-[#F4F8F6] hover:text-[#2F7D7E]'
                                  }`}
                                >
                                  {category.name}
                                </Link>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <Link
                  key={item.label}
                  ref={(el) => {
                    itemRefs.current[item.label] = el;
                  }}
                  href={item.href}
                  onMouseEnter={() => moveIndicatorToLabel(item.label)}
                  className={`relative z-10 shrink-0 whitespace-nowrap rounded-full px-3.5 py-2 text-[14px] font-medium leading-5 tracking-[-0.01em] transition-colors xl:px-4 xl:text-[15px] ${
                    isActive
                      ? 'text-[#174A4D] font-semibold'
                      : 'text-[#263238] hover:text-[#174A4D]'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>

          {/* Right Utility Actions (Desktop) */}
          <div className="hidden shrink-0 items-center gap-1.5 lg:flex">
            <MagneticButton strength={5}>
              <Link
                href={accountHref}
                className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-2 text-[14px] font-medium leading-5 transition-colors ${
                  isAccountActive
                    ? 'bg-[#174A4D] text-white shadow-xs'
                    : 'text-[#263238] hover:bg-[#E5F2F2]/75 hover:text-[#174A4D]'
                }`}
              >
                <User aria-hidden="true" className="size-4 shrink-0" strokeWidth={1.8} />
                <span>Account</span>
              </Link>
            </MagneticButton>

            <MagneticButton strength={5}>
              <Link
                href="/cart"
                className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-2 text-[14px] font-medium leading-5 transition-colors ${
                  isCartActive
                    ? 'bg-[#174A4D] text-white shadow-xs'
                    : 'border border-[#DCEAE4] bg-white/80 text-[#263238] hover:border-[#2F7D7E]/40 hover:bg-[#EDF6F2] hover:text-[#174A4D]'
                }`}
              >
                <ShoppingCart aria-hidden="true" className="size-4 shrink-0" strokeWidth={1.8} />
                <span>Cart</span>
                {showCartBadge && (
                  <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-[#2F7D7E] px-1.5 py-0.5 font-nunito text-[11px] font-bold leading-none text-white">
                    {cartCount}
                  </span>
                )}
              </Link>
            </MagneticButton>
          </div>

          {/* Mobile Utility & Menu Controls */}
          <div className="flex items-center gap-1 lg:hidden">
            <Link
              href={accountHref}
              aria-label="Account"
              className={`rounded-full p-2 transition-colors ${
                isAccountActive
                  ? 'bg-[#E5F2F2] text-[#174A4D]'
                  : 'text-[#263238] hover:text-[#2F7D7E]'
              }`}
            >
              <User aria-hidden="true" className="size-5" strokeWidth={1.8} />
            </Link>
            <Link
              href="/cart"
              aria-label="Cart"
              className={`relative rounded-full p-2 transition-colors ${
                isCartActive ? 'bg-[#E5F2F2] text-[#174A4D]' : 'text-[#263238] hover:text-[#2F7D7E]'
              }`}
            >
              <ShoppingCart aria-hidden="true" className="size-5" strokeWidth={1.8} />
              {showCartBadge && (
                <span className="absolute -right-0.5 -top-0.5 inline-flex size-4 items-center justify-center rounded-full bg-[#2F7D7E] font-nunito text-[10px] font-bold text-white">
                  {cartCount}
                </span>
              )}
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="cursor-pointer rounded-full p-2 text-[#263238] transition-colors hover:bg-[#E5F2F2]/70 hover:text-[#174A4D] focus:outline-hidden"
              aria-label="Toggle menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="size-5.5" /> : <Menu className="size-5.5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Drawer */}
        {mobileMenuOpen && (
          <div className="mt-3 flex max-h-[calc(100dvh-100px)] flex-col space-y-1.5 overflow-y-auto border-t border-[#E8EBE8] pb-2 pt-3 lg:hidden">
            {navItems.map((item) => {
              const isActive = isNavItemActive(item.href, pathname, activeTab);
              if (item.label === 'Parent Resources') {
                return (
                  <div key={item.label} className="flex flex-col">
                    <button
                      type="button"
                      onClick={() => setMobileResourcesOpen((open) => !open)}
                      className={`flex items-center justify-between rounded-xl px-4 py-2 text-[15px] font-medium transition-colors ${
                        isActive
                          ? 'bg-[#E5F2F2] font-semibold text-[#174A4D]'
                          : 'text-[#263238] hover:bg-[#F4F8F6] hover:text-[#174A4D]'
                      }`}
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        aria-hidden="true"
                        className={`size-4 transition-transform duration-200 ${
                          mobileResourcesOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {mobileResourcesOpen && (
                      <div className="ml-4 mt-1 flex flex-col gap-1 border-l border-[#DCEAE4] pl-3">
                        <Link
                          href="/parent-resources"
                          onClick={() => setMobileMenuOpen(false)}
                          className="rounded-lg px-3 py-1.5 font-nunito text-sm font-semibold text-[#2F7D7E] hover:bg-[#F4F8F6]"
                        >
                          All Parent Resources
                        </Link>
                        {PARENT_RESOURCE_CATEGORY_DETAILS.map((category) => (
                          <Link
                            key={category.name}
                            href={getParentResourceCategoryHref(category.name)}
                            onClick={() => setMobileMenuOpen(false)}
                            className="rounded-lg px-3 py-1.5 font-manrope text-[13px] text-[#515B60] hover:bg-[#F4F8F6] hover:text-[#2F7D7E]"
                          >
                            {category.name}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`rounded-xl px-4 py-2 text-[15px] font-medium transition-colors ${
                    isActive
                      ? 'bg-[#E5F2F2] font-semibold text-[#174A4D]'
                      : 'text-[#263238] hover:bg-[#F4F8F6] hover:text-[#174A4D]'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}

            <div className="mt-2 flex items-center gap-2 border-t border-[#E8EBE8] pt-3">
              <Link
                href={accountHref}
                onClick={() => setMobileMenuOpen(false)}
                className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border px-4 py-2 text-[14px] font-medium transition-colors ${
                  isAccountActive
                    ? 'border-[#2F7D7E] bg-[#EDF6F2] text-[#174A4D]'
                    : 'border-[#DCEAE4] text-[#263238] hover:bg-[#F4F8F6]'
                }`}
              >
                <User aria-hidden="true" className="size-4" strokeWidth={1.8} />
                <span>Account</span>
              </Link>
              <Link
                href="/cart"
                onClick={() => setMobileMenuOpen(false)}
                className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border px-4 py-2 text-[14px] font-medium transition-colors ${
                  isCartActive
                    ? 'border-[#2F7D7E] bg-[#EDF6F2] text-[#174A4D]'
                    : 'border-[#DCEAE4] text-[#263238] hover:bg-[#F4F8F6]'
                }`}
              >
                <ShoppingCart aria-hidden="true" className="size-4" strokeWidth={1.8} />
                <span>Cart{showCartBadge ? ` (${cartCount})` : ''}</span>
              </Link>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}

export function Navbar(props: NavbarProps) {
  return (
    <Suspense fallback={null}>
      <NavbarContent {...props} />
    </Suspense>
  );
}

export default Navbar;
