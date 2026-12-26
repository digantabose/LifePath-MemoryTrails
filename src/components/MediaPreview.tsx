import React from 'react';
import { ChapterPhoto } from '../types';
import { SafeImage } from './SafeImage';
import { sanitizeMediaUrl } from '../utils/urlSafety';

interface MediaPreviewProps {
  media?: ChapterPhoto;
  alt: string;
  className?: string;
  controls?: boolean;
  autoPlay?: boolean;
  muted?: boolean;
  loop?: boolean;
}

export const MediaPreview: React.FC<MediaPreviewProps> = ({
  media,
  alt,
  className = 'w-full h-full object-cover',
  controls = false,
  autoPlay = false,
  muted = true,
  loop = true,
}) => {
  const safeVideoUrl = media?.mediaType === 'video' ? sanitizeMediaUrl(media.url, true) : '';

  if (safeVideoUrl) {
    return (
      <video
        src={safeVideoUrl}
        controls={controls}
        autoPlay={autoPlay}
        muted={muted}
        loop={loop}
        playsInline
        className={className}
      />
    );
  }

  return <SafeImage src={media?.url} alt={alt} className={className} />;
};
