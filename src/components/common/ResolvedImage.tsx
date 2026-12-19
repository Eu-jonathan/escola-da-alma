import React from 'react';
import { useResolvedMedia } from '../../hooks/useResolvedMedia';

interface ResolvedImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  uri?: string;
}

export const ResolvedImage: React.FC<ResolvedImageProps> = ({
  uri,
  alt = '',
  className = '',
  ...rest
}) => {
  const src = useResolvedMedia(uri);

  if (!src) {
    return (
      <div
        aria-label={alt}
        className={`bg-gradient-to-br from-sand via-linen-warm to-terracotta-soft/60 ${className}`}
      />
    );
  }

  return <img src={src} alt={alt} className={className} {...rest} />;
};
