interface BrandLogoProps {
  size?: 'sm' | 'md';
}

export function BrandLogo({ size = 'md' }: BrandLogoProps) {
  const sizeClasses =
    size === 'sm' ? 'w-[128px]' : 'w-[136px] sm:w-[168px]';

  return (
    <span className="inline-flex items-center">
      <img
        src="/assets/capzlock-logo.png"
        alt="Capzlock"
        className={`${sizeClasses} block h-auto object-contain`}
      />
    </span>
  );
}
