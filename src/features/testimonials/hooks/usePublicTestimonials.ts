import { useMutation, useQuery } from '@tanstack/react-query';
import {
  getFeaturedTestimonials,
  getPublicStats,
  listPublicTestimonials,
  submitTestimonial,
  type PublicTestimonialsQuery,
} from '../services/publicTestimonialsService';

export const publicTestimonialKeys = {
  all: ['public-testimonials'] as const,
  stats: () => [...publicTestimonialKeys.all, 'stats'] as const,
  featured: () => [...publicTestimonialKeys.all, 'featured'] as const,
  list: (params: PublicTestimonialsQuery) =>
    [...publicTestimonialKeys.all, 'list', params] as const,
};

export function usePublicStats() {
  return useQuery({
    queryKey: publicTestimonialKeys.stats(),
    queryFn: getPublicStats,
    staleTime: 10_000,
  });
}

export function useFeaturedTestimonials() {
  return useQuery({
    queryKey: publicTestimonialKeys.featured(),
    queryFn: () => getFeaturedTestimonials(),
    staleTime: 10_000,
  });
}

export function usePublicTestimonialsList(params: PublicTestimonialsQuery) {
  return useQuery({
    queryKey: publicTestimonialKeys.list(params),
    queryFn: () => listPublicTestimonials(params),
    staleTime: 10_000,
  });
}

export function useSubmitTestimonial() {
  return useMutation({
    mutationFn: submitTestimonial,
  });
}
