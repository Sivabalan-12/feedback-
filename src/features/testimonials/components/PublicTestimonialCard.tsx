import { Quote } from 'lucide-react';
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
    <Card className="flex h-full flex-col justify-between rounded-2xl border-[#E5E7EB] bg-white p-6 shadow-[0_1px_3px_rgba(16,24,40,0.05)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D1D5DB] hover:shadow-md">
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <StarRatingDisplay rating={testimonial.rating} />
          <Quote className="h-4 w-4 text-[#3B82F6]/35" aria-hidden="true" />
        </div>

        <blockquote className="text-[15px] leading-relaxed text-[#111827] whitespace-pre-line break-words">
          “{testimonial.message}”
        </blockquote>
      </div>

      <div className="mt-6 flex items-center gap-3.5 border-t border-[#E5E7EB] pt-4">
        <div
          aria-hidden="true"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#DBEAFE] bg-[#EFF6FF] text-xs font-semibold text-[#3B82F6]"
        >
          {getInitials(testimonial.client_name)}
        </div>

        <div className="h-8 w-px shrink-0 bg-[#E5E7EB]" aria-hidden="true" />

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-[#111827]">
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
