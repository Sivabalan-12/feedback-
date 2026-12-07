import { describe, expect, it } from 'vitest';
import {
  adminTestimonialEditSchema,
  reviewSubmissionSchema,
} from '@/features/testimonials/schemas/testimonialSchema';

describe('reviewSubmissionSchema', () => {
  const validPayload = {
    rating: 5,
    client_name: '  Elena Rostova  ',
    company_name: '  Northwind Labs  ',
    project_name: '  Marketing Website Redesign  ',
    message: 'Working together was smooth, fast, and delivered ahead of schedule.',
    publication_consent: true,
    website: '',
  };

  it('accepts and trims a valid testimonial submission', () => {
    const result = reviewSubmissionSchema.safeParse(validPayload);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.client_name).toBe('Elena Rostova');
      expect(result.data.company_name).toBe('Northwind Labs');
      expect(result.data.project_name).toBe('Marketing Website Redesign');
    }
  });

  it('rejects invalid ratings below 1 or above 5 or non-integers', () => {
    expect(
      reviewSubmissionSchema.safeParse({ ...validPayload, rating: 0 }).success,
    ).toBe(false);
    expect(
      reviewSubmissionSchema.safeParse({ ...validPayload, rating: 6 }).success,
    ).toBe(false);
    expect(
      reviewSubmissionSchema.safeParse({ ...validPayload, rating: 3.5 }).success,
    ).toBe(false);
  });

  it('rejects empty or whitespace-only name, project, or message', () => {
    expect(
      reviewSubmissionSchema.safeParse({ ...validPayload, client_name: '   ' })
        .success,
    ).toBe(false);
    expect(
      reviewSubmissionSchema.safeParse({ ...validPayload, project_name: '   ' })
        .success,
    ).toBe(false);
    expect(
      reviewSubmissionSchema.safeParse({ ...validPayload, message: '   short ' })
        .success,
    ).toBe(false);
  });

  it('rejects messages longer than 500 characters', () => {
    const longMessage = 'a'.repeat(501);
    const result = reviewSubmissionSchema.safeParse({
      ...validPayload,
      message: longMessage,
    });
    expect(result.success).toBe(false);
  });

  it('rejects missing publication consent', () => {
    const result = reviewSubmissionSchema.safeParse({
      ...validPayload,
      publication_consent: false,
    });
    expect(result.success).toBe(false);
  });
});

describe('adminTestimonialEditSchema', () => {
  it('validates edited testimonial fields', () => {
    const result = adminTestimonialEditSchema.safeParse({
      client_name: 'Marcus Vance',
      company_name: '',
      project_name: 'E-commerce Storefront',
      rating: 4,
      message: 'Great communication and solid performance optimization.',
    });
    expect(result.success).toBe(true);
  });
});
