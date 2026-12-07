import type { ReactNode } from 'react';
import type { TestimonialStatus } from '@/types/database';

type BadgeVariant = 'pending' | 'approved' | 'rejected' | 'neutral' | 'blue';

const badgeStyles: Record<BadgeVariant, string> = {
  pending: 'bg-[#FEF3C7] text-[#B45309] border-[#FDE68A]',
  approved: 'bg-[#DCFCE7] text-[#15803D] border-[#BBF7D0]',
  rejected: 'bg-[#FEE2E2] text-[#B91C1C] border-[#FECACA]',
  neutral: 'bg-[#F5F8FF] text-[#667085] border-[#E5EAF2]',
  blue: 'bg-[#EFF6FF] text-[#2563EB] border-[#BFDBFE]',
};

interface BadgeProps {
  variant?: BadgeVariant;
  children: ReactNode;
  className?: string;
}

export function Badge({
  variant = 'neutral',
  children,
  className = '',
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${badgeStyles[variant]} ${className}`}
    >
      {children}
    </span>
  );
}

export function StatusBadge({ status }: { status: TestimonialStatus }) {
  const labels: Record<TestimonialStatus, string> = {
    pending: 'Pending',
    approved: 'Approved',
    rejected: 'Rejected',
  };

  return <Badge variant={status}>{labels[status]}</Badge>;
}
