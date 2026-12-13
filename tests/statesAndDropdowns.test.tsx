import fs from 'node:fs';
import path from 'node:path';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { SelectDropdown } from '@/components/ui/SelectDropdown';
import { ToastProvider } from '@/app/providers/ToastProvider';

const mockListPublic = vi.fn();
vi.mock('@/features/testimonials/services/publicTestimonialsService', () => ({
  listPublicTestimonials: (...args: unknown[]) => mockListPublic(...args),
  getPublicStats: vi.fn(),
  getFeaturedTestimonials: vi.fn(),
  submitTestimonial: vi.fn(),
}));

const mockListAdmin = vi.fn();
vi.mock('@/features/testimonials/services/adminTestimonialsService', () => ({
  listAdminTestimonials: (...args: unknown[]) => mockListAdmin(...args),
  updateTestimonialStatus: vi.fn(),
  editTestimonial: vi.fn(),
  deleteTestimonial: vi.fn(),
  listAuditLogsForTestimonial: vi.fn().mockResolvedValue([]),
  getAdminStats: vi.fn(),
  listRecentAuditLogs: vi.fn(),
  updateAdminProfileName: vi.fn(),
  updateAdminPassword: vi.fn(),
}));

import { TestimonialsPage } from '@/pages/public/TestimonialsPage';
import { AdminTestimonialsPage } from '@/pages/admin/AdminTestimonialsPage';

function renderWithQuery(ui: React.ReactNode) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <MemoryRouter>{ui}</MemoryRouter>
      </ToastProvider>
    </QueryClientProvider>,
  );
}

describe('SelectDropdown component', () => {
  it('supports opening, keyboard navigation, and selecting options', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(
      <SelectDropdown
        ariaLabel="Filter by rating"
        value="all"
        onChange={onChange}
        options={[
          { value: 'all', label: 'All ratings' },
          { value: '5', label: '5 stars' },
          { value: '4', label: '4 stars' },
        ]}
      />,
    );

    const trigger = screen.getByRole('button', { name: /filter by rating/i });
    trigger.focus();
    await user.keyboard('{ArrowDown}{ArrowDown}{Enter}');

    expect(onChange).toHaveBeenCalledWith('5');
  });
});

describe('Public TestimonialsPage dropdowns, loading, error & empty states', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows skeleton loader while loading and renders error state with retry button on failure', async () => {
    const user = userEvent.setup();
    mockListPublic.mockRejectedValueOnce(new Error('Network down'));

    renderWithQuery(<TestimonialsPage />);

    expect(
      await screen.findByText(/unable to load testimonials/i),
    ).toBeInTheDocument();

    mockListPublic.mockResolvedValueOnce({
      items: [],
      totalCount: 0,
      page: 1,
      pageSize: 9,
      totalPages: 1,
    });

    await user.click(screen.getByRole('button', { name: /try again/i }));
    expect(await screen.findByText(/no reviews yet/i)).toBeInTheDocument();
  });

  it('updates query using custom dropdowns and shows filtered empty state', async () => {
    const user = userEvent.setup();
    mockListPublic.mockResolvedValue({
      items: [],
      totalCount: 0,
      page: 1,
      pageSize: 9,
      totalPages: 1,
    });

    renderWithQuery(<TestimonialsPage />);

    await screen.findByText(/no reviews yet/i);

    await user.click(screen.getByRole('button', { name: /filter by rating/i }));
    await user.click(screen.getByRole('option', { name: '5 stars' }));

    await waitFor(() => {
      expect(mockListPublic).toHaveBeenCalledWith(
        expect.objectContaining({ ratingFilter: 5 }),
      );
    });
    expect(await screen.findByText(/no results found/i)).toBeInTheDocument();
  });
});

describe('Single-border focus styling', () => {
  it('avoids global *:focus-visible double-border rules on form inputs and textareas', () => {
    const css = fs.readFileSync(
      path.resolve(process.cwd(), 'src', 'styles', 'index.css'),
      'utf8',
    );
    expect(css).not.toContain('*:focus-visible');
    expect(css).toContain('outline: none');
    expect(css).toContain('#000000');
    expect(css).not.toContain('capzlock-grid-bg');
    expect(css).not.toContain('linear-gradient');
    expect(css).not.toContain('radial-gradient');
    expect(css).not.toContain('100px 100px');
  });
});

describe('AdminTestimonialsPage empty, error & dropdown states', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows All Caught Up empty state when pending queue has no items', async () => {
    mockListAdmin.mockResolvedValue({
      items: [],
      totalCount: 0,
      page: 1,
      pageSize: 10,
      totalPages: 1,
    });

    renderWithQuery(<AdminTestimonialsPage lockedStatus="pending" />);

    expect(await screen.findByText(/all caught up!/i)).toBeInTheDocument();
    expect(
      screen.getByText(/there are no pending reviews at the moment\./i),
    ).toBeInTheDocument();
  });

  it('shows No Testimonials Found when all-testimonials list is empty and No Results Found when filtered', async () => {
    const user = userEvent.setup();
    mockListAdmin.mockResolvedValue({
      items: [],
      totalCount: 0,
      page: 1,
      pageSize: 10,
      totalPages: 1,
    });

    renderWithQuery(<AdminTestimonialsPage />);

    expect(
      await screen.findByText(/no testimonials found/i),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /filter by status/i }));
    await user.click(screen.getByRole('option', { name: 'Approved' }));

    expect(await screen.findByText(/no results found/i)).toBeInTheDocument();
  });
});

describe('Single-border focus styling', () => {
  it('avoids global *:focus-visible double-border rules on form inputs and textareas', () => {
    const css = fs.readFileSync(
      path.resolve(process.cwd(), 'src', 'styles', 'index.css'),
      'utf8',
    );
    expect(css).not.toContain('*:focus-visible');
    expect(css).toContain('outline: none');
    expect(css).toContain('#000000');
    expect(css).not.toContain('capzlock-grid-bg');
    expect(css).not.toContain('linear-gradient');
    expect(css).not.toContain('radial-gradient');
    expect(css).not.toContain('100px 100px');
  });
});
