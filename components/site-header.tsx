import { Navbar } from '@/components/navbar';

export function SiteHeader({
  aboutLayout = false,
  membershipLayout = false,
}: {
  aboutLayout?: boolean;
  membershipLayout?: boolean;
}) {
  void aboutLayout;
  void membershipLayout;

  return (
    <header className="pointer-events-none fixed inset-x-0 top-3 z-50 px-3 sm:top-4 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl justify-center">
        <Navbar className="pointer-events-auto w-full" />
      </div>
    </header>
  );
}

export default SiteHeader;
