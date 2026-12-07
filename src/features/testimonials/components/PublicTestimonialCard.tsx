import { Quote } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { StarRatingDisplay } from '@/components/ui/StarRating';
import { formatDate, getInitials } from '@/lib/utils/format';
import type { PublicTestimonial } from '@/types/database';

interface PublicTestimonialCardProps {
  testimonial: PublicTestimonial;
}

export function PublicTestimonialCard({
  testimonial,
}: PublicTestimonialCardProps) {
  return (
    <Card className="flex h-full flex-col justify-between p-6 transition-shadow duration-150 hover:shadow-sm">
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <StarRatingDisplay rating={testimonial.rating} />
          <Quote className="h-4 w-4 text-[#2563EB]/30" aria-hidden="true" />
        </div>

        <blockquote className="text-sm leading-relaxed text-[#101828] whitespace-pre-line break-words">
          “{testimonial.message}”
        </blockquote>
      </div>

      <div className="mt-6 flex items-center gap-3 border-t border-[#E5EAF2] pt-4">
        <div
          aria-hidden="true"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F5F8FF] text-xs font-semibold text-[#2563EB] border border-[#E5EAF2]"
        >
          {getInitials(testimonial.client_name)}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-[#101828]">
            {testimonial.client_name}
          </p>
          <p className="truncate text-xs text-[#667085]">
            {testimonial.company_name
              ? `${testimonial.company_name} · ${testimonial.project_name}`
              : testimonial.project_name}
          </p>
        </div>
        <time
          dateTime={testimonial.submitted_at}
          className="shrink-0 text-[11px] text-[#667085]"
        >
          {formatDate(testimonial.submitted_at)}
        </time>
      </div>
    </Card>
  );
}
