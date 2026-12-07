import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { Loader2 } from 'lucide-react';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-[#2563EB] text-white hover:bg-[#1D4ED8] border border-transparent shadow-xs disabled:bg-[#2563EB]/50',
  secondary:
    'bg-[#F5F8FF] text-[#2563EB] hover:bg-[#E8F0FE] border border-[#E5EAF2] disabled:opacity-50',
  outline:
    'bg-white text-[#101828] hover:bg-[#F5F8FF] border border-[#E5EAF2] shadow-2xs disabled:opacity-50',
  ghost:
    'bg-transparent text-[#667085] hover:text-[#101828] hover:bg-[#F5F8FF] border border-transparent disabled:opacity-50',
  danger:
    'bg-[#DC2626] text-white hover:bg-[#B91C1C] border border-transparent shadow-xs disabled:bg-[#DC2626]/50',
  success:
    'bg-[#16A34A] text-white hover:bg-[#15803D] border border-transparent shadow-xs disabled:bg-[#16A34A]/50',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-xs gap-1.5 rounded-lg',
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
