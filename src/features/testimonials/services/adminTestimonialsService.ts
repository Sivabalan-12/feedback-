import { getSupabaseClient } from '@/lib/supabase/client';
import { APP_CONFIG } from '@/lib/constants/config';
import { sanitizeText } from '@/lib/utils/format';
import type {
  AdminTestimonialStats,
  AuditLog,
  Testimonial,
  TestimonialStatus,
} from '@/types/database';
import type { AdminTestimonialEditInput } from '../schemas/testimonialSchema';

export type AdminSortOrder = 'newest' | 'oldest';

export interface AdminTestimonialsFilter {
  page: number;
  pageSize?: number;
  status?: TestimonialStatus | 'all';
  rating?: number | null;
  search?: string;
  sortBy?: AdminSortOrder;
}

export interface PaginatedAdminTestimonials {
  items: Testimonial[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

function escapePostgrestFilter(value: string): string {
  return value.replace(/[%_,().]/g, (ch) => `\\${ch}`);
}

export async function getAdminStats(): Promise<AdminTestimonialStats> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.rpc('get_admin_testimonial_stats');

  if (error) {
    throw new Error('Failed to load dashboard statistics.');
  }

  const row = Array.isArray(data) ? data[0] : data;
  return {
    total_count: Number(row?.total_count ?? 0),
    pending_count: Number(row?.pending_count ?? 0),
    approved_count: Number(row?.approved_count ?? 0),
    rejected_count: Number(row?.rejected_count ?? 0),
    average_rating: Number(row?.average_rating ?? 0),
  };
}

export async function listAdminTestimonials({
  page,
  pageSize = APP_CONFIG.adminPageSize,
  status = 'all',
  rating = null,
  search = '',
  sortBy = 'newest',
}: AdminTestimonialsFilter): Promise<PaginatedAdminTestimonials> {
  const supabase = getSupabaseClient();
  const safePage = Math.max(1, page);
  const from = (safePage - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = supabase
    .from('testimonials')
    .select(
      'id, client_name, company_name, project_name, rating, message, publication_consent, status, submitted_at, updated_at, reviewed_at, reviewed_by',
      { count: 'exact' },
    );

  if (status !== 'all') {
    query = query.eq('status', status);
  }

  if (rating !== null && rating >= 1 && rating <= 5) {
    query = query.eq('rating', rating);
  }

  const trimmedSearch = search.trim();
  if (trimmedSearch.length > 0) {
    const escaped = escapePostgrestFilter(trimmedSearch);
    query = query.or(
      `client_name.ilike.%${escaped}%,project_name.ilike.%${escaped}%,company_name.ilike.%${escaped}%`,
    );
  }

  query = query.order('submitted_at', { ascending: sortBy === 'oldest' });

  const { data, error, count } = await query.range(from, to);

  if (error) {
    throw new Error('Failed to load testimonials.');
  }

  const totalCount = count ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

  return {
    items: (data ?? []) as Testimonial[],
    totalCount,
    page: safePage,
    pageSize,
    totalPages,
  };
}

export async function updateTestimonialStatus(
  id: string,
  status: TestimonialStatus,
): Promise<Testimonial> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('testimonials')
    .update({ status })
    .eq('id', id)
    .select()
    .single();

  if (error || !data) {
    throw new Error(`Failed to update testimonial status to ${status}.`);
  }

  return data as Testimonial;
}

export async function editTestimonial(
  id: string,
  input: AdminTestimonialEditInput,
): Promise<Testimonial> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('testimonials')
    .update({
      client_name: sanitizeText(input.client_name),
      company_name: input.company_name
        ? sanitizeText(input.company_name) || null
        : null,
      project_name: sanitizeText(input.project_name),
      rating: input.rating,
      message: sanitizeText(input.message),
    })
    .eq('id', id)
    .select()
    .single();

  if (error || !data) {
    throw new Error('Failed to update testimonial details.');
  }

  return data as Testimonial;
}

export async function deleteTestimonial(id: string): Promise<void> {
  const supabase = getSupabaseClient();
  const { error } = await supabase.from('testimonials').delete().eq('id', id);

  if (error) {
    throw new Error('Failed to delete testimonial.');
  }
}

export async function listAuditLogsForTestimonial(
  testimonialId: string,
): Promise<AuditLog[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('audit_logs')
    .select('id, actor_id, action, entity_type, entity_id, old_values, new_values, created_at')
    .eq('entity_type', 'testimonial')
    .eq('entity_id', testimonialId)
    .order('created_at', { ascending: false })
    .limit(25);

  if (error) {
    throw new Error('Failed to load audit history.');
  }

  return (data ?? []) as AuditLog[];
}

export async function listRecentAuditLogs(limit = 20): Promise<AuditLog[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('audit_logs')
    .select('id, actor_id, action, entity_type, entity_id, old_values, new_values, created_at')
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) {
    throw new Error('Failed to load audit logs.');
  }

  return (data ?? []) as AuditLog[];
}

export async function updateAdminProfileName(
  userId: string,
  fullName: string,
): Promise<void> {
  const supabase = getSupabaseClient();
  const { error } = await supabase
    .from('profiles')
    .update({ full_name: sanitizeText(fullName) })
    .eq('id', userId);

  if (error) {
    throw new Error('Failed to update profile name.');
  }
}

export async function updateAdminPassword(newPassword: string): Promise<void> {
  const supabase = getSupabaseClient();
  const { error } = await supabase.auth.updateUser({
    password: newPassword,
  });

  if (error) {
    throw new Error(error.message || 'Failed to update password.');
  }
}
