import { Card } from '@/components/ui/Card';
import { StarRatingDisplay } from '@/components/ui/StarRating';
import { getInitials } from '@/lib/utils/format';
import type { PublicTestimonial } from '@/types/database';

interface PublicTestimonialCardProps {
  testimonial: PublicTestimonial;
}

export function PublicTestimonialCard({
  testimonial,
}: PublicTestimonialCardProps) {
  return (
    <Card className="flex h-full flex-col justify-between rounded-2xl border-[#E5EAF2] bg-white p-6 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#BFDBFE] hover:shadow-md">
      <div className="space-y-4">
        <StarRatingDisplay rating={testimonial.rating} />

        <blockquote className="text-[15px] leading-relaxed text-[#101828] whitespace-pre-line break-words">
          “{testimonial.message}”
        </blockquote>
      </div>

      <div className="mt-6 flex items-center gap-3.5 border-t border-[#E5EAF2] pt-4">
        <div
          aria-hidden="true"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#DBEAFE] bg-[#EFF6FF] text-sm font-semibold text-[#0866F5]"
        >
          {getInitials(testimonial.client_name)}
        </div>

        <div className="h-8 w-px shrink-0 bg-[#E5EAF2]" aria-hidden="true" />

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
      </div>
    </Card>
  );
}
