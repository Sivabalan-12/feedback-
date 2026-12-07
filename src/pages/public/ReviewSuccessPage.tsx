import { Link } from 'react-router-dom';
import { CheckCircle2, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

export function ReviewSuccessPage() {
  return (
    <section className="bg-[#F5F8FF]/50 py-16 sm:py-24">
      <div className="mx-auto max-w-lg px-4 sm:px-6">
        <Card className="p-8 text-center sm:p-10">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#DCFCE7] text-[#16A34A]">
            <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
          </div>

          <h1 className="mt-5 text-2xl font-bold tracking-tight text-[#101828] sm:text-3xl">
            Thank You!
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-[#667085] sm:text-base">
            Your testimonial has been submitted successfully and is now pending
            review. I&apos;ll notify you once it&apos;s published.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link to="/">
              <Button size="lg" className="w-full sm:w-auto">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Return to Homepage
              </Button>
            </Link>
            <Link to="/testimonials">
              <Button variant="outline" size="lg" className="w-full sm:w-auto">
                View Testimonials
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    </section>
  );
}
