import { useState, type KeyboardEvent } from 'react';
import { Star } from 'lucide-react';

interface StarRatingDisplayProps {
  rating: number;
  size?: 'sm' | 'md';
  showNumeric?: boolean;
}

export function StarRatingDisplay({
  rating,
  size = 'sm',
  showNumeric = false,
}: StarRatingDisplayProps) {
  const rounded = Math.round(rating);
  const iconSize = size === 'sm' ? 'h-4 w-4' : 'h-5 w-5';

  return (
    <div
      className="inline-flex items-center gap-1"
      aria-label={`Rated ${rating} out of 5 stars`}
    >
      <div className="flex items-center gap-0.5" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((value) => {
          const filled = value <= rounded;
          return (
            <Star
              key={value}
              className={`${iconSize} ${
                filled
                  ? 'fill-[#F59E0B] text-[#F59E0B]'
                  : 'fill-transparent text-[#CBD5E1]'
              }`}
            />
          );
        })}
      </div>
      {showNumeric && (
        <span className="ml-1 text-xs font-medium text-[#667085] tabular-nums">
          {rating.toFixed(1)}
        </span>
      )}
    </div>
  );
}

interface StarRatingInputProps {
  value: number;
  onChange: (value: number) => void;
  error?: string;
  label?: string;
  required?: boolean;
}

const RATING_LABELS: Record<number, string> = {
  1: '1 star — Poor',
  2: '2 stars — Fair',
  3: '3 stars — Good',
  4: '4 stars — Very Good',
  5: '5 stars — Excellent',
};

export function StarRatingInput({
  value,
  onChange,
  error,
  label = 'Rating',
  required = true,
}: StarRatingInputProps) {
  const [hovered, setHovered] = useState<number | null>(null);
  const activeValue = hovered ?? value;

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, current: number) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
      event.preventDefault();
      onChange(Math.min(5, (value || 0) + 1));
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
      event.preventDefault();
      onChange(Math.max(1, (value || 2) - 1));
    } else if (event.key === 'Home') {
      event.preventDefault();
      onChange(1);
    } else if (event.key === 'End') {
      event.preventDefault();
      onChange(5);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onChange(current);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="block text-sm font-medium text-[#101828]">
          {label}
          {required && (
            <span className="ml-1 text-[#DC2626]" aria-hidden="true">
              *
            </span>
          )}
        </span>
        {activeValue >= 1 && (
          <span className="text-xs font-medium text-[#2563EB]">
            {RATING_LABELS[activeValue]}
          </span>
        )}
      </div>
      <div
        role="radiogroup"
        aria-label={label}
        aria-required={required}
        className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5EAF2] bg-[#F5F8FF]/60 p-2"
        onMouseLeave={() => setHovered(null)}
      >
        {[1, 2, 3, 4, 5].map((star) => {
          const isFilled = star <= activeValue;
          const isSelected = value === star;
          return (
            <button
              key={star}
              type="button"
              role="radio"
              aria-checked={isSelected}
              aria-label={RATING_LABELS[star]}
              tabIndex={isSelected || (value === 0 && star === 1) ? 0 : -1}
              onClick={() => onChange(star)}
              onMouseEnter={() => setHovered(star)}
              onKeyDown={(e) => handleKeyDown(e, star)}
              className={`rounded-md p-1.5 transition-transform duration-100 hover:scale-105 cursor-pointer ${
                isSelected ? 'bg-white shadow-2xs ring-1 ring-[#2563EB]/25' : ''
              }`}
            >
              <Star
                className={`h-7 w-7 transition-colors ${
                  isFilled
                    ? 'fill-[#F59E0B] text-[#F59E0B]'
                    : 'fill-transparent text-[#CBD5E1] hover:text-[#F59E0B]/70'
                }`}
                aria-hidden="true"
              />
            </button>
          );
        })}
      </div>
      {error && (
        <p role="alert" className="text-xs font-medium text-[#DC2626]">
          {error}
        </p>
      )}
    </div>
  );
}
