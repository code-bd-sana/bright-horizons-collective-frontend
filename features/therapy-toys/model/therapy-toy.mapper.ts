import type { BackendTherapyToy, BackendTherapyToyPage } from './therapy-toy.schemas';
import type { TherapyToy, TherapyToyModalToy, TherapyToyPage } from './therapy-toy.types';
import type { TherapyToyExploreItem } from '@/features/explore/model/explore-types';

function normalizeManagedImageUrl(imageUrl: string | null): string | null {
  const configuredAssetOrigin = process.env.NEXT_PUBLIC_ASSET_ORIGIN;
  if (!imageUrl || !configuredAssetOrigin) return imageUrl;

  try {
    const sourceUrl = new URL(imageUrl);
    if (!sourceUrl.pathname.startsWith('/uploads/therapy-toys/')) return imageUrl;

    const assetOrigin = new URL(configuredAssetOrigin).origin;
    return new URL(`${sourceUrl.pathname}${sourceUrl.search}${sourceUrl.hash}`, assetOrigin).href;
  } catch {
    return imageUrl;
  }
}

export function mapTherapyToy(toy: BackendTherapyToy): TherapyToy {
  const developmentAreas = toy.developmentAreas?.length
    ? toy.developmentAreas
    : toy.developmentArea
      ? [toy.developmentArea]
      : [];

  return {
    ...toy,
    developmentAreas,
    showAffiliateDisclosure: toy.showAffiliateDisclosure ?? true,
    relatedActivitiesIds: [...(toy.relatedActivitiesIds ?? [])],
    relatedResourcesIds: [...(toy.relatedResourcesIds ?? [])],
    imageUrl: normalizeManagedImageUrl(toy.imageUrl),
    accessLevel: [...toy.accessLevel],
  };
}

export function mapTherapyToyPage(page: BackendTherapyToyPage): TherapyToyPage {
  return {
    items: page.items.map(mapTherapyToy),
    pagination: { ...page.pagination },
  };
}

export function mapTherapyToyToModal(toy: TherapyToy): TherapyToyModalToy {
  const developmentAreas = toy.developmentAreas?.length
    ? toy.developmentAreas
    : toy.developmentArea
      ? [toy.developmentArea]
      : [];

  return {
    id: toy.id,
    name: toy.name,
    imageUrl: toy.imageUrl,
    minAgeMonths: toy.minAgeMonths,
    maxAgeMonths: toy.maxAgeMonths,
    developmentAreas,
    badge: toy.status === 'PUBLISHED' ? 'OT Favorite' : undefined,
    price: toy.price,
    description: toy.description,
    affiliateLink: toy.affiliateLink,
    showAffiliateDisclosure: toy.showAffiliateDisclosure,
    relatedActivitiesIds: toy.relatedActivitiesIds,
    relatedResourcesIds: toy.relatedResourcesIds,
  };
}

export function mapTherapyToyToExploreItem(toy: TherapyToy, saved = false): TherapyToyExploreItem {
  const developmentAreas = toy.developmentAreas?.length
    ? toy.developmentAreas
    : toy.developmentArea
      ? [toy.developmentArea]
      : [];

  return {
    id: toy.id,
    kind: 'therapy-toy',
    title: toy.name,
    imageSrc: toy.imageUrl ?? '/Home/therapy-toy-kinetic-sand.png',
    imageAlt: toy.name,
    badge: 'OT Favorite',
    href: `/dashboard/explore?tab=therapy-toys#${toy.id}`,
    saved,
    age: `${toy.minAgeMonths}–${toy.maxAgeMonths} mo`,
    skills: developmentAreas,
    description: toy.description,
    price: toy.price,
    affiliateLink: toy.affiliateLink,
    showAffiliateDisclosure: toy.showAffiliateDisclosure,
    relatedActivitiesIds: toy.relatedActivitiesIds,
    relatedResourcesIds: toy.relatedResourcesIds,
    createdAt: toy.toyDate || toy.createdAt,
    filters: {
      age: [],
      developmentalSkill: developmentAreas,
      category: developmentAreas,
      collection: [],
      difficulty: [],
    },
  };
}
