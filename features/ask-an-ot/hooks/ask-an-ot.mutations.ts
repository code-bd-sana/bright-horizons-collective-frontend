'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import {
  createAdminAskOtPackage,
  createAskOtCheckoutSession,
  deleteAdminAskOtPackage,
  saveOrPublishAdminReply,
  sendCaregiverFollowUp,
  submitMyAskOtQuestions,
  updateAdminAskOtOrderStatus,
  updateAdminAskOtPackage,
} from '../api/ask-an-ot.api';
import { askAnOtKeys } from '../ask-an-ot.keys';

export function useCreateAskOtCheckoutSession() {
  return useMutation({
    mutationFn: createAskOtCheckoutSession,
  });
}

export function useSubmitMyAskOtQuestions() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: submitMyAskOtQuestions,
    onSuccess: (order) => {
      queryClient.setQueryData(askAnOtKeys.myOrderDetail(order.id), order);
      void queryClient.invalidateQueries({ queryKey: askAnOtKeys.myOrders() });
      void queryClient.invalidateQueries({
        queryKey: askAnOtKeys.myOrderSubmissionStatus(order.id),
      });
      void queryClient.invalidateQueries({ queryKey: askAnOtKeys.packages() });
    },
  });
}

export function useSendCaregiverFollowUp() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: sendCaregiverFollowUp,
    onSuccess: (order) => {
      queryClient.setQueryData(askAnOtKeys.myOrderDetail(order.id), order);
      void queryClient.invalidateQueries({ queryKey: askAnOtKeys.myOrders() });
      void queryClient.invalidateQueries({ queryKey: askAnOtKeys.adminOrders() });
    },
  });
}

export function useSaveOrPublishAdminReply() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: saveOrPublishAdminReply,
    onSuccess: (order) => {
      queryClient.setQueryData(askAnOtKeys.adminOrderDetail(order.id), order);
      void queryClient.invalidateQueries({ queryKey: askAnOtKeys.adminOrders() });
      void queryClient.invalidateQueries({ queryKey: askAnOtKeys.myOrderDetail(order.id) });
      void queryClient.invalidateQueries({ queryKey: askAnOtKeys.myOrders() });
    },
  });
}

export function useUpdateAdminAskOtOrderStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateAdminAskOtOrderStatus,
    onSuccess: (order) => {
      queryClient.setQueryData(askAnOtKeys.adminOrderDetail(order.id), order);
      void queryClient.invalidateQueries({ queryKey: askAnOtKeys.adminOrders() });
      void queryClient.invalidateQueries({ queryKey: askAnOtKeys.myOrderDetail(order.id) });
      void queryClient.invalidateQueries({ queryKey: askAnOtKeys.myOrders() });
    },
  });
}

export function useCreateAdminAskOtPackage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createAdminAskOtPackage,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: askAnOtKeys.adminPackages() });
      void queryClient.invalidateQueries({ queryKey: askAnOtKeys.packages() });
    },
  });
}

export function useUpdateAdminAskOtPackage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateAdminAskOtPackage,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: askAnOtKeys.adminPackages() });
      void queryClient.invalidateQueries({ queryKey: askAnOtKeys.packages() });
    },
  });
}

export function useDeleteAdminAskOtPackage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteAdminAskOtPackage,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: askAnOtKeys.adminPackages() });
      void queryClient.invalidateQueries({ queryKey: askAnOtKeys.packages() });
    },
  });
}
