'use client';

import { Logo } from '@/components/logo';
import { Menu, ShoppingCart, User, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { useSession } from '@/services/api/auth/auth.queries';

export interface NavItem {
  label: string;
  href: string;
  isExternal?: boolean;
}

const defaultNavItems: NavItem[] = [
  { label: 'Home', href: '/' },
  { label: 'Parent Resources', href: '/explore?tab=parent-resources' },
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
  if (href === '/explore?tab=parent-resources') {
    return (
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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { data: session } = useSession();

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
                className={`p-2 max-sm:p-1.5 rounded-lg transition-colors ${
                  isCartActive ? 'text-[#2F7D7E]' : 'text-[#263238] hover:text-[#2F7D7E]'
                }`}
              >
                <ShoppingCart aria-hidden="true" className="size-5" strokeWidth={1.8} />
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
          <div className="lg:hidden pt-4 mt-3 max-sm:pt-3 max-sm:mt-2 max-sm:space-y-1 border-t border-[#e8ebe8] flex flex-col space-y-2 animate-in fade-in slide-in-from-top-2 duration-200">
            {navItems.map((item) => {
              const isActive = isNavItemActive(item.href, pathname, activeTab);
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
                <span>Cart</span>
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
