import type { ReactNode } from 'react';
import { AlertCircle, Inbox, Loader2, RefreshCw } from 'lucide-react';
import { Button } from './Button';

interface LoadingStateProps {
  message?: string;
  fullScreen?: boolean;
  className?: string;
}

export function LoadingState({
  message = 'Loading...',
  fullScreen = false,
  className = '',
}: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-col items-center justify-center gap-3 px-4 text-center ${
        fullScreen ? 'min-h-screen bg-[#000000] text-white' : 'py-12'
      } ${className}`}
    >
      <Loader2
        className="h-7 w-7 animate-spin text-[#3B82F6]"
        aria-hidden="true"
      />
      <p className="text-sm font-medium text-[#A1A1AA]">{message}</p>
    </div>
  );
}

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  retryLabel?: string;
  compact?: boolean;
  className?: string;
}

export function ErrorState({
  title = 'Something went wrong',
  message = 'We could not load this content right now. Please try again.',
  onRetry,
  retryLabel = 'Try again',
  compact = false,
  className = '',
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={`flex flex-col items-center justify-center rounded-xl border border-[#FECACA] bg-[#FEF2F2] text-center ${
        compact ? 'p-5' : 'p-8 sm:p-10'
      } ${className}`}
    >
      <div
        aria-hidden="true"
        className="flex h-11 w-11 items-center justify-center rounded-full bg-[#FEE2E2] text-[#DC2626]"
      >
        <AlertCircle className="h-5 w-5" />
      </div>
      <h3 className="mt-3.5 text-sm font-semibold text-[#101828] sm:text-base">
        {title}
      </h3>
      <p className="mt-1 max-w-md text-xs leading-relaxed text-[#667085] sm:text-sm">
        {message}
      </p>
      {onRetry && (
        <Button
          variant="outline"
          size="sm"
          onClick={onRetry}
          className="mt-4 bg-white"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          {retryLabel}
        </Button>
      )}
    </div>
  );
}

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
  compact?: boolean;
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  compact = false,
  className = '',
}: EmptyStateProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-2xl border border-[#E5E7EB] bg-white text-[#111827] text-center ${
        compact ? 'p-6' : 'p-10 sm:p-14'
      } ${className}`}
    >
      <div
        aria-hidden="true"
        className="flex h-12 w-12 items-center justify-center rounded-full border border-[#DBEAFE] bg-[#EFF6FF] text-[#3B82F6]"
      >
        {icon ?? <Inbox className="h-5 w-5" />}
      </div>
      <h3 className="mt-4 text-base font-semibold text-[#111827]">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-[#667085]">{description}</p>
      {action && <div className="mt-5 flex flex-wrap justify-center gap-3">{action}</div>}
    </div>
  );
}
