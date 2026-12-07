import type { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
}

export function Card({ children, className = '' }: CardProps) {
  return (
    <div
      className={`rounded-xl border border-[#E5EAF2] bg-white shadow-2xs ${className}`}
    >
      {children}
    </div>
  );
}
