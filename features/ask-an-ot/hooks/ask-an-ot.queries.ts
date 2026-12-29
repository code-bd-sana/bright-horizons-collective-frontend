'use client';

import { useQuery } from '@tanstack/react-query';

import {
  getAdminAskOtOrder,
  getAdminAskOtOrders,
  getAdminAskOtPackages,
  getAskOtPackages,
  getMyAskOtOrder,
  getMyAskOtOrderSubmissionStatus,
  getMyAskOtOrders,
} from '../api/ask-an-ot.api';
import { askAnOtKeys } from '../ask-an-ot.keys';
import type { AskOtAdminOrdersFilters } from '../model/ask-an-ot.types';

export function useAskOtPackages(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: askAnOtKeys.packages(),
    queryFn: getAskOtPackages,
    enabled: options?.enabled ?? true,
  });
}

export function useMyAskOtOrders(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: askAnOtKeys.myOrders(),
    queryFn: getMyAskOtOrders,
    enabled: options?.enabled ?? true,
  });
}

export function useMyAskOtOrderSubmissionStatus(
  orderId: string | undefined | null,
  options?: { enabled?: boolean }
) {
  return useQuery({
    queryKey: askAnOtKeys.myOrderSubmissionStatus(orderId ?? ''),
    queryFn: () => getMyAskOtOrderSubmissionStatus(orderId!),
    enabled: Boolean(orderId) && (options?.enabled ?? true),
  });
}

export function useMyAskOtOrder(
  orderId: string | undefined | null,
  options?: { enabled?: boolean }
) {
  return useQuery({
    queryKey: askAnOtKeys.myOrderDetail(orderId ?? ''),
    queryFn: () => getMyAskOtOrder(orderId!),
    enabled: Boolean(orderId) && (options?.enabled ?? true),
  });
}

export function useAdminAskOtOrders(
  filters: AskOtAdminOrdersFilters = {},
  options?: { enabled?: boolean }
) {
  return useQuery({
    queryKey: askAnOtKeys.adminOrdersList(filters),
    queryFn: () => getAdminAskOtOrders(filters),
    enabled: options?.enabled ?? true,
  });
}

export function useAdminAskOtOrder(
  orderId: string | undefined | null,
  options?: { enabled?: boolean }
) {
  return useQuery({
    queryKey: askAnOtKeys.adminOrderDetail(orderId ?? ''),
    queryFn: () => getAdminAskOtOrder(orderId!),
    enabled: Boolean(orderId) && (options?.enabled ?? true),
  });
}

export function useAdminAskOtPackages(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: askAnOtKeys.adminPackages(),
    queryFn: getAdminAskOtPackages,
    enabled: options?.enabled ?? true,
  });
}
