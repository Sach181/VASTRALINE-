import React, { useEffect, useRef, useState } from 'react';
import { Shirt } from 'lucide-react';

interface LazyImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  eager?: boolean;
  onErrorCallback?: () => void;
}

export const LazyImage: React.FC<LazyImageProps> = ({
  src,
  alt,
  className = 'w-full h-full object-cover object-top',
  fallbackLabel,
  eager = false,
  onErrorCallback,
}) => {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
    if (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0) {
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [src]);

  if (failed || !src) {
    return (
      <div className="w-full h-full bg-[#EFE8DC] flex flex-col items-center justify-center p-3 text-center gap-1.5 select-none">
        <Shirt className="w-8 h-8 text-[#9E4B23]/65 stroke-[1.6]" />
        {fallbackLabel && (
          <span className="text-[12px] font-medium text-[#2C241E] line-clamp-2">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#EFE8DC] select-none">
      {!loaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[#E9E0D3] animate-pulse pointer-events-none"
        />
      )}
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        draggable={false}
        referrerPolicy="no-referrer"
        onLoad={() => setLoaded(true)}
        onError={() => {
          setFailed(true);
          onErrorCallback?.();
        }}
        className={`${className} transition-opacity duration-200 ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
};
