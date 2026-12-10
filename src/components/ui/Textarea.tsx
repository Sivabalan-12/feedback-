import { forwardRef, useId, type TextareaHTMLAttributes } from 'react';

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
  currentLength?: number;
  maxLength?: number;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      label,
      error,
      helperText,
      currentLength,
      maxLength,
      id,
      className = '',
      required,
      ...props
    },
    ref,
  ) => {
    const generatedId = useId();
    const textareaId = id ?? generatedId;
    const errorId = `${textareaId}-error`;
    const helperId = `${textareaId}-helper`;

    const isNearLimit =
      typeof currentLength === 'number' &&
      typeof maxLength === 'number' &&
      currentLength > maxLength * 0.9;

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor={textareaId}
              className="block text-sm font-medium text-[#101828]"
            >
              {label}
              {required && (
                <span className="ml-1 text-[#DC2626]" aria-hidden="true">
                  *
                </span>
              )}
            </label>
            {typeof currentLength === 'number' && typeof maxLength === 'number' && (
              <span
                className={`text-xs tabular-nums ${
                  currentLength > maxLength
                    ? 'font-medium text-[#DC2626]'
                    : isNearLimit
                      ? 'text-[#F59E0B]'
                      : 'text-[#667085]'
                }`}
              >
                {currentLength}/{maxLength}
              </span>
            )}
          </div>
        )}
        <textarea
          ref={ref}
          id={textareaId}
          required={required}
          maxLength={maxLength}
          aria-invalid={Boolean(error)}
          aria-describedby={
            error ? errorId : helperText ? helperId : undefined
          }
          className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#101828] placeholder:text-[#667085]/70 transition-colors duration-150 focus:outline-none ${
            error
              ? 'border-[#DC2626] focus:border-[#DC2626]'
              : 'border-[#E5EAF2] focus:border-[#0866F5]'
          } disabled:bg-[#F5F8FF] disabled:text-[#667085] ${className}`}
          {...props}
        />
        {error ? (
          <p id={errorId} role="alert" className="text-xs font-medium text-[#DC2626]">
            {error}
          </p>
        ) : helperText ? (
          <p id={helperId} className="text-xs text-[#667085]">
            {helperText}
          </p>
        ) : null}
      </div>
    );
  },
);

Textarea.displayName = 'Textarea';
