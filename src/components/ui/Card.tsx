import type { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
}

export function Card({ children, className = '' }: CardProps) {
  return (
    <div
      className={`rounded-2xl border border-[#E5E7EB] bg-white text-[#111827] shadow-[0_1px_3px_rgba(16,24,40,0.06)] ${className}`}
    >
      {children}
    </div>
  );
}
