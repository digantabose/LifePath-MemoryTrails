import React, { useState } from 'react';
import { sanitizeMediaUrl } from '../utils/urlSafety';

interface SafeImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  fallbackLabel?: string;
  fallbackIcon?: string;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = '',
  fallbackLabel,
  fallbackIcon = 'landscape',
  ...rest
}) => {
  const [failed, setFailed] = useState(false);
  const safeSrc = sanitizeMediaUrl(src, true);

  if (!safeSrc || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-primary-fixed/70 via-secondary-fixed/60 to-surface-container-high text-on-surface-variant p-3 text-center select-none ${className}`}
        role="img"
        aria-label={alt}
      >
        <span className="material-symbols-outlined text-[24px] opacity-70 mb-1">
          {fallbackIcon}
        </span>
        {(fallbackLabel || alt) && (
          <span className="text-[11px] font-semibold line-clamp-2 max-w-[140px]">
            {fallbackLabel || alt}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={safeSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      {...rest}
    />
  );
};
