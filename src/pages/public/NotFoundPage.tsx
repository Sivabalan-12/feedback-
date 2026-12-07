import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export function NotFoundPage() {
  return (
    <section className="flex min-h-[60vh] items-center justify-center px-4 py-16">
      <div className="max-w-md text-center">
        <p className="text-sm font-semibold text-[#2563EB]">404</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#101828]">
          Page not found
        </h1>
        <p className="mt-3 text-sm text-[#667085]">
          The page you are looking for does not exist or may have been moved.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link to="/">
            <Button>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to Home
            </Button>
          </Link>
          <Link to="/review">
            <Button variant="outline">Give a Review</Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
