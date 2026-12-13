import { useNavigate } from 'react-router-dom';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { StarRatingInput } from '@/components/ui/StarRating';
import { APP_CONFIG } from '@/lib/constants/config';
import { getErrorMessage } from '@/lib/utils/format';
import { useSubmitTestimonial } from '@/features/testimonials/hooks/usePublicTestimonials';
import {
  reviewSubmissionSchema,
  type ReviewSubmissionInput,
} from '@/features/testimonials/schemas/testimonialSchema';

export function ReviewPage() {
  const navigate = useNavigate();
  const submitMutation = useSubmitTestimonial();

  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<ReviewSubmissionInput>({
    resolver: zodResolver(reviewSubmissionSchema),
    defaultValues: {
      rating: 0,
      client_name: '',
      company_name: '',
      project_name: '',
      message: '',
      publication_consent: false,
      website: '',
    },
  });

  const messageValue = watch('message') ?? '';

  const onSubmit = async (values: ReviewSubmissionInput) => {
    if (submitMutation.isPending) return;
    try {
      await submitMutation.mutateAsync(values);
      reset();
      navigate('/review/success', { replace: true });
    } catch {
      // Error is exposed via submitMutation.error
    }
  };

  return (
    <section className="py-12 sm:py-16">
      <div className="mx-auto max-w-2xl px-4 sm:px-6">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Share Your Experience
          </h1>
          <p className="mt-3 text-sm text-[#9CA3AF] sm:text-base">
            Your feedback helps me improve and helps others make informed
            decisions.
          </p>
        </div>

        <Card className="p-6 sm:p-8">
          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="space-y-6"
          >
            {/* Honeypot field hidden from human users */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="website-field">Website</label>
              <input
                id="website-field"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                {...register('website')}
              />
            </div>

            <Controller
              name="rating"
              control={control}
              render={({ field }) => (
                <StarRatingInput
                  label="Overall Rating"
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.rating?.message}
                  required
                />
              )}
            />

            <div className="grid gap-5 sm:grid-cols-2">
              <Input
                label="Full Name"
                placeholder="Jane Cooper"
                autoComplete="name"
                required
                error={errors.client_name?.message}
                {...register('client_name')}
              />

              <Input
                label="Company / Business Name"
                placeholder="Acme Studio (optional)"
                autoComplete="organization"
                error={errors.company_name?.message}
                {...register('company_name')}
              />
            </div>

            <Input
              label="Project / Website Name"
              placeholder="e.g., Company Redesign or SaaS Marketing Site"
              required
              error={errors.project_name?.message}
              {...register('project_name')}
            />

            <Textarea
              label="Your Testimonial"
              rows={5}
              required
              placeholder="What was it like working together? What stood out about the communication, quality, or final website?"
              currentLength={messageValue.length}
              maxLength={APP_CONFIG.messageMaxLength}
              error={errors.message?.message}
              helperText={`Minimum ${APP_CONFIG.messageMinLength} characters, maximum ${APP_CONFIG.messageMaxLength} characters.`}
              {...register('message')}
            />

            <div className="space-y-1.5 rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-4">
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  className="mt-0.5 h-4 w-4 rounded border-[#E5E7EB] accent-[#3B82F6]"
                  {...register('publication_consent')}
                />
                <span className="text-xs leading-relaxed text-[#111827]">
                  I give permission for my name, company (if provided), project
                  name, rating, and testimonial to be published publicly after
                  review.{' '}
                  <span className="text-[#DC2626]" aria-hidden="true">
                    *
                  </span>
                </span>
              </label>
              {errors.publication_consent?.message && (
                <p role="alert" className="text-xs font-medium text-[#DC2626]">
                  {errors.publication_consent.message}
                </p>
              )}
            </div>

            {submitMutation.isError && (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm text-[#B91C1C]"
              >
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-medium text-[#991B1B]">
                    Unable to submit review
                  </p>
                  <p className="mt-0.5 text-xs text-[#B91C1C]">
                    {getErrorMessage(
                      submitMutation.error,
                      'Your review could not be submitted. Please try again.',
                    )}
                  </p>
                </div>
              </div>
            )}

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pt-2">
              <p className="inline-flex items-center gap-1.5 text-xs text-[#667085]">
                <ShieldCheck className="h-4 w-4 text-[#3B82F6]" aria-hidden="true" />
                Reviewed before publishing. No account needed.
              </p>

              <Button
                type="submit"
                variant="dark"
                size="lg"
                isLoading={submitMutation.isPending}
                className="w-full sm:w-auto"
              >
                {submitMutation.isPending ? 'Submitting...' : 'Submit Testimonial'}
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </section>
  );
}
