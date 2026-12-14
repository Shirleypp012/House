import React, { useState } from 'react';
import { Home } from 'lucide-react';

interface ImageWithFallbackProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export const ImageWithFallback: React.FC<ImageWithFallbackProps> = ({
  src,
  alt,
  className = '',
  fallbackTitle,
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-teal-50/70 text-slate-400 p-4 text-center ${className}`}
      >
        <Home className="w-7 h-7 text-teal-600/50 mb-1.5" strokeWidth={1.6} />
        {fallbackTitle && (
          <span className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
            {fallbackTitle}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      loading="lazy"
    />
  );
};
