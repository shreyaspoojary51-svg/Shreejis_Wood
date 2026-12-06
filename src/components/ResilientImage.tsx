import React, { useMemo, useState } from 'react';

interface ImageSource {
  type: 'image/avif' | 'image/webp';
  srcSet: string;
  sizes?: string;
}

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  style?: React.CSSProperties;
  loading?: 'eager' | 'lazy';
  fetchPriority?: 'high' | 'low' | 'auto';
  sizes?: string;
  srcSet?: string;
  sources?: ImageSource[];
  width?: number;
  height?: number;
  decoding?: 'async' | 'sync' | 'auto';
  fallbackLabel?: string;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  style,
  loading = 'lazy',
  fetchPriority = 'auto',
  sizes = '100vw',
  srcSet,
  sources = [],
  width,
  height,
  decoding = 'async',
  fallbackLabel,
}: ResilientImageProps) {
  const [errored, setErrored] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const aspectRatio = useMemo(
    () => (width && height ? `${width} / ${height}` : undefined),
    [width, height]
  );

  if (errored) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-[#EFE8DC] p-6 text-center text-[#5A534A] dark:bg-[#26221C] dark:text-[#ABA396] ${className}`}
        style={{ ...style, aspectRatio: style?.aspectRatio || aspectRatio }}
      >
        <svg width="36" height="36" viewBox="0 0 36 36" fill="none" aria-hidden="true" className="mb-3 opacity-60">
          <rect x="4" y="8" width="28" height="20" rx="2" stroke="currentColor" strokeWidth="1.5" />
          <path d="M4 15H32M13 8V28M23 8V28" stroke="currentColor" strokeWidth="1.2" opacity="0.5" />
        </svg>
        <span className="font-serif text-base text-[#1F1C18] dark:text-[#F0ECE4]">{fallbackLabel || alt}</span>
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden bg-[#E7E0D4] dark:bg-[#201D18] ${className}`}
      style={{ ...style, aspectRatio: style?.aspectRatio || aspectRatio }}
    >
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 wood-shimmer transition-opacity duration-500 ${loaded ? 'opacity-0' : 'opacity-100'}`}
      />
      <picture>
        {sources.map((source) => (
          <source
            key={`${source.type}-${source.srcSet}`}
            type={source.type}
            srcSet={source.srcSet}
            sizes={source.sizes || sizes}
          />
        ))}
        <img
          src={src}
          srcSet={srcSet}
          alt={alt}
          loading={loading}
          fetchPriority={fetchPriority}
          sizes={srcSet || sources.length > 0 ? sizes : undefined}
          width={width}
          height={height}
          decoding={decoding}
          onLoad={() => setLoaded(true)}
          onError={() => setErrored(true)}
          className={`relative h-full w-full object-cover transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'}`}
        />
      </picture>
    </div>
  );
}
