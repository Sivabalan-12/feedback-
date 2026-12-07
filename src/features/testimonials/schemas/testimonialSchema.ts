import { z } from 'zod';
import { APP_CONFIG } from '@/lib/constants/config';

export const reviewSubmissionSchema = z.object({
  rating: z
    .number({
      required_error: 'Please select a star rating.',
      invalid_type_error: 'Please select a star rating.',
    })
    .int('Rating must be a whole number.')
    .min(1, 'Please select a rating from 1 to 5 stars.')
    .max(5, 'Rating cannot exceed 5 stars.'),
  client_name: z
    .string()
    .trim()
    .min(1, 'Please enter your full name.')
    .max(
      APP_CONFIG.nameMaxLength,
      `Name must be ${APP_CONFIG.nameMaxLength} characters or fewer.`,
    ),
  company_name: z
    .string()
    .trim()
    .max(
      APP_CONFIG.companyMaxLength,
      `Company name must be ${APP_CONFIG.companyMaxLength} characters or fewer.`,
    )
    .optional()
    .or(z.literal('')),
  project_name: z
    .string()
    .trim()
    .min(1, 'Please enter the project or website name.')
    .max(
      APP_CONFIG.projectMaxLength,
      `Project name must be ${APP_CONFIG.projectMaxLength} characters or fewer.`,
    ),
  message: z
    .string()
    .trim()
    .min(
      APP_CONFIG.messageMinLength,
      `Please write at least ${APP_CONFIG.messageMinLength} characters.`,
    )
    .max(
      APP_CONFIG.messageMaxLength,
      `Testimonial message must be ${APP_CONFIG.messageMaxLength} characters or fewer.`,
    ),
  publication_consent: z.boolean().refine((val) => val === true, {
    message: 'Please confirm permission to publish your testimonial.',
  }),
  website: z.string().optional().default(''),
});

export type ReviewSubmissionInput = z.infer<typeof reviewSubmissionSchema>;

export const adminTestimonialEditSchema = z.object({
  client_name: z
    .string()
    .trim()
    .min(1, 'Client name is required.')
    .max(
      APP_CONFIG.nameMaxLength,
      `Client name must be ${APP_CONFIG.nameMaxLength} characters or fewer.`,
    ),
  company_name: z
    .string()
    .trim()
    .max(
      APP_CONFIG.companyMaxLength,
      `Company name must be ${APP_CONFIG.companyMaxLength} characters or fewer.`,
    )
    .optional()
    .or(z.literal('')),
  project_name: z
    .string()
    .trim()
    .min(1, 'Project name is required.')
    .max(
      APP_CONFIG.projectMaxLength,
      `Project name must be ${APP_CONFIG.projectMaxLength} characters or fewer.`,
    ),
  rating: z
    .number()
    .int()
    .min(1, 'Rating must be between 1 and 5.')
    .max(5, 'Rating must be between 1 and 5.'),
  message: z
    .string()
    .trim()
    .min(
      APP_CONFIG.messageMinLength,
      `Message must be at least ${APP_CONFIG.messageMinLength} characters.`,
    )
    .max(
      APP_CONFIG.messageMaxLength,
      `Message must be ${APP_CONFIG.messageMaxLength} characters or fewer.`,
    ),
});

export type AdminTestimonialEditInput = z.infer<
  typeof adminTestimonialEditSchema
>;
