import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  MessageSquareQuote,
  Pencil,
  SearchX,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import {
  SelectDropdown,
  type DropdownOption,
} from '@/components/ui/SelectDropdown';
import { TestimonialCardSkeleton } from '@/components/ui/Skeleton';
import { EmptyState, ErrorState } from '@/components/ui/StateDisplay';
import { PublicTestimonialCard } from '@/features/testimonials/components/PublicTestimonialCard';
import { usePublicTestimonialsList } from '@/features/testimonials/hooks/usePublicTestimonials';
import type { PublicSortOption } from '@/features/testimonials/services/publicTestimonialsService';

const RATING_OPTIONS: readonly DropdownOption[] = [
  { value: 'all', label: 'All ratings' },
  { value: '5', label: '5 stars' },
  { value: '4', label: '4 stars' },
  { value: '3', label: '3 stars' },
  { value: '2', label: '2 stars' },
  { value: '1', label: '1 star' },
];

const SORT_OPTIONS: readonly DropdownOption<PublicSortOption>[] = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'highest', label: 'Highest rated' },
];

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

  const handleSortChange = (nextSort: PublicSortOption) => {
    setPage(1);
    setSortBy(nextSort);
  };

  return (
    <section className="py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col gap-6 border-b border-white/10 pb-8 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              What Clients Say
            </h1>
            <p className="mt-2 text-sm text-[#9CA3AF] sm:text-base">
              Honest feedback from people I&apos;ve worked with.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <SelectDropdown
              ariaLabel="Filter by rating"
              value={ratingFilter === null ? 'all' : String(ratingFilter)}
              onChange={handleRatingChange}
              options={RATING_OPTIONS}
            />

            <SelectDropdown
              ariaLabel="Sort testimonials"
              value={sortBy}
              onChange={handleSortChange}
              options={SORT_OPTIONS}
            />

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
            <ErrorState
              title="Unable to Load Testimonials"
              message="We could not retrieve client reviews right now. Please check your connection and try again."
              onRetry={() => query.refetch()}
              className="bg-white"
            />
          ) : items.length === 0 ? (
            ratingFilter !== null ? (
              <EmptyState
                icon={<SearchX className="h-5 w-5" />}
                title="No Results Found"
                description="Try changing your search or filters."
                action={
                  <>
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
                    <Link to="/review">
                      <Button variant="dark" size="sm">
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        Share a Review
                      </Button>
                    </Link>
                  </>
                }
              />
            ) : (
              <EmptyState
                icon={<MessageSquareQuote className="h-5 w-5" />}
                title="No Reviews Yet"
                description="Be the first to share your experience."
                action={
                  <Link to="/review">
                    <Button variant="dark" size="sm">
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      Share a Review
                    </Button>
                  </Link>
                }
              />
            )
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
                  className="mt-10 flex items-center justify-between border-t border-white/10 pt-6"
                >
                  <p className="text-xs text-[#A1A1AA] sm:text-sm">
                    Page <span className="font-medium text-white">{page}</span> of{' '}
                    <span className="font-medium text-white">{totalPages}</span>
                    {typeof data?.totalCount === 'number' && (
                      <span> · {data.totalCount} total</span>
                    )}
                  </p>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="dark-outline"
                      size="sm"
                      disabled={page <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                    >
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                      Previous
                    </Button>
                    <Button
                      variant="dark-outline"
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
