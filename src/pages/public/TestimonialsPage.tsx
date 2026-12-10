import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Pencil } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { TestimonialCardSkeleton } from '@/components/ui/Skeleton';
import { PublicTestimonialCard } from '@/features/testimonials/components/PublicTestimonialCard';
import { usePublicTestimonialsList } from '@/features/testimonials/hooks/usePublicTestimonials';
import type { PublicSortOption } from '@/features/testimonials/services/publicTestimonialsService';

export function TestimonialsPage() {
  const [page, setPage] = useState(1);
  const [ratingFilter, setRatingFilter] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState<PublicSortOption>('newest');

  const query = usePublicTestimonialsList({
    page,
    ratingFilter,
    sortBy,
  });

  const data = query.data;
  const items = data?.items ?? [];
  const totalPages = data?.totalPages ?? 1;

  const handleRatingChange = (nextRating: string) => {
    setPage(1);
    setRatingFilter(nextRating === 'all' ? null : Number(nextRating));
  };

  const handleSortChange = (nextSort: string) => {
    setPage(1);
    setSortBy(nextSort as PublicSortOption);
  };

  return (
    <section className="bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col gap-6 border-b border-[#E5EAF2] pb-8 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-[#101828] sm:text-4xl">
              What Clients Say
            </h1>
            <p className="mt-2 text-sm text-[#667085] sm:text-base">
              Honest feedback from people I&apos;ve worked with.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div>
              <label htmlFor="rating-filter" className="sr-only">
                Filter by rating
              </label>
              <select
                id="rating-filter"
                value={ratingFilter === null ? 'all' : String(ratingFilter)}
                onChange={(e) => handleRatingChange(e.target.value)}
                className="h-10 rounded-lg border border-[#E5EAF2] bg-white px-3 text-sm text-[#101828]"
              >
                <option value="all">All ratings</option>
                <option value="5">5 stars</option>
                <option value="4">4 stars</option>
                <option value="3">3 stars</option>
                <option value="2">2 stars</option>
                <option value="1">1 star</option>
              </select>
            </div>

            <div>
              <label htmlFor="sort-order" className="sr-only">
                Sort testimonials
              </label>
              <select
                id="sort-order"
                value={sortBy}
                onChange={(e) => handleSortChange(e.target.value)}
                className="h-10 rounded-lg border border-[#E5EAF2] bg-white px-3 text-sm text-[#101828]"
              >
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
                <option value="highest">Highest rated</option>
              </select>
            </div>

            <Link to="/review">
              <Button size="md">
                <Pencil className="h-4 w-4" aria-hidden="true" />
                Share a Review
              </Button>
            </Link>
          </div>
        </div>

        {/* Content */}
        <div className="mt-8">
          {query.isLoading ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <TestimonialCardSkeleton key={idx} />
              ))}
            </div>
          ) : query.isError ? (
            <Card className="p-10 text-center">
              <p className="text-sm font-medium text-[#DC2626]">
                Failed to load testimonials. Please try again.
              </p>
              <Button
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={() => query.refetch()}
              >
                Retry
              </Button>
            </Card>
          ) : items.length === 0 ? (
            <Card className="bg-[#F5F8FF]/50 p-12 text-center">
              <p className="text-base font-semibold text-[#101828]">
                {ratingFilter !== null
                  ? 'No testimonials match this filter'
                  : 'No published testimonials yet'}
              </p>
              <p className="mt-1.5 text-sm text-[#667085]">
                {ratingFilter !== null
                  ? 'Try clearing the rating filter to view all approved testimonials.'
                  : 'Approved client feedback will appear here once published.'}
              </p>
              <div className="mt-5 flex justify-center gap-3">
                {ratingFilter !== null && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setRatingFilter(null);
                      setPage(1);
                    }}
                  >
                    Show all ratings
                  </Button>
                )}
                <Link to="/review">
                  <Button size="sm">Leave a Review</Button>
                </Link>
              </div>
            </Card>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {items.map((testimonial) => (
                  <PublicTestimonialCard
                    key={testimonial.id}
                    testimonial={testimonial}
                  />
                ))}
              </div>

              {totalPages > 1 && (
                <nav
                  aria-label="Testimonials pagination"
                  className="mt-10 flex items-center justify-between border-t border-[#E5EAF2] pt-6"
                >
                  <p className="text-xs text-[#667085] sm:text-sm">
                    Page <span className="font-medium text-[#101828]">{page}</span> of{' '}
                    <span className="font-medium text-[#101828]">{totalPages}</span>
                    {typeof data?.totalCount === 'number' && (
                      <span> · {data.totalCount} total</span>
                    )}
                  </p>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                    >
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page >= totalPages}
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    >
                      Next
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </div>
                </nav>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
