import fs from 'node:fs';
import path from 'node:path';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Testimonial } from '@/types/database';

const mockUseAuth = vi.fn();
vi.mock('@/features/auth/context/authContextStore', () => ({
  useAuth: () => mockUseAuth(),
}));

const mockListAdmin = vi.fn();
const mockUpdateStatus = vi.fn();
const mockEdit = vi.fn();
const mockDelete = vi.fn();
const mockAuditForEntity = vi.fn();

vi.mock('@/features/testimonials/services/adminTestimonialsService', () => ({
  listAdminTestimonials: (...args: unknown[]) => mockListAdmin(...args),
  updateTestimonialStatus: (...args: unknown[]) => mockUpdateStatus(...args),
  editTestimonial: (...args: unknown[]) => mockEdit(...args),
  deleteTestimonial: (...args: unknown[]) => mockDelete(...args),
  listAuditLogsForTestimonial: (...args: unknown[]) =>
    mockAuditForEntity(...args),
  getAdminStats: vi.fn(),
  listRecentAuditLogs: vi.fn(),
  updateAdminProfileName: vi.fn(),
  updateAdminPassword: vi.fn(),
}));

import { ProtectedAdminRoute } from '@/features/auth/components/ProtectedAdminRoute';
import { ToastProvider } from '@/app/providers/ToastProvider';
import { AdminTestimonialsPage } from '@/pages/admin/AdminTestimonialsPage';

const sampleTestimonial: Testimonial = {
  id: '22222222-2222-2222-2222-222222222222',
  client_name: 'David Kim',
  company_name: 'Kestrel AI',
  project_name: 'Docs Hub',
  rating: 5,
  message: 'Fast, clean execution and thoughtful UX polish throughout.',
  publication_consent: true,
  status: 'pending',
  submitted_at: '2026-11-25T12:00:00Z',
  updated_at: '2026-11-25T12:00:00Z',
  reviewed_at: null,
  reviewed_by: null,
};

function renderAdminManagement() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <MemoryRouter initialEntries={['/admin/testimonials']}>
          <Routes>
            <Route path="/admin/login" element={<div>Login Screen</div>} />
            <Route element={<ProtectedAdminRoute />}>
              <Route
                path="/admin/testimonials"
                element={<AdminTestimonialsPage />}
              />
            </Route>
          </Routes>
        </MemoryRouter>
      </ToastProvider>
    </QueryClientProvider>,
  );
}

describe('Admin authorization & testimonial management', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAuditForEntity.mockResolvedValue([
      {
        id: '33333333-3333-3333-3333-333333333333',
        actor_id: null,
        action: 'submitted',
        entity_type: 'testimonial',
        entity_id: sampleTestimonial.id,
        old_values: null,
        new_values: {},
        created_at: '2026-11-25T12:00:00Z',
      },
    ]);
  });

  it('redirects unauthenticated or non-admin users away from admin routes', () => {
    mockUseAuth.mockReturnValue({
      isAdmin: false,
      isLoading: false,
      user: null,
      profile: null,
    });

    renderAdminManagement();
    expect(screen.getByText('Login Screen')).toBeInTheDocument();
  });

  it('allows an authenticated admin to approve, reject, edit, delete, and inspect audit logs', async () => {
    const user = userEvent.setup();
    mockUseAuth.mockReturnValue({
      isAdmin: true,
      isLoading: false,
      user: { id: 'admin-1', email: 'admin@example.com' },
      profile: { id: 'admin-1', full_name: 'Admin', role: 'admin' },
    });

    mockListAdmin.mockResolvedValue({
      items: [sampleTestimonial],
      totalCount: 1,
      page: 1,
      pageSize: 10,
      totalPages: 1,
    });

    mockUpdateStatus.mockResolvedValue({
      ...sampleTestimonial,
      status: 'approved',
    });
    mockEdit.mockResolvedValue({
      ...sampleTestimonial,
      project_name: 'Docs Hub v2',
    });
    mockDelete.mockResolvedValue(undefined);

    renderAdminManagement();

    expect(await screen.findByText('David Kim')).toBeInTheDocument();

    // Approve flow
    await user.click(screen.getByRole('button', { name: /approve david kim/i }));
    await user.click(screen.getByRole('button', { name: /approve & publish/i }));
    await waitFor(() => {
      expect(mockUpdateStatus).toHaveBeenCalledWith(
        sampleTestimonial.id,
        'approved',
      );
    });

    // Reject flow
    await user.click(screen.getByRole('button', { name: /reject david kim/i }));
    await user.click(screen.getByRole('button', { name: /^reject$/i }));
    await waitFor(() => {
      expect(mockUpdateStatus).toHaveBeenCalledWith(
        sampleTestimonial.id,
        'rejected',
      );
    });

    // Move approved testimonial back to pending flow
    mockListAdmin.mockResolvedValue({
      items: [{ ...sampleTestimonial, status: 'approved' }],
      totalCount: 1,
      page: 1,
      pageSize: 10,
      totalPages: 1,
    });
    await user.click(screen.getByRole('button', { name: /edit david kim/i }));
    await user.click(screen.getByRole('button', { name: /save changes/i }));
    await waitFor(() => {
      expect(mockEdit).toHaveBeenCalled();
    });
    await user.click(
      await screen.findByRole('button', { name: /move david kim to pending/i }),
    );
    await user.click(screen.getByRole('button', { name: /move to pending/i }));
    await waitFor(() => {
      expect(mockUpdateStatus).toHaveBeenCalledWith(
        sampleTestimonial.id,
        'pending',
      );
    });

    // Edit flow
    await user.click(screen.getByRole('button', { name: /edit david kim/i }));
    const projectInput = screen.getByLabelText(/project name/i);
    await user.clear(projectInput);
    await user.type(projectInput, 'Docs Hub v2');
    await user.click(screen.getByRole('button', { name: /save changes/i }));
    await waitFor(() => {
      expect(mockEdit).toHaveBeenCalledWith(
        sampleTestimonial.id,
        expect.objectContaining({ project_name: 'Docs Hub v2' }),
      );
    });

    // View details + audit log flow
    await user.click(screen.getByRole('button', { name: /view david kim/i }));
    expect(await screen.findByText('Audit History')).toBeInTheDocument();
    expect(await screen.findByText('submitted')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /close modal/i }));

    // Delete flow
    await user.click(screen.getByRole('button', { name: /delete david kim/i }));
    await user.click(screen.getByRole('button', { name: /delete permanently/i }));
    await waitFor(() => {
      expect(mockDelete).toHaveBeenCalledWith(sampleTestimonial.id);
    });
  });
});

describe('Security architecture invariants', () => {
  it('never references service_role key inside frontend src/', () => {
    const srcDir = path.resolve(process.cwd(), 'src');
    const files: string[] = [];

    function walk(dir: string) {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (entry.isFile() && /\.(ts|tsx)$/.test(entry.name)) {
          files.push(full);
        }
      }
    }
    walk(srcDir);

    for (const file of files) {
      const content = fs.readFileSync(file, 'utf8');
      expect(content).not.toMatch(/SERVICE_ROLE/i);
    }
  });

  it('enforces RLS, admin checks, role-escalation guards, and audit triggers in supabase/testimonials.sql', () => {
    const sqlPath = path.resolve(process.cwd(), 'supabase', 'testimonials.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');

    expect(sql).toContain('ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY');
    expect(sql).toContain('ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY');
    expect(sql).toContain('ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY');
    expect(sql).toContain(
      'ALTER TABLE public.submission_rate_limits ENABLE ROW LEVEL SECURITY',
    );
    expect(sql).toContain('public.is_admin()');
    expect(sql).toContain('guard_profile_role_update');
    expect(sql).toContain('log_testimonial_audit');
    expect(sql).toContain("USING (status = 'approved')");
    expect(sql).toContain(
      'GRANT SELECT (id, client_name, company_name, project_name, rating, message, status, submitted_at)',
    );
    expect(sql).toContain('TO anon, authenticated');
  });

  it('enforces server-side pending status, honeypot, rate limiting, and CORS preflight in Edge Function', () => {
    const fnPath = path.resolve(
      process.cwd(),
      'supabase',
      'functions',
      'submit-testimonial',
      'index.ts',
    );
    const fnCode = fs.readFileSync(fnPath, 'utf8');

    expect(fnCode).toContain("status: 'pending'");
    expect(fnCode).toContain('MAX_SUBMISSIONS_PER_IP');
    expect(fnCode).toContain('data.website');
    expect(fnCode).toContain('submissionSchema');
    expect(fnCode).toContain('https://testimonials-phi-seven.vercel.app');
    expect(fnCode).toContain("req.method === 'OPTIONS'");
    expect(fnCode).toContain('status: 204');
    expect(fnCode).toContain('Access-Control-Allow-Origin');
    expect(fnCode).toContain('Access-Control-Allow-Headers');
    expect(fnCode).toContain('Access-Control-Allow-Methods');
  });
});
