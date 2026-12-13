import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Briefcase,
  MessageSquareQuote,
  Pencil,
  Star,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Skeleton, TestimonialCardSkeleton } from '@/components/ui/Skeleton';
import { EmptyState, ErrorState } from '@/components/ui/StateDisplay';
import { PublicTestimonialCard } from '@/features/testimonials/components/PublicTestimonialCard';
import {
  useFeaturedTestimonials,
  usePublicStats,
} from '@/features/testimonials/hooks/usePublicTestimonials';

export function HomePage() {
  const statsQuery = usePublicStats();
  const featuredQuery = useFeaturedTestimonials();

  const stats = statsQuery.data;
  const featured = featuredQuery.data ?? [];

  return (
    <div>
      {/* Hero Section */}
      <section className="border-b border-white/10">
        <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6 sm:py-24 lg:px-8">
          <span className="inline-flex items-center rounded-full border border-white/15 bg-white/5 px-3.5 py-1 text-xs font-semibold tracking-wide text-[#3B82F6]">
            Client Testimonials
          </span>

          <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-white sm:text-5xl sm:leading-[1.12]">
            What Clients Say
            <span className="block">About Working With Us</span>
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-[#A1A1AA] sm:text-lg">
            Real feedback from business owners, founders, and teams we&apos;ve
            worked with.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link to="/review">
              <Button size="lg" className="px-6">
                <Pencil className="h-4 w-4" aria-hidden="true" />
                Share Your Experience
              </Button>
            </Link>
            <Link to="/testimonials">
              <Button variant="dark-outline" size="lg" className="px-6">
                View Testimonials
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Recent Client Feedback */}
      <section aria-labelledby="featured-heading">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2
                id="featured-heading"
                className="text-2xl font-bold tracking-tight text-white"
              >
                Recent Client Feedback
              </h2>
              <p className="mt-1 text-sm text-[#A1A1AA]">
                Verified, admin-approved experiences from completed projects.
              </p>
            </div>
            <Link
              to="/testimonials"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3B82F6] hover:text-[#60A5FA]"
            >
              View all testimonials
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8">
            {featuredQuery.isLoading ? (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                <TestimonialCardSkeleton />
                <TestimonialCardSkeleton />
                <TestimonialCardSkeleton />
              </div>
            ) : featuredQuery.isError ? (
              <ErrorState
                title="Unable to Load Testimonials"
                message="We could not load featured testimonials right now. Please try again."
                onRetry={() => featuredQuery.refetch()}
                className="bg-white"
              />
            ) : featured.length === 0 ? (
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
            ) : (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {featured.map((item) => (
                  <PublicTestimonialCard key={item.id} testimonial={item} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Real Database Statistics Section */}
      <section
        aria-labelledby="trust-heading"
        className="border-t border-white/10"
      >
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
          <h2 id="trust-heading" className="sr-only">
            Published testimonial statistics
          </h2>

          {statsQuery.isError ? (
            <ErrorState
              compact
              title="Unable to Load Statistics"
              message="We could not load live testimonial statistics right now."
              onRetry={() => statsQuery.refetch()}
              className="bg-white"
            />
          ) : (
            <div className="grid gap-5 sm:grid-cols-3">
              <Card className="p-6">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wide text-[#667085]">
                    Published Testimonials
                  </span>
                  <MessageSquareQuote
                    className="h-5 w-5 text-[#3B82F6]"
                    aria-hidden="true"
                  />
                </div>
                <div className="mt-3">
                  {statsQuery.isLoading ? (
                    <Skeleton className="h-9 w-20" />
                  ) : (
                    <p className="text-3xl font-bold tracking-tight text-[#111827] tabular-nums">
                      {stats?.total_approved ?? 0}
                    </p>
                  )}
                </div>
                <p className="mt-1.5 text-xs text-[#667085]">
                  Approved and publicly shared by clients
                </p>
              </Card>

              <Card className="p-6">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wide text-[#667085]">
                    Average Rating
                  </span>
                  <Star className="h-5 w-5 text-[#F5A623]" aria-hidden="true" />
                </div>
                <div className="mt-3">
                  {statsQuery.isLoading ? (
                    <Skeleton className="h-9 w-24" />
                  ) : (
                    <p className="text-3xl font-bold tracking-tight text-[#111827] tabular-nums">
                      {stats && stats.total_approved > 0
                        ? `${stats.average_rating.toFixed(1)} / 5`
                        : '—'}
                    </p>
                  )}
                </div>
                <p className="mt-1.5 text-xs text-[#667085]">
                  Calculated across all published reviews
                </p>
              </Card>

              <Card className="p-6">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wide text-[#667085]">
                    Projects Reviewed
                  </span>
                  <Briefcase
                    className="h-5 w-5 text-[#111827]"
                    aria-hidden="true"
                  />
                </div>
                <div className="mt-3">
                  {statsQuery.isLoading ? (
                    <Skeleton className="h-9 w-20" />
                  ) : (
                    <p className="text-3xl font-bold tracking-tight text-[#111827] tabular-nums">
                      {stats?.distinct_projects ?? 0}
                    </p>
                  )}
                </div>
                <p className="mt-1.5 text-xs text-[#667085]">
                  Distinct websites &amp; digital builds
                </p>
              </Card>
            </div>
          )}
        </div>
      </section>

      {/* Bottom Call-To-Action Section */}
      <section className="border-t border-white/10">
        <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Worked with us?
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm text-[#A1A1AA] sm:text-base">
            Share your experience and help others discover our work.
          </p>
          <div className="mt-7">
            <Link to="/review">
              <Button size="lg" className="px-6">
                <Pencil className="h-4 w-4" aria-hidden="true" />
                Share a Review
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
