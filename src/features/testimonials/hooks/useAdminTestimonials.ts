import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  deleteTestimonial,
  editTestimonial,
  getAdminStats,
  listAdminTestimonials,
  listAuditLogsForTestimonial,
  listRecentAuditLogs,
  updateTestimonialStatus,
  type AdminTestimonialsFilter,
} from '../services/adminTestimonialsService';
import type { AdminTestimonialEditInput } from '../schemas/testimonialSchema';
import type { TestimonialStatus } from '@/types/database';
import { publicTestimonialKeys } from './usePublicTestimonials';

export const adminTestimonialKeys = {
  all: ['admin-testimonials'] as const,
  stats: () => [...adminTestimonialKeys.all, 'stats'] as const,
  list: (filter: AdminTestimonialsFilter) =>
    [...adminTestimonialKeys.all, 'list', filter] as const,
  auditForEntity: (id: string) =>
    [...adminTestimonialKeys.all, 'audit', id] as const,
  recentAudit: () => [...adminTestimonialKeys.all, 'recent-audit'] as const,
};

export function useAdminStats() {
  return useQuery({
    queryKey: adminTestimonialKeys.stats(),
    queryFn: getAdminStats,
    staleTime: 15_000,
  });
}

export function useAdminTestimonialsList(filter: AdminTestimonialsFilter) {
  return useQuery({
    queryKey: adminTestimonialKeys.list(filter),
    queryFn: () => listAdminTestimonials(filter),
    staleTime: 15_000,
  });
}

export function useTestimonialAuditLogs(testimonialId: string | null) {
  return useQuery({
    queryKey: adminTestimonialKeys.auditForEntity(testimonialId ?? ''),
    queryFn: () => listAuditLogsForTestimonial(testimonialId as string),
    enabled: Boolean(testimonialId),
  });
}

export function useRecentAuditLogs() {
  return useQuery({
    queryKey: adminTestimonialKeys.recentAudit(),
    queryFn: () => listRecentAuditLogs(20),
    staleTime: 15_000,
  });
}

export function useUpdateTestimonialStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: TestimonialStatus }) =>
      updateTestimonialStatus(id, status),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminTestimonialKeys.all });
      void queryClient.invalidateQueries({ queryKey: publicTestimonialKeys.all });
    },
  });
}

export function useEditTestimonial() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      values,
    }: {
      id: string;
      values: AdminTestimonialEditInput;
    }) => editTestimonial(id, values),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminTestimonialKeys.all });
      void queryClient.invalidateQueries({ queryKey: publicTestimonialKeys.all });
    },
  });
}

export function useDeleteTestimonial() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteTestimonial(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminTestimonialKeys.all });
      void queryClient.invalidateQueries({ queryKey: publicTestimonialKeys.all });
    },
  });
}
