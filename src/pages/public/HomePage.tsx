import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Briefcase,
  MessageSquareQuote,
  Star,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Skeleton, TestimonialCardSkeleton } from '@/components/ui/Skeleton';
import { HeroIllustration } from '@/features/testimonials/components/HeroIllustration';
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
      <section className="border-b border-[#E5EAF2] bg-white">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-12 lg:px-8 lg:py-24">
          <div className="space-y-6 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#E5EAF2] bg-[#F5F8FF] px-3 py-1 text-xs font-medium text-[#2563EB]">
              <Award className="h-3.5 w-3.5" aria-hidden="true" />
              Authentic Client Reviews
            </div>

            <h1 className="text-4xl font-bold tracking-tight text-[#101828] sm:text-5xl">
              Real Experiences. Honest Feedback.
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-[#667085] sm:text-lg">
              Discover what clients say about working with me on their websites
              and digital projects.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link to="/review">
                <Button size="lg">
                  Give a Review
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </Link>
              <Link to="/testimonials">
                <Button variant="outline" size="lg">
                  View Testimonials
                </Button>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <HeroIllustration />
          </div>
        </div>
      </section>

      {/* Trust / Real Database Stats Section */}
      <section
        aria-labelledby="trust-heading"
        className="border-b border-[#E5EAF2] bg-[#F5F8FF]/60"
      >
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
          <h2 id="trust-heading" className="sr-only">
            Published testimonial statistics
          </h2>

          {statsQuery.isError ? (
            <div className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-4 text-sm text-[#B91C1C]">
              Unable to load live testimonial statistics right now.
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-3">
              <Card className="p-6">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-[#667085]">
                    Published Testimonials
                  </span>
                  <MessageSquareQuote
                    className="h-5 w-5 text-[#2563EB]"
                    aria-hidden="true"
                  />
                </div>
                <div className="mt-3">
                  {statsQuery.isLoading ? (
                    <Skeleton className="h-9 w-20" />
                  ) : (
                    <p className="text-3xl font-bold tracking-tight text-[#101828] tabular-nums">
                      {stats?.total_approved ?? 0}
                    </p>
                  )}
                </div>
                <p className="mt-1 text-xs text-[#667085]">
                  Approved and publicly shared by clients
                </p>
              </Card>

              <Card className="p-6">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-[#667085]">
                    Average Rating
                  </span>
                  <Star className="h-5 w-5 text-[#F59E0B]" aria-hidden="true" />
                </div>
                <div className="mt-3">
                  {statsQuery.isLoading ? (
                    <Skeleton className="h-9 w-24" />
                  ) : (
                    <p className="text-3xl font-bold tracking-tight text-[#101828] tabular-nums">
                      {stats && stats.total_approved > 0
                        ? `${stats.average_rating.toFixed(1)} / 5`
                        : '—'}
                    </p>
                  )}
                </div>
                <p className="mt-1 text-xs text-[#667085]">
                  Calculated across all published reviews
                </p>
              </Card>

              <Card className="p-6">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-[#667085]">
                    Projects Reviewed
                  </span>
                  <Briefcase
                    className="h-5 w-5 text-[#2563EB]"
                    aria-hidden="true"
                  />
                </div>
                <div className="mt-3">
                  {statsQuery.isLoading ? (
                    <Skeleton className="h-9 w-20" />
                  ) : (
                    <p className="text-3xl font-bold tracking-tight text-[#101828] tabular-nums">
                      {stats?.distinct_projects ?? 0}
                    </p>
                  )}
                </div>
                <p className="mt-1 text-xs text-[#667085]">
                  Distinct websites &amp; digital builds
                </p>
              </Card>
            </div>
          )}
        </div>
      </section>

      {/* Featured Testimonials */}
      <section aria-labelledby="featured-heading" className="bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2
                id="featured-heading"
                className="text-2xl font-bold tracking-tight text-[#101828] sm:text-3xl"
              >
                Featured Client Stories
              </h2>
              <p className="mt-2 text-sm text-[#667085] sm:text-base">
                Recent approved reviews from completed web development projects.
              </p>
            </div>
            <Link
              to="/testimonials"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#2563EB] hover:text-[#1D4ED8]"
            >
              Browse all testimonials
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8">
            {featuredQuery.isLoading ? (
              <div className="grid gap-6 md:grid-cols-3">
                <TestimonialCardSkeleton />
                <TestimonialCardSkeleton />
                <TestimonialCardSkeleton />
              </div>
            ) : featuredQuery.isError ? (
              <Card className="p-8 text-center">
                <p className="text-sm font-medium text-[#DC2626]">
                  Could not load featured testimonials right now.
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-4"
                  onClick={() => featuredQuery.refetch()}
                >
                  Try again
                </Button>
              </Card>
            ) : featured.length === 0 ? (
              <Card className="bg-[#F5F8FF]/50 p-10 text-center">
                <p className="text-base font-semibold text-[#101828]">
                  No published testimonials yet
                </p>
                <p className="mt-1.5 text-sm text-[#667085]">
                  Approved client reviews will appear here once published.
                </p>
                <Link to="/review" className="mt-5 inline-block">
                  <Button size="sm">Be the first to leave a review</Button>
                </Link>
              </Card>
            ) : (
              <div className="grid gap-6 md:grid-cols-3">
                {featured.map((item) => (
                  <PublicTestimonialCard key={item.id} testimonial={item} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="border-t border-[#E5EAF2] bg-[#F5F8FF]">
        <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold tracking-tight text-[#101828] sm:text-3xl">
            Worked with me?
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm text-[#667085] sm:text-base">
            Share your experience and help others discover my work.
          </p>
          <div className="mt-6">
            <Link to="/review">
              <Button size="lg">
                Leave a Review
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
