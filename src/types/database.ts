export type TestimonialStatus = 'pending' | 'approved' | 'rejected';

export type UserRole = 'admin' | 'viewer';

export interface Profile {
  id: string;
  full_name: string;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface PublicTestimonial {
  id: string;
  client_name: string;
  company_name: string | null;
  project_name: string;
  rating: number;
  message: string;
  submitted_at: string;
}

export interface Testimonial extends PublicTestimonial {
  publication_consent: boolean;
  status: TestimonialStatus;
  updated_at: string;
  reviewed_at: string | null;
  reviewed_by: string | null;
}

export interface AuditLog {
  id: string;
  actor_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string;
  old_values: Record<string, unknown> | null;
  new_values: Record<string, unknown> | null;
  created_at: string;
}

export interface PublicTestimonialStats {
  total_approved: number;
  average_rating: number;
  distinct_projects: number;
}

export interface AdminTestimonialStats {
  total_count: number;
  pending_count: number;
  approved_count: number;
  rejected_count: number;
  average_rating: number;
}
