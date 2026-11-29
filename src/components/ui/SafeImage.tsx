'use client';

import * as React from 'react';
import Image, { ImageProps } from 'next/image';
import { FALLBACK_IMAGE_URL } from '@/lib/asset-registry';

interface SafeImageProps extends Omit<ImageProps, 'src'> {
  src?: string | null;
  fallbackSrc?: string;
}

export function SafeImage({
  src,
  fallbackSrc = FALLBACK_IMAGE_URL,
  alt,
  className,
  ...rest
}: SafeImageProps) {
  const [imgSrc, setImgSrc] = React.useState<string>(src || fallbackSrc);
  const [hasError, setHasError] = React.useState<boolean>(false);

  React.useEffect(() => {
    setImgSrc(src || fallbackSrc);
    setHasError(false);
  }, [src, fallbackSrc]);

  return (
    <Image
      {...rest}
      src={hasError ? fallbackSrc : (imgSrc || fallbackSrc)}
      alt={alt || 'EDC HITAM Image Asset'}
      className={className}
      onError={() => {
        if (!hasError) {
          setHasError(true);
          setImgSrc(fallbackSrc);
        }
      }}
    />
  );
}
