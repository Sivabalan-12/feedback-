import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { Loader2 } from 'lucide-react';

type ButtonVariant =
  | 'primary'
  | 'dark'
  | 'dark-outline'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'danger'
  | 'success';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-white text-[#050505] hover:bg-[#E4E4E7] border border-transparent shadow-xs disabled:bg-white/60',
  dark:
    'bg-[#050505] text-white hover:bg-[#18181B] border border-transparent shadow-xs disabled:bg-[#050505]/50',
  'dark-outline':
    'bg-[#050505]/70 text-white hover:bg-white/10 border border-white/20 hover:border-white/35 disabled:opacity-50',
  secondary:
    'bg-[#EFF6FF] text-[#3B82F6] hover:bg-[#DBEAFE] border border-[#E5E7EB] disabled:opacity-50',
  outline:
    'bg-white text-[#111827] hover:bg-[#F8FAFC] border border-[#E5E7EB] shadow-2xs disabled:opacity-50',
  ghost:
    'bg-transparent text-[#667085] hover:text-[#111827] hover:bg-[#F8FAFC] border border-transparent disabled:opacity-50',
  danger:
    'bg-[#DC2626] text-white hover:bg-[#B91C1C] border border-transparent shadow-xs disabled:bg-[#DC2626]/50',
  success:
    'bg-[#16A34A] text-white hover:bg-[#15803D] border border-transparent shadow-xs disabled:bg-[#16A34A]/50',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-8 px-3.5 text-xs gap-1.5 rounded-lg',
  md: 'h-10 px-4 text-sm gap-2 rounded-lg',
  lg: 'h-11 px-5 text-sm gap-2 rounded-lg',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      isLoading = false,
      disabled,
      className = '',
      children,
      type = 'button',
      ...props
    },
    ref,
  ) => {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || isLoading}
        className={`inline-flex items-center justify-center font-medium transition-colors duration-150 cursor-pointer disabled:cursor-not-allowed ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
        {...props}
      >
        {isLoading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        {children}
      </button>
    );
  },
);

Button.displayName = 'Button';
