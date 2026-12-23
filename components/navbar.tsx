'use client';

import { Logo } from '@/components/logo';
import {
  PARENT_RESOURCE_CATEGORY_DETAILS,
  getParentResourceCategoryHref,
} from '@/features/parent-resources';
import { ChevronDown, Menu, ShoppingCart, User, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useRef, useState } from 'react';
import { useCartStore, useHasMounted } from '@/features/cart/store/use-cart-store';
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
  const resourcesMenuRef = useRef<HTMLDivElement>(null);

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
    <nav className={`relative z-50 inline-flex w-fit items-center max-lg:w-full ${className}`}>
      {/* Outer Floating Pill Card */}
      <div className="w-fit rounded-[20px] border border-[#E8EBE8] bg-white px-4 py-3 xl:p-4 max-lg:w-full max-sm:px-3 max-sm:py-2.5 font-nunito shadow-[0px_7px_8px_rgba(174,171,163,0.10),0px_30px_15px_rgba(174,171,163,0.09),0px_67px_20px_rgba(174,171,163,0.05),0px_119px_24px_rgba(174,171,163,0.01),0px_186px_26px_rgba(174,171,163,0)]">
        <div className="flex items-center gap-1">
          {/* Desktop Nav Items */}
          <div className="hidden lg:flex w-fit items-center gap-1 xl:gap-2">
            <div className="flex items-center gap-0.5 xl:gap-1">
              {navItems.map((item) => {
                const isActive = isNavItemActive(item.href, pathname, activeTab);
                const isParentResources = item.label === 'Parent Resources';

                if (isParentResources) {
                  return (
                    <div
                      key={item.label}
                      ref={resourcesMenuRef}
                      onMouseEnter={() => setDesktopResourcesOpen(true)}
                      onMouseLeave={() => setDesktopResourcesOpen(false)}
                      className="relative flex items-center"
                    >
                      <button
                        type="button"
                        aria-expanded={desktopResourcesOpen}
                        aria-haspopup="menu"
                        onClick={() => setDesktopResourcesOpen((open) => !open)}
                        className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap px-2 xl:px-3 py-1.5 text-[14px] xl:text-[16px] font-medium leading-6 tracking-[-0.176px] transition-colors ${
                          isActive || desktopResourcesOpen
                            ? 'text-[#2F7D7E]'
                            : 'text-[#263238] hover:text-[#2F7D7E]'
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
                          className="absolute left-0 top-full z-50 pt-2"
                        >
                          <div className="w-76 rounded-2xl border border-[#E8EBE8] bg-white p-2 shadow-[0_12px_28px_rgba(38,50,56,0.12)]">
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
                    href={item.href}
                    className={`shrink-0 whitespace-nowrap px-2 xl:px-3 py-1.5 text-[14px] xl:text-[16px] font-medium leading-6 tracking-[-0.176px] transition-colors ${
                      isActive ? 'text-[#2F7D7E]' : 'text-[#263238] hover:text-[#2F7D7E]'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>

            <span aria-hidden="true" className="mx-1.5 xl:mx-2 h-5 w-px bg-[#E8EBE8]" />

            {/* Right Utility Actions: Account & Cart */}
            <div className="flex items-center gap-1 xl:gap-1.5">
              <Link
                href={accountHref}
                className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 xl:px-3 py-1.5 text-[14px] xl:text-[15px] font-medium leading-6 tracking-[-0.176px] transition-colors ${
                  isAccountActive
                    ? 'bg-[#EDF6F2] text-[#2F7D7E]'
                    : 'text-[#263238] hover:bg-[#F4F8F6] hover:text-[#2F7D7E]'
                }`}
              >
                <User aria-hidden="true" className="size-4 shrink-0" strokeWidth={1.8} />
                <span>Account</span>
              </Link>

              <Link
                href="/cart"
                className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 xl:px-3 py-1.5 text-[14px] xl:text-[15px] font-medium leading-6 tracking-[-0.176px] transition-colors ${
                  isCartActive
                    ? 'bg-[#EDF6F2] text-[#2F7D7E]'
                    : 'text-[#263238] hover:bg-[#F4F8F6] hover:text-[#2F7D7E]'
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
            </div>
          </div>

          {/* Mobile Header View */}
          <div className="flex lg:hidden items-center justify-between w-full pl-1">
            <Logo width={36} height={36} showBackdrop={false} />
            <div className="flex items-center gap-1">
              <Link
                href={accountHref}
                aria-label="Account"
                className={`p-2 max-sm:p-1.5 rounded-lg transition-colors ${
                  isAccountActive ? 'text-[#2F7D7E]' : 'text-[#263238] hover:text-[#2F7D7E]'
                }`}
              >
                <User aria-hidden="true" className="size-5" strokeWidth={1.8} />
              </Link>
              <Link
                href="/cart"
                aria-label="Cart"
                className={`relative p-2 max-sm:p-1.5 rounded-lg transition-colors ${
                  isCartActive ? 'text-[#2F7D7E]' : 'text-[#263238] hover:text-[#2F7D7E]'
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
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 max-sm:p-1.5 text-[#263238] hover:text-[#2F7D7E] rounded-lg transition-colors focus:outline-hidden"
                aria-label="Toggle menu"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Dropdown Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden pt-4 mt-3 max-sm:pt-3 max-sm:mt-2 max-sm:space-y-1 max-h-[calc(100dvh-88px)] overflow-y-auto border-t border-[#e8ebe8] flex flex-col space-y-2 animate-in fade-in slide-in-from-top-2 duration-200">
            {navItems.map((item) => {
              const isActive = isNavItemActive(item.href, pathname, activeTab);
              if (item.label === 'Parent Resources') {
                return (
                  <div key={item.label} className="flex flex-col">
                    <button
                      type="button"
                      onClick={() => setMobileResourcesOpen((open) => !open)}
                      className={`flex items-center justify-between px-4 py-2 text-[16px] font-medium rounded-md transition-colors ${
                        isActive
                          ? 'text-[#2F7D7E] bg-[#2F7D7E]/10 font-semibold'
                          : 'text-[#263238] hover:bg-neutral-100 hover:text-[#2F7D7E]'
                      }`}
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        aria-hidden="true"
                        className={`size-4 transition-transform ${
                          mobileResourcesOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {mobileResourcesOpen && (
                      <div className="ml-4 mt-1 flex flex-col gap-1 border-l border-[#E8EBE8] pl-3">
                        <Link
                          href="/parent-resources"
                          onClick={() => setMobileMenuOpen(false)}
                          className="rounded-md px-3 py-1.5 font-nunito text-sm font-semibold text-[#2F7D7E] hover:bg-[#F4F8F6]"
                        >
                          All Parent Resources
                        </Link>
                        {PARENT_RESOURCE_CATEGORY_DETAILS.map((category) => (
                          <Link
                            key={category.name}
                            href={getParentResourceCategoryHref(category.name)}
                            onClick={() => setMobileMenuOpen(false)}
                            className="rounded-md px-3 py-1.5 font-manrope text-[13px] text-[#515B60] hover:bg-[#F4F8F6] hover:text-[#2F7D7E]"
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
                  className={`px-4 py-2 text-[16px] font-medium rounded-md transition-colors ${
                    isActive
                      ? 'text-[#2F7D7E] bg-[#2F7D7E]/10 font-semibold'
                      : 'text-[#263238] hover:bg-neutral-100 hover:text-[#2F7D7E]'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}

            <div className="mt-2 pt-2 border-t border-[#e8ebe8] flex items-center gap-2">
              <Link
                href={accountHref}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2 text-[15px] font-medium rounded-full border transition-colors ${
                  isAccountActive
                    ? 'border-[#2F7D7E] bg-[#EDF6F2] text-[#2F7D7E]'
                    : 'border-[#E8EBE8] text-[#263238] hover:bg-[#F4F8F6]'
                }`}
              >
                <User aria-hidden="true" className="size-4" strokeWidth={1.8} />
                <span>Account</span>
              </Link>
              <Link
                href="/cart"
                onClick={() => setMobileMenuOpen(false)}
                className={`flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2 text-[15px] font-medium rounded-full border transition-colors ${
                  isCartActive
                    ? 'border-[#2F7D7E] bg-[#EDF6F2] text-[#2F7D7E]'
                    : 'border-[#E8EBE8] text-[#263238] hover:bg-[#F4F8F6]'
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
