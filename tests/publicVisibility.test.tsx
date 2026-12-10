import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const selectMock = vi.fn();
const eqMock = vi.fn();
const orderMock = vi.fn();
const rangeMock = vi.fn();

const mockClient = {
  from: vi.fn(() => ({
    select: selectMock,
  })),
};

selectMock.mockImplementation(() => ({
  eq: eqMock,
}));

eqMock.mockImplementation(() => ({
  order: orderMock,
  eq: eqMock,
}));

orderMock.mockImplementation(() => ({
  range: rangeMock,
  order: orderMock,
}));

vi.mock('@/lib/supabase/client', () => ({
  isSupabaseConfigured: true,
  supabaseConfig: {
    url: 'https://example.supabase.co',
    publishableKey: 'sb_publishable_test_key',
  },
  getSupabaseClient: () => mockClient,
}));

import { TestimonialsPage } from '@/pages/public/TestimonialsPage';

describe('Public testimonials visibility', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('queries only approved testimonials and excludes internal admin columns', async () => {
    rangeMock.mockResolvedValue({
      data: [
        {
          id: '11111111-1111-1111-1111-111111111111',
          client_name: 'Nadia Patel',
          company_name: 'Solstice Health',
          project_name: 'Patient Portal',
          rating: 5,
          message: 'Clear architecture, accessible UI, and zero regressions at launch.',
          submitted_at: '2026-11-20T10:00:00Z',
        },
      ],
      count: 1,
      error: null,
    });

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>
          <TestimonialsPage />
        </MemoryRouter>
      </QueryClientProvider>,
    );

    await waitFor(() => {
      expect(screen.getByText('Nadia Patel')).toBeInTheDocument();
    });

    expect(mockClient.from).toHaveBeenCalledWith('testimonials');
    const selectedCols = selectMock.mock.calls[0]?.[0] as string;
    expect(selectedCols).not.toContain('reviewed_by');
    expect(selectedCols).not.toContain('reviewed_at');
    expect(selectedCols).not.toContain('publication_consent');
    expect(eqMock).toHaveBeenCalledWith('status', 'approved');
  });

  it('renders an empty state when no approved testimonials exist', async () => {
    rangeMock.mockResolvedValue({
      data: [],
      count: 0,
      error: null,
    });

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>
          <TestimonialsPage />
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(
      await screen.findByText(/no reviews yet/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/be the first to share your experience\./i),
    ).toBeInTheDocument();
  });
});
