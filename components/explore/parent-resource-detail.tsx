'use client';

import {
  ArrowLeft,
  Bookmark,
  Check,
  CheckCircle2,
  Clock3,
  Download,
  Eye,
  FileDown,
  Gift,
  Loader2,
  Lock,
  Share2,
  ShoppingCart,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { useCartStore, useHasMounted } from '@/features/cart/store/use-cart-store';
import {
  BACKEND_TO_UI_RESOURCE_TYPE,
  createResourceCheckoutSession,
  parentResourceKeys,
  toggleParentResourceFavorite,
  useClaimParentResource,
  useParentResource,
  useParentResourceFavorites,
  useParentResources,
  type ParentResource,
  type ResourceAttachment,
} from '@/features/parent-resources';
import { cn } from '@/lib/utils';
import { useSession } from '@/services/api/auth/auth.queries';

const staticMilestones = [
  [
    '0–12 months: The sensory and motor foundation',
    'The first year is dominated by sensorimotor development — learning to use the body and interpret the world through sensory experience. Key milestones include head control (by 4 months), reaching and grasping (4–6 months), sitting without support (6–8 months), and pulling to stand (9–12 months).',
  ],
  [
    '12–24 months: Toddler motor and language explosion',
    'Walking typically emerges between 9 and 15 months, with running and stair-climbing following close behind. Fine motor skills advance from whole-hand grasping to a more refined pincer grasp. Language and social milestones accelerate: first words, pointing to share interest, simple back-and-forth communication.',
  ],
  [
    '2–3 years: Skill building and independence',
    'This is the age of rapidly expanding independence. Children typically develop the ability to use utensils, undress themselves, kick and throw a ball with some direction, and engage in simple pretend play. Fine motor skills advance toward early scribbling and mark-making.',
  ],
  [
    '4–6 years: School readiness and refinement',
    'Fine motor precision accelerates dramatically in this window — cutting with scissors, drawing recognizable shapes, dressing and undressing independently, and beginning to write letters. Gross motor skills include skipping, pumping a swing, and navigating playground equipment with increasing confidence.',
  ],
] as const;

function formatFileSize(bytes?: number) {
  if (!bytes) return '0 KB';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function FormattedContent({ content }: { content: string }) {
  const blocks = useMemo(() => {
    return content
      .split(/\n\s*\n/)
      .map((b) => b.trim())
      .filter(Boolean);
  }, [content]);

  return (
    <div className="flex min-w-0 max-w-full flex-col gap-6 text-[#263238] wrap-anywhere">
      {blocks.map((block, index) => {
        if (block.startsWith('### ')) {
          return (
            <h3
              key={index}
              className="pt-2 font-nunito text-xl font-bold leading-7 text-[#174A4D] wrap-break-word"
            >
              {block.replace(/^###\s+/, '')}
            </h3>
          );
        }
        if (block.startsWith('## ')) {
          return (
            <h2
              key={index}
              className="pt-4 font-nunito text-2xl font-bold leading-8 text-[#174A4D] wrap-break-word"
            >
              {block.replace(/^##\s+/, '')}
            </h2>
          );
        }
        if (block.startsWith('# ')) {
          return (
            <h2
              key={index}
              className="pt-6 font-nunito text-3xl font-bold leading-9 text-[#174A4D] wrap-break-word"
            >
              {block.replace(/^#\s+/, '')}
            </h2>
          );
        }
        if (block.startsWith('> ')) {
          return (
            <blockquote
              key={index}
              className="my-2 min-w-0 rounded-r-2xl border-l-4 border-[#2F7D7E] bg-[#F4F9F8] p-4 pl-6"
            >
              <p className="font-lora text-lg italic leading-relaxed text-[#174A4D] wrap-break-word">
                {block.replace(/^>\s+/, '')}
              </p>
            </blockquote>
          );
        }
        if (block.startsWith('- ') || block.startsWith('* ')) {
          const items = block
            .split('\n')
            .map((item) => item.replace(/^[-*]\s+/, '').trim())
            .filter(Boolean);

          return (
            <ul key={index} className="flex min-w-0 flex-col gap-2 pl-4">
              {items.map((item, idx) => (
                <li
                  key={idx}
                  className="flex min-w-0 items-start gap-2.5 font-manrope text-base leading-7 text-[#263238]"
                >
                  <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-[#2F7D7E]" />
                  <span className="min-w-0 flex-1 wrap-break-word">{item}</span>
                </li>
              ))}
            </ul>
          );
        }

        return (
          <p
            key={index}
            className="font-manrope text-base leading-7 text-[#263238] whitespace-pre-line wrap-break-word"
          >
            {block}
          </p>
        );
      })}
    </div>
  );
}

type ParentResourceDetailProps = {
  resourceId?: string;
  dashboard?: boolean;
};

export function ParentResourceDetail({ resourceId, dashboard = false }: ParentResourceDetailProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: session, isLoading: sessionLoading } = useSession();
  const isAuthenticated = Boolean(session?.user);

  const mounted = useHasMounted();
  const addItem = useCartStore((state) => state.addItem);
  const removeItem = useCartStore((state) => state.removeItem);
  const cartItems = useCartStore((state) => state.items);

  const [isBuying, setIsBuying] = useState(false);
  const claimMutation = useClaimParentResource();

  const Root = dashboard ? 'div' : 'main';
  const exploreHref = dashboard ? '/dashboard/parent-resources' : '/parent-resources';

  const isDynamic = Boolean(resourceId && resourceId !== 'developmental-milestones');

  useEffect(() => {
    if (!dashboard && !sessionLoading && !isAuthenticated && isDynamic && resourceId) {
      router.replace(`/login?redirect=${encodeURIComponent(`/parent-resources/${resourceId}`)}`);
    }
  }, [dashboard, isAuthenticated, isDynamic, resourceId, router, sessionLoading]);

  const {
    data: resource,
    isLoading,
    isError,
  } = useParentResource(isDynamic ? resourceId : undefined);

  // Favorites logic
  const favoritesQuery = useParentResourceFavorites({
    enabled: isAuthenticated && isDynamic,
  });
  const isFavoritedFromQuery = favoritesQuery.data?.resourceIds?.includes(resource?.id ?? '');
  const [isSavedOverride, setIsSavedOverride] = useState<boolean | null>(null);
  const isSaved =
    isSavedOverride !== null
      ? isSavedOverride
      : Boolean(isFavoritedFromQuery || resource?.isFavorited);

  const toggleFavoriteMutation = useMutation({
    mutationFn: toggleParentResourceFavorite,
    onMutate: async () => {
      const nextSaved = !isSaved;
      setIsSavedOverride(nextSaved);
      return { previousSaved: isSaved };
    },
    onSuccess: (result) => {
      if (result.status === 'favorited') {
        toast.success('Saved to your favorites.');
      } else {
        toast.success('Removed from favorites.');
      }
    },
    onError: (_err, _id, context) => {
      if (context) setIsSavedOverride(context.previousSaved);
      toast.error('Failed to update favorite.');
    },
    onSettled: () => {
      void queryClient.invalidateQueries({
        queryKey: [...parentResourceKeys.all, 'favorites'],
      });
    },
  });

  const handleToggleFavorite = () => {
    if (!isAuthenticated) {
      toast.info('Please log in to save favorites.');
      router.push('/login');
      return;
    }
    if (!resource?.id) return;
    toggleFavoriteMutation.mutate(resource.id);
  };

  const [hasCopied, setHasCopied] = useState(false);
  const handleShare = async () => {
    try {
      if (typeof window !== 'undefined') {
        await navigator.clipboard.writeText(window.location.href);
        setHasCopied(true);
        toast.success('Link copied to clipboard!');
        setTimeout(() => setHasCopied(false), 2000);
      }
    } catch {
      toast.error('Could not copy link.');
    }
  };

  // Other related parent resources
  const otherResourcesQuery = useParentResources(
    { status: 'PUBLISHED', limit: 6 },
    { enabled: isDynamic }
  );
  const relatedParentResources = useMemo(() => {
    if (!resource) return [];
    const all = (otherResourcesQuery.data?.data ?? []) as ParentResource[];
    return all.filter((r) => r.id !== resource.id && r.status === 'PUBLISHED').slice(0, 2);
  }, [otherResourcesQuery.data?.data, resource]);

  if (isDynamic) {
    if (isLoading) {
      return (
        <Root
          className={cn('text-[#263238]', !dashboard && 'bg-[#FDFDFC] pt-32 pb-20 px-4 sm:px-8')}
        >
          <div className="mx-auto flex w-full max-w-311 min-w-0 flex-col gap-10 pb-12">
            <div className="flex items-center gap-2 font-manrope text-sm text-[#7d8488]">
              <Link
                href={exploreHref}
                className="inline-flex items-center gap-1 text-[#2f7d7e] hover:underline"
              >
                <ArrowLeft aria-hidden="true" size={15} strokeWidth={1.5} />
                Parent Resources
              </Link>
              <span className="text-[#d8ddd9]">/</span>
              <span>Loading resource...</span>
            </div>
            <div className="flex flex-col items-center justify-center gap-3 py-24 text-[#515b60]">
              <Loader2 className="size-8 animate-spin text-[#2f7d7e]" />
              <p className="font-manrope text-sm">Loading parent resource details...</p>
            </div>
          </div>
        </Root>
      );
    }

    if (isError || !resource || resource.status !== 'PUBLISHED') {
      return (
        <Root
          className={cn('text-[#263238]', !dashboard && 'bg-[#FDFDFC] pt-32 pb-20 px-4 sm:px-8')}
        >
          <div className="mx-auto flex w-full max-w-311 min-w-0 flex-col gap-10 pb-12">
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-2 font-manrope text-sm leading-5.5 tracking-[-0.084px]"
            >
              <Link
                href={exploreHref}
                className="inline-flex items-center gap-1 text-[#2f7d7e] hover:underline"
              >
                <ArrowLeft aria-hidden="true" size={15} strokeWidth={1.5} />
                Parent Resources
              </Link>
              <span className="text-lg leading-5 text-[#d8ddd9]">/</span>
              <span className="text-[#263238]">Not Found</span>
            </nav>
            <div className="rounded-2xl border border-[#e8ebe8] bg-white p-12 text-center shadow-xs">
              <h2 className="font-nunito text-xl font-semibold text-[#263238]">
                Parent Resource Not Found
              </h2>
              <p className="mt-2 font-manrope text-sm text-[#7d8488]">
                The parent resource you are looking for is not published or does not exist.
              </p>
              <Link
                href={exploreHref}
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#2f7d7e] px-5 py-2.5 font-manrope text-sm font-medium text-white transition-colors hover:bg-[#276a6b]"
              >
                <ArrowLeft aria-hidden="true" size={16} />
                Back to Parent Resources
              </Link>
            </div>
          </div>
        </Root>
      );
    }

    const coverSrc = resource.coverImageUrl || '/figma/explore/resource-parent.png';
    const isUnoptimized = Boolean(coverSrc.startsWith('http') || coverSrc.startsWith('/uploads'));
    const attachments = (resource.attachments as ResourceAttachment[] | null) ?? [];
    const previews = (resource.previews as ResourceAttachment[] | null) ?? [];
    const resourceCategories = resource.categories?.length
      ? resource.categories
      : resource.category
        ? [resource.category]
        : [];
    const typeLabel = BACKEND_TO_UI_RESOURCE_TYPE[resource.resourceType] || resource.resourceType;

    const isFreeResource = resource.isFree || resource.price === 0;
    const numericPrice = typeof resource.price === 'number' ? resource.price : 0;
    const priceLabel = isFreeResource
      ? 'Free'
      : numericPrice > 0
        ? `$${numericPrice.toFixed(2)}`
        : 'Paid';
    const isOwned = Boolean(dashboard || resource.isOwned || session?.role === 'admin');
    const isInCart = mounted && cartItems.some((item) => item.id === resource.id);

    const handleClaimFree = async () => {
      if (!isAuthenticated) {
        toast.info('Please log in first to claim this free resource.');
        router.push(`/login?redirect=${encodeURIComponent(`/parent-resources/${resource.id}`)}`);
        return;
      }
      try {
        await claimMutation.mutateAsync(resource.id);
        toast.success(`Claimed! Added to ${session?.user?.email || 'your account'}.`);
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Unable to claim resource.';
        toast.error(message);
      }
    };

    const handleBuyNow = async () => {
      if (!isAuthenticated) {
        toast.info('Please log in first to purchase this resource.');
        router.push(`/login?redirect=${encodeURIComponent(`/parent-resources/${resource.id}`)}`);
        return;
      }
      setIsBuying(true);
      try {
        const { url } = await createResourceCheckoutSession([resource.id]);
        if (url) {
          window.location.href = url;
          return;
        }
        toast.error('Unable to start Stripe checkout.');
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Checkout failed. Please try again.';
        toast.error(message);
      } finally {
        setIsBuying(false);
      }
    };

    const handleAddToCart = () => {
      if (isInCart) {
        removeItem(resource.id);
        toast.info(`Removed “${resource.title}” from cart.`);
        return;
      }
      addItem({
        id: resource.id,
        title: resource.title,
        price: numericPrice,
        category: resource.category,
        resourceType: typeLabel,
        imageUrl: coverSrc,
        href: `/parent-resources/${resource.id}`,
      });
      toast.success(`Added “${resource.title}” to cart.`, {
        action: {
          label: 'View Cart',
          onClick: () => router.push('/cart'),
        },
      });
    };

    return (
      <Root
        className={cn(
          'min-w-0 max-w-full overflow-x-hidden text-[#263238]',
          !dashboard && 'bg-[#FDFDFC]'
        )}
      >
        <div
          className={cn(
            'mx-auto flex w-full max-w-311 min-w-0 flex-col',
            dashboard
              ? 'gap-10 pb-12 sm:gap-12 2xl:gap-15'
              : 'gap-10 px-4 pt-32 pb-20 sm:px-8 lg:px-16 lg:pt-36 xl:px-20'
          )}
        >
          {/* Breadcrumbs & Navigation */}
          <section className="flex min-w-0 flex-col gap-6">
            <div className="flex min-w-0 flex-wrap items-center justify-between gap-4">
              <nav
                aria-label="Breadcrumb"
                className="flex min-w-0 max-w-full flex-wrap items-center gap-2 font-nunito text-sm font-medium text-[#7d8488] sm:text-base"
              >
                <Link href={exploreHref} className="shrink-0 text-[#2F7D7E] hover:underline">
                  Parent Resources
                </Link>
                <span className="font-manrope text-sm text-[#D8DDD9]">/</span>
                <span className="min-w-0 max-w-full truncate font-semibold text-[#263238] sm:max-w-md">
                  {resource.title}
                </span>
              </nav>

              {/* Action buttons (Bookmark & Share) */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#D8DDD9] bg-white px-3.5 py-1.5 font-manrope text-xs font-semibold text-[#607077] shadow-xs transition-colors hover:bg-[#F7FAFA]"
                  title="Share resource"
                >
                  {hasCopied ? (
                    <Check aria-hidden="true" size={14} className="text-[#2F7D7E]" />
                  ) : (
                    <Share2 aria-hidden="true" size={14} />
                  )}
                  <span>{hasCopied ? 'Copied' : 'Share'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleToggleFavorite}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-manrope text-xs font-semibold shadow-xs transition-colors',
                    isSaved
                      ? 'border-[#2F7D7E] bg-[#DCEEEE] text-[#174A4D]'
                      : 'border-[#D8DDD9] bg-white text-[#607077] hover:bg-[#F7FAFA]'
                  )}
                  title={isSaved ? 'Remove from saved' : 'Save resource'}
                >
                  <Bookmark
                    aria-hidden="true"
                    size={14}
                    className={isSaved ? 'fill-[#2F7D7E] text-[#2F7D7E]' : ''}
                  />
                  <span>{isSaved ? 'Saved' : 'Save'}</span>
                </button>
              </div>
            </div>

            {/* Cover Image */}
            <div className="relative h-64 overflow-hidden rounded-2xl bg-[#DCEEEE] shadow-xs sm:h-80 md:h-105">
              <Image
                src={coverSrc}
                alt={resource.title}
                fill
                priority
                unoptimized={isUnoptimized}
                className="object-cover"
                sizes="(min-width: 1280px) 1244px, 100vw"
              />
            </div>
          </section>

          {/* Title, Metadata, and Author */}
          <section className="flex min-w-0 flex-col gap-6">
            <div className="min-w-0 border-b border-[#E0E7E6] pb-8">
              <h1 className="font-nunito text-[28px] font-bold leading-tight tracking-[-0.4px] text-[#174A4D] wrap-break-word sm:text-4xl md:text-[42px] md:leading-12.5">
                {resource.title}
              </h1>

              <div className="mt-5 flex flex-wrap items-center gap-2">
                <span
                  className={cn(
                    'rounded-full px-3.5 py-1 font-nunito text-sm font-extrabold',
                    isFreeResource ? 'bg-[#E3F7EC] text-[#16643B]' : 'bg-[#FCE9E3] text-[#614840]'
                  )}
                >
                  {priceLabel}
                </span>
                {resourceCategories.map((cat) => (
                  <span
                    key={cat}
                    className="rounded-full bg-[#E0F0E9] px-3 py-1 font-nunito text-xs font-semibold text-[#16643B]"
                  >
                    {cat}
                  </span>
                ))}
                <span className="rounded-full bg-[#DCEEEE] px-3 py-1 font-nunito text-xs font-semibold text-[#174A4D]">
                  {typeLabel}
                </span>
                {resource.estimatedReadTime && (
                  <span className="flex items-center gap-1.5 rounded-full border border-[#D8DDD9] bg-white px-3 py-1 font-manrope text-xs font-medium text-[#607077]">
                    <Clock3 className="size-3 text-[#2F7D7E]" />
                    {resource.estimatedReadTime}
                  </span>
                )}
              </div>

              <div className="mt-6 flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-full bg-[#2F7D7E] font-nunito text-sm font-bold text-white shadow-xs">
                  {(resource.author || 'J')[0]?.toUpperCase()}
                </span>
                <div>
                  <p className="font-manrope text-sm font-bold text-[#263238]">
                    {resource.author || 'Jaicy, Licensed Pediatric Occupational Therapist'}
                  </p>
                  <p className="font-manrope text-xs text-[#7D8488]">
                    Occupational Therapy & Child Development Specialist
                  </p>
                </div>
              </div>
            </div>

            {/* Lead Summary */}
            {resource.summary && (
              <div className="min-w-0 rounded-2xl border border-[#E0EBE6] bg-[#F6FAF8] p-5 sm:p-7">
                <p className="font-nunito text-base font-medium leading-7 text-[#174A4D] wrap-break-word sm:text-xl sm:leading-8">
                  {resource.summary}
                </p>
              </div>
            )}

            {/* Resource Access & Purchase / Claim Card */}
            {!dashboard && (
              <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#DCE8E4] bg-white p-5 shadow-[0_4px_16px_rgba(23,74,77,0.05)] sm:flex-row sm:items-center sm:p-6">
                {isOwned ? (
                  <div className="flex items-start gap-3 sm:items-center">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#E3F7EC] text-[#16643B]">
                      <CheckCircle2 className="size-5" strokeWidth={2.2} />
                    </span>
                    <div className="min-w-0">
                      <p className="font-nunito text-base font-bold text-[#16643B] sm:text-lg">
                        {resource.purchase?.claimType === 'FREE_CLAIM' || isFreeResource
                          ? `Claimed under ${session?.user?.email || 'your account'}`
                          : `Purchased & unlocked under ${session?.user?.email || 'your account'}`}
                      </p>
                      <p className="font-manrope text-xs text-[#515B60] sm:text-sm">
                        You have full access to view and download all materials below.
                      </p>
                    </div>
                  </div>
                ) : isFreeResource ? (
                  <>
                    <div className="flex items-start gap-3">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#E3F7EC] text-[#16643B]">
                        <Gift className="size-5" strokeWidth={2} />
                      </span>
                      <div className="min-w-0">
                        <h2 className="font-nunito text-lg font-bold text-[#174A4D]">
                          Claim this free resource
                        </h2>
                        <p className="font-manrope text-xs text-[#515B60] sm:text-sm">
                          Click to claim under{' '}
                          <span className="font-semibold text-[#263238]">
                            {session?.user?.email || 'your account'}
                          </span>{' '}
                          and unlock the full resource details and downloadable materials.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={claimMutation.isPending}
                      onClick={() => void handleClaimFree()}
                      className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-[#2F7D7E] px-6 font-nunito text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#174A4D] disabled:opacity-60"
                    >
                      {claimMutation.isPending ? (
                        <>
                          <Loader2 className="size-4 animate-spin" />
                          <span>Claiming...</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="size-4" />
                          <span>Free Claim</span>
                        </>
                      )}
                    </button>
                  </>
                ) : (
                  <>
                    <div className="min-w-0">
                      <div className="flex items-baseline gap-2.5">
                        <span className="font-nunito text-2xl font-extrabold text-[#174A4D]">
                          {priceLabel}
                        </span>
                        <span className="font-manrope text-xs font-medium text-[#607077]">
                          One-time purchase · Instant lifetime access
                        </span>
                      </div>
                      <p className="mt-1 font-manrope text-xs text-[#515B60] sm:text-sm">
                        Purchase to unlock the full resource details and all downloadable materials.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        disabled={isBuying}
                        onClick={() => void handleBuyNow()}
                        className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#2F7D7E] px-6 font-nunito text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#174A4D] disabled:opacity-60"
                      >
                        {isBuying ? (
                          <>
                            <Loader2 className="size-4 animate-spin" />
                            <span>Redirecting...</span>
                          </>
                        ) : (
                          <span>Buy Now ({priceLabel})</span>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={handleAddToCart}
                        className={cn(
                          'inline-flex h-11 items-center justify-center gap-2 rounded-full border px-5 font-nunito text-sm font-semibold transition-colors',
                          isInCart
                            ? 'border-[#2F7D7E] bg-[#EDF6F2] text-[#174A4D]'
                            : 'border-[#ACCBCB] bg-white text-[#263238] hover:border-[#2F7D7E] hover:bg-[#F4F8F6]'
                        )}
                      >
                        {isInCart ? (
                          <>
                            <Check className="size-4 text-[#2F7D7E]" />
                            <span>Added to Cart</span>
                          </>
                        ) : (
                          <>
                            <ShoppingCart className="size-4 text-[#2F7D7E]" />
                            <span>Add to Cart</span>
                          </>
                        )}
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
          </section>

          {/* Optional Public Previews (Visible before purchase/claim) */}
          {previews.length > 0 && (
            <section className="flex min-w-0 flex-col gap-4 rounded-2xl border border-[#E6ECEA] bg-[#FBFDFC] p-5 sm:p-7">
              <div>
                <h2 className="font-nunito text-xl font-bold leading-7 text-[#174A4D]">
                  Resource Previews ({previews.length})
                </h2>
                <p className="mt-1 font-manrope text-xs text-[#607077] sm:text-sm">
                  Sample pages and preview snapshots you can view before unlocking the full
                  resource.
                </p>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {previews.map((preview, idx) => {
                  const isImagePreview =
                    Boolean(preview.type?.startsWith('image/')) ||
                    /\.(png|jpe?g|webp|gif)$/i.test(preview.name || preview.url);

                  if (isImagePreview && preview.url) {
                    return (
                      <a
                        key={`${preview.url}-${idx}`}
                        href={preview.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group overflow-hidden rounded-xl border border-[#D8DDD9] bg-white transition-shadow hover:shadow-md"
                      >
                        <div className="relative h-48 w-full bg-[#F4F8F6]">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={preview.url}
                            alt={preview.name}
                            className="size-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                          />
                        </div>
                        <div className="flex items-center justify-between gap-2 px-3.5 py-2.5">
                          <span className="min-w-0 truncate font-manrope text-xs font-semibold text-[#263238]">
                            {preview.name}
                          </span>
                          <span className="inline-flex shrink-0 items-center gap-1 font-manrope text-xs font-semibold text-[#2F7D7E]">
                            <Eye aria-hidden="true" className="size-3.5" />
                            View
                          </span>
                        </div>
                      </a>
                    );
                  }

                  return (
                    <div
                      key={`${preview.url}-${idx}`}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[#D8DDD9] bg-white p-4"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#FEF3C7] text-[#92400E]">
                          <Eye aria-hidden="true" size={18} strokeWidth={1.8} />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-manrope text-sm font-semibold text-[#263238]">
                            {preview.name}
                          </p>
                          <p className="font-manrope text-xs text-[#607d8b]">
                            {formatFileSize(preview.size)}
                          </p>
                        </div>
                      </div>
                      {preview.url && (
                        <a
                          href={preview.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#ACCBCB] bg-[#EDF6F2] px-3.5 py-1.5 font-manrope text-xs font-semibold text-[#174A4D] transition-colors hover:bg-[#dceee6]"
                        >
                          <Eye aria-hidden="true" size={13} strokeWidth={1.7} />
                          Preview
                        </a>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Formatted Content (Hidden until Free Claim or Stripe Buy) */}
          {isOwned && resource.content && (
            <section className="flex min-w-0 max-w-full flex-col gap-4 overflow-hidden">
              <FormattedContent content={resource.content} />
            </section>
          )}

          {/* Downloadable Attachments (Blurred & locked until Free Claim or Stripe Buy) */}
          {attachments.length > 0 && (
            <section className="flex min-w-0 flex-col gap-4 rounded-2xl border border-[#D8DDD9] bg-[#F7FAFA] p-5 sm:p-8">
              <div>
                <h2 className="font-nunito text-xl font-bold leading-7 text-[#174A4D]">
                  Downloadable Materials ({attachments.length})
                </h2>
                <p className="mt-1 font-manrope text-xs text-[#607077] sm:text-sm">
                  {isOwned
                    ? 'Therapist-created printables, guides, and reference sheets ready to download.'
                    : isFreeResource
                      ? 'Claim this free resource above to unlock and download these materials.'
                      : 'Purchase this resource to unlock and download these materials.'}
                </p>
              </div>

              <div
                className={cn(
                  'relative mt-2 overflow-hidden rounded-2xl',
                  !isOwned && 'grid min-h-64'
                )}
              >
                <div
                  aria-hidden={!isOwned}
                  className={cn(
                    'grid grid-cols-1 gap-3 sm:grid-cols-2 transition-all',
                    !isOwned &&
                      '[grid-area:1/1] self-center pointer-events-none select-none blur-[6px] opacity-60'
                  )}
                >
                  {attachments.map((file, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[#E0E7E6] bg-white p-4 shadow-xs"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[rgba(47,125,126,0.1)] text-[#2F7D7E]">
                          <FileDown aria-hidden="true" size={20} strokeWidth={1.8} />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-manrope text-sm font-semibold text-[#263238]">
                            {file.name}
                          </p>
                          <p className="font-manrope text-xs text-[#607d8b]">
                            {formatFileSize(file.size)}
                          </p>
                        </div>
                      </div>
                      {isOwned && file.url ? (
                        <a
                          href={file.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          download
                          className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#2F7D7E] px-4 py-2 font-manrope text-xs font-semibold text-white transition-colors hover:bg-[#276a6b]"
                        >
                          <Download aria-hidden="true" size={14} strokeWidth={1.7} />
                          Download
                        </a>
                      ) : (
                        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#2F7D7E] px-4 py-2 font-manrope text-xs font-semibold text-white">
                          <Lock aria-hidden="true" size={14} strokeWidth={1.7} />
                          Locked
                        </span>
                      )}
                    </div>
                  ))}
                </div>

                {!isOwned && (
                  <div className="[grid-area:1/1] relative z-10 flex flex-col items-center justify-center rounded-2xl bg-white/60 px-6 py-8 text-center backdrop-blur-[2px] sm:py-10">
                    <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[#174A4D] text-white shadow-sm">
                      <Lock className="size-5" />
                    </span>
                    <h3 className="mt-3.5 font-nunito text-lg font-bold text-[#174A4D]">
                      {isFreeResource
                        ? 'Claim free resource to download'
                        : 'Purchase required to download'}
                    </h3>
                    <p className="mt-1.5 max-w-md font-manrope text-xs leading-5 text-[#515B60] sm:text-sm">
                      {isFreeResource
                        ? 'Click the button below to claim this resource to your account and unlock instant downloads.'
                        : `Complete a one-time Stripe purchase (${priceLabel}) to unlock instant access to all downloads.`}
                    </p>
                    <button
                      type="button"
                      disabled={isFreeResource ? claimMutation.isPending : isBuying}
                      onClick={() => void (isFreeResource ? handleClaimFree() : handleBuyNow())}
                      className="mt-5 inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-[#2F7D7E] px-6 py-2.5 font-nunito text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#174A4D] disabled:opacity-60"
                    >
                      {isFreeResource
                        ? claimMutation.isPending
                          ? 'Claiming...'
                          : 'Free Claim to Unlock'
                        : isBuying
                          ? 'Redirecting...'
                          : `Buy Now (${priceLabel})`}
                    </button>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* Related Parent Resources */}
          {relatedParentResources.length > 0 && (
            <section className="flex flex-col gap-6">
              <div className="flex flex-col gap-1">
                <h2 className="font-nunito text-xl font-bold leading-7 text-[#174A4D] sm:text-2xl sm:leading-8">
                  More Parent Resources
                </h2>
                <p className="font-manrope text-sm text-[#607077]">
                  Explore complementary articles, guides, and toolkits.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                {relatedParentResources.map((relRes) => {
                  const itemHref = dashboard
                    ? `/dashboard/parent-resources/${relRes.id}`
                    : `/parent-resources/${relRes.id}`;
                  const relCover = relRes.coverImageUrl || '/figma/explore/resource-parent.png';

                  return (
                    <Link
                      href={itemHref}
                      key={relRes.id}
                      className="group flex flex-col sm:flex-row overflow-hidden rounded-2xl border border-[#E8EBE8] bg-white shadow-[0px_1px_2px_rgba(38,50,56,0.05)] transition-all hover:shadow-[0px_4px_16px_rgba(38,50,56,0.12)] hover:-translate-y-0.5"
                    >
                      <div className="relative h-40 w-full sm:w-48 shrink-0 bg-[#DCEEEE] overflow-hidden">
                        <Image
                          src={relCover}
                          alt={relRes.title}
                          fill
                          className="object-cover transition-transform duration-300 group-hover:scale-105"
                          sizes="(min-width: 640px) 192px, 100vw"
                          unoptimized={Boolean(
                            relCover.startsWith('http') || relCover.startsWith('/uploads')
                          )}
                        />
                      </div>
                      <div className="flex flex-1 flex-col justify-between p-4">
                        <div>
                          <div className="flex items-center gap-1.5 mb-1.5">
                            <span className="rounded-full bg-[#E0F0E9] px-2 py-0.5 font-nunito text-[10px] font-semibold text-[#16643B]">
                              {BACKEND_TO_UI_RESOURCE_TYPE[relRes.resourceType] ||
                                relRes.resourceType}
                            </span>
                            {relRes.category && (
                              <span className="rounded-full bg-[#DCEEEE] px-2 py-0.5 font-nunito text-[10px] font-semibold text-[#174A4D]">
                                {relRes.category}
                              </span>
                            )}
                          </div>
                          <h3 className="font-nunito text-base font-bold leading-6 text-[#263238] line-clamp-2 transition-colors group-hover:text-[#2F7D7E]">
                            {relRes.title}
                          </h3>
                          <p className="mt-1 line-clamp-2 font-manrope text-xs leading-4.5 text-[#515B60]">
                            {relRes.summary}
                          </p>
                        </div>
                        {relRes.estimatedReadTime && (
                          <div className="mt-3 flex items-center gap-1 font-manrope text-xs text-[#7D8488]">
                            <Clock3 className="size-3 text-[#2F7D7E]" />
                            {relRes.estimatedReadTime}
                          </div>
                        )}
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      </Root>
    );
  }

  return (
    <Root className={cn('text-[#263238]', !dashboard && 'bg-[#FDFDFC]')}>
      <div
        className={cn(
          'mx-auto flex w-full max-w-311 min-w-0 flex-col',
          dashboard
            ? 'gap-10 pb-12 sm:gap-12 2xl:gap-15'
            : 'gap-15 px-20 pt-40 pb-20 max-xl:px-8 max-lg:pt-36 max-md:gap-10 max-md:px-5 max-md:pt-36 max-md:pb-12'
        )}
      >
        <section className="flex flex-col gap-8">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 font-nunito text-2xl font-medium leading-8 max-md:text-lg max-sm:text-base max-sm:leading-6"
          >
            <Link href={exploreHref} className="text-[#2F7D7E] hover:underline">
              Explore
            </Link>
            <span className="font-manrope text-lg text-[#D8DDD9]">/</span>
            <Link href={exploreHref} className="text-[#2F7D7E] hover:underline">
              Parent Resources
            </Link>
            <span className="font-manrope text-lg text-[#D8DDD9]">/</span>
            <span>Developmental Milestones: What to Expect at Every Stage</span>
          </nav>
          <div className="relative h-60 overflow-hidden rounded-2xl bg-[#DCEEEE] sm:h-80 md:h-101.25">
            <Image
              src="/Home/activity-bubble-wrap-stomp.png"
              alt="Colourful toy numbers and vehicles"
              fill
              priority
              className="object-cover object-bottom"
              sizes="(min-width: 1280px) 1244px, 100vw"
            />
          </div>
        </section>

        <section className="flex flex-col gap-8">
          <div className="border-b border-[#ADB1AE] pb-6">
            <h1 className="font-nunito text-[40px] font-bold leading-12 tracking-[-0.4px] text-[#174A4D] max-md:text-[32px] max-md:leading-10 max-sm:text-3xl max-sm:leading-9">
              Developmental Milestones: What to Expect at Every Stage
            </h1>
            <div className="mt-6 flex flex-col gap-4">
              <div className="flex flex-wrap items-center gap-1.25">
                <span className="rounded-full border border-[#DCEEEE] bg-[#E0F0E9] px-2.25 py-1.75 font-nunito text-xs font-medium leading-4">
                  Sensory
                </span>
                <span className="rounded-full border border-[#DCEEEE] px-2.25 py-1.75 font-nunito text-xs font-medium leading-4">
                  Article
                </span>
                <span className="flex items-center gap-1 px-2 py-1.5 font-manrope text-xs leading-4.5 text-[#607077]">
                  <Clock3 className="size-3" />
                  12 minute read
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="flex size-9 items-center justify-center rounded-full bg-[#2F7D7E] font-nunito text-sm font-bold leading-5 text-white">
                  J
                </span>
                <span className="min-w-0 font-manrope text-sm font-semibold leading-5">
                  By Jaicy, Licensed Pediatric Occupational Therapist
                </span>
              </div>
            </div>
          </div>
          <div className="flex flex-col gap-6">
            <p className="font-nunito text-lg font-medium leading-6 tracking-[-0.27px]">
              Developmental milestones exist to give parents and clinicians a shared reference point
              — a way to notice when a child may benefit from additional support. They are not
              checklists for perfection, and they are not meant to cause alarm at every missed
              window. Children develop at their own pace, within ranges, and across multiple domains
              simultaneously.
            </p>
            <blockquote className="border-l-4 border-[#2F7D7E] py-2 pl-6">
              <p className="max-w-174 font-lora text-lg italic leading-[31.5px]">
                “A milestone is a signpost, not a deadline. Most children reach them — the timing
                just varies within a range that&apos;s often wider than parents expect.”
              </p>
            </blockquote>
          </div>
        </section>

        <section className="flex flex-col gap-8">
          {staticMilestones.map(([title, body]) => (
            <article key={title} className="flex flex-col gap-4">
              <h2 className="font-nunito text-xl font-bold leading-7 text-[#174A4D]">{title}</h2>
              <p className="font-manrope text-base leading-6 tracking-[-0.176px]">{body}</p>
            </article>
          ))}
        </section>
      </div>
    </Root>
  );
}

export default ParentResourceDetail;
