import {
  getSupabaseClient,
  isSupabaseConfigured,
  supabaseConfig,
} from '@/lib/supabase/client';
import { APP_CONFIG } from '@/lib/constants/config';
import { sanitizeText } from '@/lib/utils/format';
import type {
  PublicTestimonial,
  PublicTestimonialStats,
} from '@/types/database';
import type { ReviewSubmissionInput } from '../schemas/testimonialSchema';

const PUBLIC_TESTIMONIAL_COLUMNS =
  'id, client_name, company_name, project_name, rating, message, submitted_at';

export type PublicSortOption = 'newest' | 'oldest' | 'highest';

export interface PublicTestimonialsQuery {
  page: number;
  pageSize?: number;
  ratingFilter?: number | null;
  sortBy?: PublicSortOption;
}

export interface PaginatedPublicTestimonials {
  items: PublicTestimonial[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export async function getPublicStats(): Promise<PublicTestimonialStats> {
  if (!isSupabaseConfigured) {
    return {
      total_approved: 0,
      average_rating: 0,
      distinct_projects: 0,
    };
  }

  const supabase = getSupabaseClient();
  const { data, error } = await supabase.rpc('get_public_testimonial_stats');

  if (error) {
    throw new Error('Failed to load testimonial statistics.');
  }

  const row = Array.isArray(data) ? data[0] : data;
  return {
    total_approved: Number(row?.total_approved ?? 0),
    average_rating: Number(row?.average_rating ?? 0),
    distinct_projects: Number(row?.distinct_projects ?? 0),
  };
}

export async function getFeaturedTestimonials(
  limit: number = APP_CONFIG.featuredCount,
): Promise<PublicTestimonial[]> {
  if (!isSupabaseConfigured) {
    return [];
  }

  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('testimonials')
    .select(PUBLIC_TESTIMONIAL_COLUMNS)
    .eq('status', 'approved')
    .order('submitted_at', { ascending: false })
    .limit(limit);

  if (error) {
    if (error.code === '42501') {
      throw new Error('Public testimonial read permissions are not configured.');
    }
    throw new Error('Failed to load featured testimonials.');
  }

  return (data ?? []) as PublicTestimonial[];
}

export async function listPublicTestimonials({
  page,
  pageSize = APP_CONFIG.publicPageSize,
  ratingFilter = null,
  sortBy = 'newest',
}: PublicTestimonialsQuery): Promise<PaginatedPublicTestimonials> {
  if (!isSupabaseConfigured) {
    return {
      items: [],
      totalCount: 0,
      page: 1,
      pageSize,
      totalPages: 1,
    };
  }

  const supabase = getSupabaseClient();
  const safePage = Math.max(1, page);
  const from = (safePage - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = supabase
    .from('testimonials')
    .select(PUBLIC_TESTIMONIAL_COLUMNS, { count: 'exact' })
    .eq('status', 'approved');

  if (ratingFilter !== null && ratingFilter >= 1 && ratingFilter <= 5) {
    query = query.eq('rating', ratingFilter);
  }

  if (sortBy === 'oldest') {
    query = query.order('submitted_at', { ascending: true });
  } else if (sortBy === 'highest') {
    query = query
      .order('rating', { ascending: false })
      .order('submitted_at', { ascending: false });
  } else {
    query = query.order('submitted_at', { ascending: false });
  }

  const { data, error, count } = await query.range(from, to);

  if (error) {
    if (error.code === '42501') {
      throw new Error('Public testimonial read permissions are not configured.');
    }
    throw new Error('Failed to load testimonials.');
  }

  const totalCount = count ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

  return {
    items: (data ?? []) as PublicTestimonial[],
    totalCount,
    page: safePage,
    pageSize,
    totalPages,
  };
}

export async function submitTestimonial(
  input: ReviewSubmissionInput,
): Promise<{ ok: true; message: string }> {
  if (!isSupabaseConfigured) {
    throw new Error(
      'Application backend is not configured. Please set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY.',
    );
  }

  const payload = {
    client_name: sanitizeText(input.client_name),
    company_name: input.company_name ? sanitizeText(input.company_name) : '',
    project_name: sanitizeText(input.project_name),
    rating: input.rating,
    message: sanitizeText(input.message),
    publication_consent: input.publication_consent,
    website: input.website ?? '',
  };

  const endpoint = `${supabaseConfig.url.replace(/\/$/, '')}/functions/v1/submit-testimonial`;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    apikey: supabaseConfig.publishableKey,
  };

  // New-format publishable keys (`sb_publishable_...`) must only be sent in `apikey`,
  // not as Bearer JWTs in `Authorization`.
  if (!supabaseConfig.publishableKey.startsWith('sb_publishable_')) {
    headers.Authorization = `Bearer ${supabaseConfig.publishableKey}`;
  }

  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    });
  } catch {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      throw new Error(
        'You appear to be offline. Please check your internet connection and try again.',
      );
    }
    throw new Error(
      'Unable to connect to the testimonial submission service (network or CORS policy error). Please try again shortly.',
    );
  }

  const body = (await response.json().catch(() => null)) as
    | { ok?: boolean; message?: string; error?: string; code?: string }
    | null;

  if (!response.ok || !body?.ok) {
    const serverMessage = body?.error || body?.message;

    if (response.status === 401) {
      throw new Error(
        'Unauthorized request to the testimonial service. Verify your Supabase publishable key and Edge Function JWT settings.',
      );
    }
    if (response.status === 403) {
      throw new Error(
        serverMessage || 'Submission blocked by origin or security policy.',
      );
    }
    if (response.status === 404) {
      throw new Error(
        'Testimonial submission service is not deployed yet (submit-testimonial not found).',
      );
    }
    if (response.status === 409) {
      throw new Error(
        serverMessage || 'This testimonial has already been submitted.',
      );
    }
    if (response.status === 429) {
      throw new Error(
        serverMessage || 'Too many submissions. Please try again later.',
      );
    }
    if (response.status >= 500) {
      throw new Error(
        serverMessage ||
          'Server error while saving your testimonial. Please try again later.',
      );
    }

    throw new Error(
      serverMessage || 'Could not submit your review. Please try again.',
    );
  }

  return {
    ok: true,
    message:
      body.message || 'Your testimonial has been submitted and is pending review.',
  };
}
