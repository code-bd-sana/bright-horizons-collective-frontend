'use client';

import { ArrowRight, Loader2, ShoppingCart, Trash2 } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';

import { useCartStore, useHasMounted } from '@/features/cart/store/use-cart-store';
import { createResourceCheckoutSession } from '@/features/parent-resources';
import { useSession } from '@/services/api/auth/auth.queries';

export default function CartPage() {
  const router = useRouter();
  const mounted = useHasMounted();
  const { items, removeItem, clearCart } = useCartStore();
  const { data: session } = useSession();
  const isAuthenticated = Boolean(session?.user);
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  const visibleItems = mounted ? items : [];
  const subtotal = visibleItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleCheckout = async () => {
    if (!isAuthenticated) {
      toast.info('Please log in first to complete your purchase.');
      router.push('/login?redirect=/cart');
      return;
    }
    setIsCheckingOut(true);
    try {
      const { url } = await createResourceCheckoutSession(visibleItems.map((i) => i.id));
      if (url) {
        window.location.href = url;
        return;
      }
      toast.error('Unable to start Stripe checkout.');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Checkout failed. Please try again.';
      toast.error(message);
    } finally {
      setIsCheckingOut(false);
    }
  };

  if (visibleItems.length === 0) {
    return (
      <main className="min-h-[70vh] bg-[#FDFDFC] px-4 pt-36 pb-20 text-[#263238] sm:px-6 lg:pt-44">
        <section className="mx-auto flex max-w-2xl flex-col items-center rounded-3xl border border-[#E8EBE8] bg-white px-6 py-14 text-center shadow-[0_4px_16px_rgba(0,0,0,0.04)] sm:px-10">
          <span className="flex size-16 items-center justify-center rounded-2xl bg-[#EDF6F2] text-[#2F7D7E]">
            <ShoppingCart aria-hidden="true" className="size-7" strokeWidth={1.8} />
          </span>

          <h1 className="mt-6 font-nunito text-2xl font-bold text-[#263238] sm:text-3xl">
            Your Cart is Empty
          </h1>
          <p className="mt-3 max-w-md font-manrope text-sm leading-6 text-[#607077] sm:text-base">
            Looks like you haven&apos;t added anything to your cart yet. Browse our
            therapist-curated parent resources, activities, and therapy toys to get started.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/parent-resources"
              className="inline-flex items-center gap-2 rounded-full border border-[#ACCBCB] bg-linear-to-b from-[#2F7D7E]/85 to-[#2F7D7E] px-6 py-2.5 font-nunito text-sm font-medium text-[#FFFDF8] shadow-xs transition-opacity hover:opacity-95"
            >
              <span>Browse Parent Resources</span>
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
            <Link
              href="/explore"
              className="inline-flex items-center rounded-full border border-[#E8EBE8] bg-white px-6 py-2.5 font-nunito text-sm font-medium text-[#263238] transition-colors hover:bg-[#F4F8F6]"
            >
              Explore Activities
            </Link>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-[70vh] bg-[#FDFDFC] px-4 pt-32 pb-20 text-[#263238] sm:px-8 lg:pt-40">
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-nunito text-2xl font-bold text-[#263238] sm:text-3xl">
              Your Cart ({visibleItems.length})
            </h1>
            <p className="mt-1 font-manrope text-sm text-[#607077]">
              Review your selected parent resources before checkout.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              clearCart();
              toast.info('Cart cleared.');
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E8EBE8] bg-white px-4 py-2 font-nunito text-xs font-semibold text-[#607077] transition-colors hover:border-[#F2B59F] hover:text-[#B24B4B]"
          >
            <Trash2 aria-hidden="true" className="size-3.5" />
            <span>Clear Cart</span>
          </button>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1.6fr_1fr] lg:items-start">
          {/* Items List */}
          <div className="flex flex-col gap-4">
            {visibleItems.map((item) => {
              const imageSrc = item.imageUrl || '/Home/figma-home-1183-11479-img-image124.png';
              return (
                <article
                  key={item.id}
                  className="flex flex-col gap-4 rounded-3xl border border-[#E8EBE8] bg-white p-4 shadow-[0_2px_12px_rgba(23,74,77,0.04)] sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="relative size-20 shrink-0 overflow-hidden rounded-2xl bg-[#EDF6F2] sm:size-24">
                      <Image
                        src={imageSrc}
                        alt={item.title}
                        fill
                        sizes="96px"
                        className="object-cover"
                        unoptimized={Boolean(
                          imageSrc.startsWith('http') || imageSrc.startsWith('/uploads')
                        )}
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {item.resourceType && (
                          <span className="rounded-full bg-[#DCEEEE] px-2.5 py-0.5 font-nunito text-[11px] font-semibold text-[#174A4D]">
                            {item.resourceType}
                          </span>
                        )}
                        {item.category && (
                          <span className="rounded-full bg-[#F4F8F6] px-2.5 py-0.5 font-manrope text-[11px] text-[#515B60]">
                            {item.category}
                          </span>
                        )}
                      </div>

                      <h2 className="mt-1.5 font-nunito text-base font-semibold text-[#263238] sm:text-lg line-clamp-2">
                        {item.title}
                      </h2>

                      <p className="mt-1 font-nunito text-sm font-bold text-[#2F7D7E]">
                        {item.price > 0 ? `$${item.price.toFixed(2)}` : 'Paid'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-3 border-t border-[#F0F4F2] pt-3 sm:border-t-0 sm:pt-0">
                    <button
                      type="button"
                      onClick={() => {
                        removeItem(item.id);
                        toast.info(`Removed “${item.title}” from cart.`);
                      }}
                      aria-label={`Remove ${item.title} from cart`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#FCE9E3] bg-[#FFF8F6] px-3.5 py-1.5 font-nunito text-xs font-semibold text-[#B24B4B] transition-colors hover:bg-[#FCE9E3]"
                    >
                      <Trash2 aria-hidden="true" className="size-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Summary Card */}
          <aside className="rounded-3xl border border-[#E8EBE8] bg-white p-6 shadow-[0_4px_16px_rgba(23,74,77,0.06)]">
            <h2 className="font-nunito text-lg font-bold text-[#263238]">Order Summary</h2>

            <div className="mt-5 space-y-3 border-b border-[#EEF2EF] pb-4 font-manrope text-sm text-[#515B60]">
              <div className="flex items-center justify-between">
                <span>Items ({visibleItems.length})</span>
                <span className="font-semibold text-[#263238]">${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Delivery</span>
                <span className="font-medium text-[#2F7D7E]">Instant Digital Access</span>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between">
              <span className="font-nunito text-base font-bold text-[#263238]">Total</span>
              <span className="font-nunito text-xl font-extrabold text-[#174A4D]">
                ${subtotal.toFixed(2)}
              </span>
            </div>

            <button
              type="button"
              disabled={isCheckingOut}
              onClick={() => void handleCheckout()}
              className="mt-6 flex h-11 w-full items-center justify-center gap-2 rounded-full border border-[#ACCBCB] bg-linear-to-b from-[#2F7D7E]/85 to-[#2F7D7E] px-6 font-nunito text-sm font-semibold text-white shadow-xs transition-opacity hover:opacity-95 disabled:opacity-60"
            >
              {isCheckingOut ? (
                <>
                  <Loader2 aria-hidden="true" className="size-4 animate-spin" />
                  <span>Redirecting to Stripe...</span>
                </>
              ) : (
                <>
                  <span>Proceed to Checkout</span>
                  <ArrowRight aria-hidden="true" className="size-4" />
                </>
              )}
            </button>

            <Link
              href="/parent-resources"
              className="mt-3 flex h-10 w-full items-center justify-center rounded-full border border-[#E8EBE8] bg-white font-nunito text-sm font-medium text-[#263238] transition-colors hover:bg-[#F4F8F6]"
            >
              Continue Browsing
            </Link>
          </aside>
        </div>
      </div>
    </main>
  );
}
