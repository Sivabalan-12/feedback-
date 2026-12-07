import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/supabase/client', () => ({
  isSupabaseConfigured: true,
  supabaseConfig: {
    url: 'https://example.supabase.co',
    publishableKey: 'sb_publishable_test_key',
  },
  getSupabaseClient: vi.fn(),
}));

import { ReviewPage } from '@/pages/public/ReviewPage';
import { ReviewSuccessPage } from '@/pages/public/ReviewSuccessPage';

function renderReviewFlow() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/review']}>
        <Routes>
          <Route path="/review" element={<ReviewPage />} />
          <Route path="/review/success" element={<ReviewSuccessPage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('ReviewPage submission flow', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('shows validation errors when submitting an incomplete form', async () => {
    const user = userEvent.setup();
    renderReviewFlow();

    await user.click(screen.getByRole('button', { name: /submit testimonial/i }));

    expect(
      await screen.findByText(/please select a rating from 1 to 5 stars/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/please enter your full name/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/please confirm permission to publish/i),
    ).toBeInTheDocument();
  });

  it('submits a valid testimonial to the Edge Function and navigates to success page without exposing IDs', async () => {
    const user = userEvent.setup();
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          ok: true,
          message: 'Your testimonial has been submitted and is pending review.',
        }),
        { status: 201, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    renderReviewFlow();

    await user.click(screen.getByRole('radio', { name: /5 stars/i }));
    await user.type(screen.getByLabelText(/full name/i), 'Sarah Jenkins');
    await user.type(
      screen.getByLabelText(/company \/ business name/i),
      'BrightPeak',
    );
    await user.type(
      screen.getByLabelText(/project \/ website name/i),
      'BrightPeak Web App',
    );
    await user.type(
      screen.getByLabelText(/your testimonial/i),
      'The redesign elevated our conversion rate and launched right on time.',
    );
    await user.click(screen.getByRole('checkbox'));
    await user.click(screen.getByRole('button', { name: /submit testimonial/i }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /thank you!/i })).toBeInTheDocument();
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('https://example.supabase.co/functions/v1/submit-testimonial');
    const sentBody = JSON.parse(String(init?.body)) as Record<string, unknown>;
    expect(sentBody.rating).toBe(5);
    expect(sentBody.client_name).toBe('Sarah Jenkins');
    expect(sentBody.publication_consent).toBe(true);
    // Client never sends status
    expect(sentBody.status).toBeUndefined();
  });

  it('displays server rate-limit or duplicate error messages cleanly', async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({ error: 'Too many submissions. Please try again later.' }),
        { status: 429, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    renderReviewFlow();

    await user.click(screen.getByRole('radio', { name: /4 stars/i }));
    await user.type(screen.getByLabelText(/full name/i), 'Alex Rivera');
    await user.type(
      screen.getByLabelText(/project \/ website name/i),
      'Portfolio Site',
    );
    await user.type(
      screen.getByLabelText(/your testimonial/i),
      'Fast turnaround and clean responsive layout across mobile and desktop.',
    );
    await user.click(screen.getByRole('checkbox'));
    await user.click(screen.getByRole('button', { name: /submit testimonial/i }));

    expect(
      await screen.findByText(/too many submissions\. please try again later\./i),
    ).toBeInTheDocument();
  });
});
