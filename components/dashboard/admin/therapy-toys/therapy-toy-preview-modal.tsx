'use client';

import { Dialog, DialogClose, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { ExternalLink, Pencil, X } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { useAdminActivities } from '@/features/activities/hooks/activities.queries';
import { useParentResources } from '@/features/parent-resources';
import { formatScheduledDateTime } from '@/components/dashboard/admin/scheduling/schedule-utils';
import type { TherapyToy } from '@/features/therapy-toys/model/therapy-toy.types';

type TherapyToyPreviewModalProps = {
  toy: TherapyToy | null;
  onClose: (open: boolean) => void;
};

function ToyDetailChip({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full bg-[#dceeee] px-2.5 py-0.5 font-nunito text-xs font-medium leading-4 text-[#174a4d]">
      {children}
    </span>
  );
}

export function TherapyToyPreviewModal({ toy, onClose }: TherapyToyPreviewModalProps) {
  const hasRelatedActivities = Boolean(toy?.relatedActivitiesIds?.length);
  const hasRelatedResources = Boolean(toy?.relatedResourcesIds?.length);

  const activitiesQuery = useAdminActivities(
    { limit: 100 },
    { enabled: Boolean(toy && hasRelatedActivities) }
  );
  const resourcesQuery = useParentResources(
    { limit: 100 },
    { enabled: Boolean(toy && hasRelatedResources) }
  );

  const activitiesById = new Map((activitiesQuery.data?.data ?? []).map((item) => [item.id, item]));
  const relatedActivities = (toy?.relatedActivitiesIds ?? [])
    .map((id) => activitiesById.get(id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const resourcesById = new Map((resourcesQuery.data?.data ?? []).map((item) => [item.id, item]));
  const relatedResources = (toy?.relatedResourcesIds ?? [])
    .map((id) => resourcesById.get(id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const areas = toy
    ? toy.developmentAreas?.length
      ? toy.developmentAreas
      : toy.developmentArea
        ? [toy.developmentArea]
        : []
    : [];

  const showDisclosure = Boolean(toy?.affiliateLink && toy.showAffiliateDisclosure !== false);

  return (
    <Dialog open={Boolean(toy)} onOpenChange={onClose}>
      <DialogContent
        showCloseButton={false}
        className="block max-h-[calc(100dvh-2rem)] w-174.75 max-w-[calc(100%-2rem)] gap-0 overflow-y-auto rounded-xl border border-[#e8ebe8] bg-white p-4 text-[#263238] shadow-[0_1px_1.5px_rgba(0,0,0,0.1),0_1px_1px_rgba(0,0,0,0.1)] ring-0 sm:max-w-174.75 sm:p-6 2xl:p-6"
      >
        <DialogTitle className="sr-only">{toy?.name ?? 'Therapy toy preview'}</DialogTitle>

        {toy ? (
          <div className="flex gap-5.75 max-md:flex-col max-md:gap-5">
            <div className="flex w-64.25 shrink-0 flex-col gap-4 max-md:w-full">
              <div className="relative flex h-52 items-center justify-center overflow-hidden rounded-2xl bg-[#f4f8f6] sm:h-64 md:h-55.75 2xl:h-55.75">
                {toy.imageUrl ? (
                  <Image
                    src={toy.imageUrl}
                    alt={toy.name}
                    fill
                    className="object-contain"
                    sizes="(max-width: 767px) calc(100vw - 5rem), 257px"
                  />
                ) : (
                  <span className="font-manrope text-sm text-[#607d8b]">No image</span>
                )}
              </div>
            </div>

            <div className="flex min-h-96.5 min-w-0 flex-1 flex-col justify-between gap-6 max-md:min-h-0">
              <div className="flex flex-col gap-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 flex-col gap-3">
                    <span
                      className={`w-fit rounded-full px-2.5 py-0.5 font-nunito text-xs font-medium leading-4 ${
                        toy.status === 'SCHEDULED'
                          ? 'bg-[#eef2ff] text-[#3730a3]'
                          : 'bg-[#dceeee] text-[#174a4d]'
                      }`}
                    >
                      {toy.status === 'SCHEDULED' && toy.scheduledPublishAt
                        ? `Scheduled · ${formatScheduledDateTime(toy.scheduledPublishAt)}`
                        : toy.status}
                    </span>
                    <h2 className="font-nunito text-xl font-bold leading-6 text-[#263238]">
                      {toy.name}
                    </h2>
                    <div className="flex flex-wrap gap-1.5">
                      <ToyDetailChip>
                        {toy.minAgeMonths}–{toy.maxAgeMonths} months
                      </ToyDetailChip>
                      {areas.map((area) => (
                        <ToyDetailChip key={area}>{area}</ToyDetailChip>
                      ))}
                    </div>
                    {toy.price !== null && toy.price !== undefined && (
                      <p className="font-nunito text-xl font-bold leading-6 text-[#263238]">
                        ${toy.price.toFixed(2)}
                      </p>
                    )}
                  </div>

                  <DialogClose
                    aria-label="Close therapy toy preview"
                    className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[rgba(38,50,56,0.08)] text-[#263238] outline-none transition-colors hover:bg-[rgba(38,50,56,0.14)] focus-visible:ring-2 focus-visible:ring-[#2f7d7e]"
                  >
                    <X aria-hidden="true" size={16} strokeWidth={1.75} />
                  </DialogClose>
                </div>

                <div className="flex flex-col gap-2">
                  <p className="font-nunito text-sm font-medium leading-5 tracking-[-0.084px] text-[#607077]">
                    Why we love it
                  </p>
                  <p className="whitespace-pre-wrap font-manrope text-sm leading-6 tracking-[-0.154px] text-[#263238]">
                    {toy.description}
                  </p>
                </div>

                {showDisclosure && (
                  <p className="font-manrope text-xs leading-4.5 text-[#607077]">
                    Affiliate disclosure: We may earn a commission when you purchase through this
                    link, at no additional cost to you.
                  </p>
                )}

                {(relatedActivities.length > 0 || relatedResources.length > 0) && (
                  <div className="flex flex-col gap-2 border-t border-[#e8ebe8] pt-3">
                    <p className="font-nunito text-xs font-semibold uppercase tracking-wide text-[#607077]">
                      Related Resources &amp; Activities
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {relatedActivities.map((act) => (
                        <Link
                          key={act.id}
                          href={`/dashboard/admin/activities-library/${act.id}`}
                          onClick={() => onClose(false)}
                          className="rounded-full border border-[#dceeee] bg-[#f4f9f7] px-3 py-1 font-manrope text-xs font-medium text-[#174a4d] hover:border-[#2f7d7e]"
                        >
                          Activity: {act.title}
                        </Link>
                      ))}
                      {relatedResources.map((res) => (
                        <Link
                          key={res.id}
                          href={`/dashboard/admin/parent-resources/${res.id}`}
                          onClick={() => onClose(false)}
                          className="rounded-full border border-[#f5d5c9] bg-[#fdf4f0] px-3 py-1 font-manrope text-xs font-medium text-[#7c3d28] hover:border-[#d48b73]"
                        >
                          Resource: {res.title}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-3">
                <Link
                  href={`/dashboard/admin/therapy-toys/${toy.id}/edit`}
                  onClick={() => onClose(false)}
                  className="flex h-10 min-w-0 flex-1 items-center justify-center gap-2 rounded-full bg-[#2f7d7e] py-2.5 font-manrope text-sm font-semibold leading-5 text-white transition-colors hover:bg-[#266b6c]"
                >
                  Edit <Pencil aria-hidden="true" size={13} strokeWidth={1.8} />
                </Link>
                {toy.affiliateLink ? (
                  <a
                    href={toy.affiliateLink}
                    target="_blank"
                    rel="noopener noreferrer sponsored"
                    aria-label="Open affiliate link"
                    className="flex size-10.5 shrink-0 items-center justify-center rounded-2xl border border-[#ece8e2] bg-white text-[#8b9598]"
                  >
                    <ExternalLink aria-hidden="true" size={13} strokeWidth={1.7} />
                  </a>
                ) : null}
              </div>
            </div>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
