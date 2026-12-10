import { APP_CONFIG } from '@/lib/constants/config';

interface BrandLogoProps {
  showName?: boolean;
  size?: 'sm' | 'md';
}

export function BrandLogo({ showName = true, size = 'md' }: BrandLogoProps) {
  const iconBox = size === 'sm' ? 'h-8 w-8' : 'h-9 w-9';

  return (
    <span className="inline-flex items-center gap-2.5">
      <span
        className={`inline-flex ${iconBox} items-center justify-center rounded-lg bg-[#0866F5] text-white shadow-2xs`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current" strokeWidth="2.2">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M8 10h8M8 14h5m-7 6l3.5-3H18a3 3 0 003-3V7a3 3 0 00-3-3H6a3 3 0 00-3 3v7a3 3 0 003 3v3z"
          />
        </svg>
      </span>
      {showName && (
        <span className="text-base font-semibold tracking-tight text-[#101828]">
          {APP_CONFIG.brandName}
        </span>
      )}
    </span>
  );
}
