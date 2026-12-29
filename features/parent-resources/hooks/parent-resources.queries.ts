import { useQuery } from '@tanstack/react-query';

import {
  getParentResource,
  getParentResources,
  getAdminParentResourceSummary,
  getAdminParentResourceHistory,
  getParentResourceFavorites,
  getMyParentResourcePurchases,
  getMyParentResourceLibrary,
} from '../api/parent-resources.api';
import { parentResourceKeys } from '../parent-resource.keys';
import type { AdminResourceHistoryFilters } from '../model/parent-resource.types';

export function useParentResources(
  filters: Record<string, unknown> = {},
  options?: { enabled?: boolean }
) {
  return useQuery({
    queryKey: parentResourceKeys.publicList(filters),
    queryFn: () => getParentResources(filters),
    enabled: options?.enabled ?? true,
  });
}

export function useAdminParentResources(
  filters: Record<string, unknown> = {},
  options?: { enabled?: boolean }
) {
  return useQuery({
    queryKey: parentResourceKeys.adminList(filters),
    queryFn: () => getParentResources(filters),
    enabled: options?.enabled ?? true,
  });
}

export function useParentResource(id: string | undefined | null) {
  return useQuery({
    queryKey: parentResourceKeys.detail(id ?? ''),
    queryFn: () => getParentResource(id!),
    enabled: Boolean(id),
  });
}

export function useAdminParentResourceSummary() {
  return useQuery({
    queryKey: parentResourceKeys.adminSummary(),
    queryFn: getAdminParentResourceSummary,
  });
}

export function useAdminParentResourceHistory(
  filters: AdminResourceHistoryFilters = {},
  options?: { enabled?: boolean }
) {
  return useQuery({
    queryKey: parentResourceKeys.adminHistory(filters as Record<string, unknown>),
    queryFn: () => getAdminParentResourceHistory(filters),
    enabled: options?.enabled ?? true,
  });
}

export function useParentResourceFavorites(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: [...parentResourceKeys.all, 'favorites'],
    queryFn: getParentResourceFavorites,
    enabled: options?.enabled ?? true,
  });
}

export function useMyParentResourcePurchases(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: [...parentResourceKeys.all, 'my-purchases'],
    queryFn: getMyParentResourcePurchases,
    enabled: options?.enabled ?? true,
  });
}

export function useMyParentResourceLibrary(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: [...parentResourceKeys.all, 'my-library'],
    queryFn: getMyParentResourceLibrary,
    enabled: options?.enabled ?? true,
  });
}
