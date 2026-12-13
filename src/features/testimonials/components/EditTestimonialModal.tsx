import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { StarRatingInput } from '@/components/ui/StarRating';
import { APP_CONFIG } from '@/lib/constants/config';
import {
  adminTestimonialEditSchema,
  type AdminTestimonialEditInput,
} from '@/features/testimonials/schemas/testimonialSchema';
import type { Testimonial } from '@/types/database';

interface EditTestimonialModalProps {
  testimonial: Testimonial | null;
  onClose: () => void;
  onSave: (id: string, values: AdminTestimonialEditInput) => Promise<void>;
  isSaving?: boolean;
}

export function EditTestimonialModal({
  testimonial,
  onClose,
  onSave,
  isSaving = false,
}: EditTestimonialModalProps) {
  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<AdminTestimonialEditInput>({
    resolver: zodResolver(adminTestimonialEditSchema),
    defaultValues: {
      client_name: '',
      company_name: '',
      project_name: '',
      rating: 5,
      message: '',
    },
  });

  useEffect(() => {
    if (testimonial) {
      reset({
        client_name: testimonial.client_name,
        company_name: testimonial.company_name ?? '',
        project_name: testimonial.project_name,
        rating: testimonial.rating,
        message: testimonial.message,
      });
    }
  }, [testimonial, reset]);

  const messageValue = watch('message') ?? '';

  if (!testimonial) return null;

  const submitHandler = async (values: AdminTestimonialEditInput) => {
    await onSave(testimonial.id, values);
  };

  return (
    <Modal
      isOpen={Boolean(testimonial)}
      onClose={onClose}
      title="Edit Testimonial"
      description="Changes are logged in the audit trail."
      maxWidthClass="max-w-xl"
    >
      <form
        onSubmit={handleSubmit(submitHandler)}
        noValidate
        className="space-y-5"
      >
        <Controller
          name="rating"
          control={control}
          render={({ field }) => (
            <StarRatingInput
              label="Rating"
              value={field.value}
              onChange={field.onChange}
              error={errors.rating?.message}
              required
            />
          )}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Client Name"
            required
            error={errors.client_name?.message}
            {...register('client_name')}
          />
          <Input
            label="Company Name"
            error={errors.company_name?.message}
            {...register('company_name')}
          />
        </div>

        <Input
          label="Project Name"
          required
          error={errors.project_name?.message}
          {...register('project_name')}
        />

        <Textarea
          label="Message"
          rows={5}
          required
          currentLength={messageValue.length}
          maxLength={APP_CONFIG.messageMaxLength}
          error={errors.message?.message}
          {...register('message')}
        />

        <div className="flex items-center justify-end gap-3 pt-2">
          <Button
            variant="outline"
            onClick={onClose}
            disabled={isSaving}
          >
            Cancel
          </Button>
          <Button type="submit" variant="dark" isLoading={isSaving}>
            Save Changes
          </Button>
        </div>
      </form>
    </Modal>
  );
}
