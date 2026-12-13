import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mockUseAuth = vi.fn();
vi.mock('@/features/auth/context/authContextStore', () => ({
  useAuth: () => mockUseAuth(),
}));

vi.mock('@/features/testimonials/services/publicTestimonialsService', () => ({
  getPublicStats: vi.fn().mockResolvedValue({
    total_approved: 1,
    average_rating: 5,
    distinct_projects: 1,
  }),
  getFeaturedTestimonials: vi.fn().mockResolvedValue([
    {
      id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
      client_name: 'Elena Rostova',
      company_name: 'Northwind Studio',
      project_name: 'Brand Portal',
      rating: 5,
      message: 'Delivered fast with crisp attention to detail.',
      submitted_at: '2026-12-01T10:00:00Z',
    },
  ]),
  listPublicTestimonials: vi.fn(),
  submitTestimonial: vi.fn(),
}));

import { PublicLayout } from '@/components/layout/PublicLayout';
import { HomePage } from '@/pages/public/HomePage';
import { AdminLoginPage } from '@/pages/admin/AdminLoginPage';

describe('Public UI redesign', () => {
  it('renders clean header navigation, centered hero, and approved testimonial cards', async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={['/']}>
          <Routes>
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
            </Route>
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(
      screen.getByText('Client Testimonials'),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /what clients say about working with us/i }),
    ).toBeInTheDocument();
    const logos = screen.getAllByRole('img', { name: 'Capzlock' });
    expect(logos.length).toBeGreaterThanOrEqual(2);
    for (const logo of logos) {
      expect(logo).toHaveAttribute('src', '/assets/capzlock-logo.png');
    }
    expect(screen.queryByText(/vouchstudio/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/crimpston/i)).not.toBeInTheDocument();
    expect(
      screen.getByText(/real feedback from business owners, founders, and teams we've worked with\./i),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /share your experience/i }),
    ).toBeInTheDocument();
    expect(
      screen.getAllByRole('button', { name: /share a review/i }).length,
    ).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/worked with us\?/i)).toBeInTheDocument();

    expect(await screen.findByText('Elena Rostova')).toBeInTheDocument();
    expect(screen.getByText('ER')).toBeInTheDocument();
    expect(
      screen.getByText(/Northwind Studio · Brand Portal/i),
    ).toBeInTheDocument();
  });
});

describe('AdminLoginPage authentication UI', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('supports show/hide password toggle and displays sign-in error on invalid credentials', async () => {
    const user = userEvent.setup();
    const signInMock = vi
      .fn()
      .mockRejectedValue(new Error('Invalid login credentials'));

    mockUseAuth.mockReturnValue({
      isAdmin: false,
      isLoading: false,
      signIn: signInMock,
      authError: null,
    });

    render(
      <MemoryRouter initialEntries={['/admin/login']}>
        <Routes>
          <Route path="/admin/login" element={<AdminLoginPage />} />
        </Routes>
      </MemoryRouter>,
    );

    const passwordInput = screen.getByLabelText(/password/i, {
      selector: 'input',
    });
    expect(passwordInput).toHaveAttribute('type', 'password');

    await user.click(screen.getByRole('button', { name: /show password/i }));
    expect(passwordInput).toHaveAttribute('type', 'text');

    await user.click(screen.getByRole('button', { name: /hide password/i }));
    expect(passwordInput).toHaveAttribute('type', 'password');

    await user.type(
      screen.getByLabelText(/email address/i),
      'admin@example.com',
    );
    await user.type(passwordInput, 'wrong-password');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(signInMock).toHaveBeenCalledWith(
        'admin@example.com',
        'wrong-password',
      );
    });
    expect(
      await screen.findByText(/invalid login credentials/i),
    ).toBeInTheDocument();
  });

  it('redirects authenticated admins directly to /admin', () => {
    mockUseAuth.mockReturnValue({
      isAdmin: true,
      isLoading: false,
      signIn: vi.fn(),
      authError: null,
    });

    render(
      <MemoryRouter initialEntries={['/admin/login']}>
        <Routes>
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/admin" element={<div>Admin Dashboard View</div>} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText('Admin Dashboard View')).toBeInTheDocument();
  });
});
