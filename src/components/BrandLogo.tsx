import React from 'react';

interface BrandLogoProps {
  variant?: 'mark' | 'lockup' | 'stacked';
  size?: 'sm' | 'md' | 'lg';
  tone?: 'light' | 'dark' | 'auto';
  showTagline?: boolean;
  className?: string;
}

const MARK_SIZES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'w-7 h-7',
  md: 'w-9 h-9',
  lg: 'w-14 h-14',
};

const WORDMARK_SIZES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'text-xl',
  md: 'text-[23px] sm:text-[26px]',
  lg: 'text-4xl sm:text-5xl',
};

/**
 * Bespoke Shreeji's Wood Architectural Emblem & Wordmark.
 * Features an interlocking mortise-and-tenon timber monogram with a central brass dowel pin,
 * mirroring /public/favicon.svg for seamless brand recognition across browser tabs and UI.
 */
export function BrandLogo({
  variant = 'lockup',
  size = 'md',
  tone = 'auto',
  showTagline = false,
  className = '',
}: BrandLogoProps) {
  const frameBg =
    tone === 'light'
      ? 'bg-[#0E0D0B]/70 border-[#D6B47C]/55'
      : tone === 'dark'
      ? 'bg-[#141210] border-[#8C6937]/45'
      : 'bg-[#141210] dark:bg-[#171512] border-[#8C6937]/45 dark:border-[#D6B47C]/55';

  const primaryWord =
    tone === 'light'
      ? 'text-[#F4F1EA]'
      : tone === 'dark'
      ? 'text-[#141210]'
      : 'text-[#141210] dark:text-[#F4F1EA]';

  const italicWord =
    tone === 'light'
      ? 'text-[#E4D5BC]'
      : tone === 'dark'
      ? 'text-[#8C6937]'
      : 'text-[#8C6937] dark:text-[#D6B47C]';

  const sublineColor =
    tone === 'light'
      ? 'text-[#D6B47C]/85'
      : tone === 'dark'
      ? 'text-[#736B60]'
      : 'text-[#736B60] dark:text-[#9F978C]';

  const mark = (
    <span
      aria-hidden="true"
      className={`inline-flex items-center justify-center shrink-0 rounded-[2px] border p-1 transition-colors ${frameBg} ${MARK_SIZES[size]}`}
    >
      <svg viewBox="0 0 64 64" className="w-full h-full" fill="none">
        <rect
          x="3"
          y="3"
          width="58"
          height="58"
          rx="1.5"
          stroke="#D6B47C"
          strokeWidth="1.4"
          strokeOpacity="0.42"
        />
        <path
          d="M15 22.5L32 13L49 22.5V29.5L32 20L15 29.5V22.5Z"
          fill="#F4F1EA"
        />
        <path
          d="M15 34.5L32 44L49 34.5V41.5L32 51L15 41.5V34.5Z"
          fill="#D6B47C"
        />
        <path
          d="M15 29.5L26 35.6V41.5L15 35.4V29.5Z"
          fill="#D6B47C"
          fillOpacity="0.78"
        />
        <path
          d="M49 29.5L38 35.6V41.5L49 35.4V29.5Z"
          fill="#F4F1EA"
          fillOpacity="0.88"
        />
        <circle cx="32" cy="32" r="3" fill="#D6B47C" />
      </svg>
    </span>
  );

  if (variant === 'mark') {
    return <span className={`inline-flex ${className}`}>{mark}</span>;
  }

  if (variant === 'stacked') {
    return (
      <span className={`inline-flex flex-col items-center gap-3.5 ${className}`}>
        {mark}
        <span className="flex flex-col items-center">
          <span
            className={`font-serif font-light tracking-[-0.02em] leading-none whitespace-nowrap ${WORDMARK_SIZES[size]} ${primaryWord}`}
          >
            Shreeji&apos;s <span className={`italic font-light ${italicWord}`}>Wood</span>
          </span>
          {showTagline && (
            <span
              className={`mt-2 font-mono text-[10px] tracking-[0.24em] uppercase ${sublineColor}`}
            >
              Kasheli · Est. 2000
            </span>
          )}
        </span>
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center gap-2.5 sm:gap-3 ${className}`}>
      {mark}
      <span className="flex flex-col items-start leading-none">
        <span
          className={`font-serif font-light tracking-[-0.015em] leading-none whitespace-nowrap ${WORDMARK_SIZES[size]} ${primaryWord}`}
        >
          Shreeji&apos;s <span className={`italic font-light ${italicWord}`}>Wood</span>
        </span>
        {showTagline && (
          <span
            className={`mt-1 font-mono text-[9px] tracking-[0.2em] uppercase whitespace-nowrap ${sublineColor}`}
          >
            Solid Timber · Est. 2000
          </span>
        )}
      </span>
    </span>
  );
}
