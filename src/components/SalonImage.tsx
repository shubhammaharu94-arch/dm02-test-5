import { useState } from 'react';
import { Sparkles } from 'lucide-react';

interface SalonImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function SalonImage({ src, alt, className = '', fallbackTitle }: SalonImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#F2EDE6] via-[#EAE2D6] to-[#DFD4C4] text-[#57534E] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Sparkles className="w-6 h-6 text-[#7A2E3A] mb-2 opacity-70" aria-hidden="true" />
        <span className="font-serif text-base text-[#1C1917]">
          {fallbackTitle || 'Rare Nail & Beauty'}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
