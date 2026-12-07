import React, { useState } from 'react';

export interface ResilientImageSource {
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
  sources?: ResilientImageSource[];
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
  sources,
  width,
  height,
  decoding = 'async',
  fallbackLabel,
}: ResilientImageProps) {
  const [errored, setErrored] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const responsive = Boolean(srcSet) || Boolean(sources && sources.length > 0);

  if (errored) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-[#EFE8DC] dark:bg-[#26221C] text-[#5A534A] dark:text-[#ABA396] p-6 text-center ${className}`}
      >
        <svg
          width="36"
          height="36"
          viewBox="0 0 36 36"
          fill="none"
          aria-hidden="true"
          className="mb-3 opacity-60"
        >
          <rect x="4" y="8" width="28" height="20" rx="2" stroke="currentColor" strokeWidth="1.5" />
          <path d="M4 15H32M13 8V28M23 8V28" stroke="currentColor" strokeWidth="1.2" opacity="0.5" />
        </svg>
        <span className="font-serif text-base text-[#1F1C18] dark:text-[#F0ECE4]">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  const image = (
    <img
      src={src}
      srcSet={srcSet}
      alt={alt}
      loading={loading}
      decoding={decoding}
      fetchPriority={fetchPriority}
      sizes={responsive ? sizes : undefined}
      width={width}
      height={height}
      referrerPolicy="no-referrer"
      style={style}
      onLoad={() => setLoaded(true)}
      onError={() => setErrored(true)}
      className={`w-full h-full object-cover transition-all duration-500 ${
        loaded ? 'opacity-100' : 'opacity-0'
      }`}
    />
  );

  return (
    <div className={`relative overflow-hidden bg-[#EDE7DE] dark:bg-[#24201B] ${className}`}>
      {!loaded && (
        <div aria-hidden="true" className="absolute inset-0 wood-shimmer pointer-events-none" />
      )}
      {sources && sources.length > 0 ? (
        <picture>
          {sources.map((source) => (
            <source
              key={`${source.type}-${source.srcSet}`}
              type={source.type}
              srcSet={source.srcSet}
              sizes={source.sizes || sizes}
            />
          ))}
          {image}
        </picture>
      ) : (
        image
      )}
    </div>
  );
}
