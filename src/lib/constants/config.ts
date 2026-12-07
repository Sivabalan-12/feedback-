export const APP_CONFIG = {
  brandName: import.meta.env.VITE_BRAND_NAME?.trim() || 'VouchStudio',
  messageMinLength: 10,
  messageMaxLength: 500,
  nameMaxLength: 100,
  companyMaxLength: 100,
  projectMaxLength: 120,
  publicPageSize: 9,
  adminPageSize: 10,
  featuredCount: 3,
} as const;

export const TESTIMONIAL_STATUS_LABELS = {
  pending: 'Pending',
  approved: 'Approved',
  rejected: 'Rejected',
} as const;
