import type { AskOtAdminOrdersFilters } from './model/ask-an-ot.types';

export const askAnOtKeys = {
  all: ['ask-an-ot'] as const,
  packages: () => [...askAnOtKeys.all, 'packages'] as const,
  myOrders: () => [...askAnOtKeys.all, 'my-orders'] as const,
  myOrderDetails: () => [...askAnOtKeys.all, 'my-order-detail'] as const,
  myOrderDetail: (orderId: string) => [...askAnOtKeys.myOrderDetails(), orderId] as const,
  myOrderSubmissionStatus: (orderId: string) =>
    [...askAnOtKeys.all, 'my-order-submission-status', orderId] as const,
  adminOrders: () => [...askAnOtKeys.all, 'admin-orders'] as const,
  adminOrdersList: (filters: AskOtAdminOrdersFilters = {}) =>
    [...askAnOtKeys.adminOrders(), filters] as const,
  adminPackages: () => [...askAnOtKeys.all, 'admin-packages'] as const,
  adminOrderDetails: () => [...askAnOtKeys.all, 'admin-order-detail'] as const,
  adminOrderDetail: (orderId: string) => [...askAnOtKeys.adminOrderDetails(), orderId] as const,
};
