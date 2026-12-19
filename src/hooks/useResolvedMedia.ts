import { useEffect, useState } from 'react';
import { isLocalMediaUri, mediaStorageService } from '../services/mediaStorageService';

export function useResolvedMedia(uri?: string): string {
  const [resolved, setResolved] = useState<string>(() =>
    uri && !isLocalMediaUri(uri) ? uri : ''
  );

  useEffect(() => {
    let active = true;
    if (!uri) {
      setResolved('');
      return;
    }
    if (!isLocalMediaUri(uri)) {
      setResolved(uri);
      return;
    }

    mediaStorageService.resolveMediaUrl(uri).then((url) => {
      if (active) setResolved(url);
    });

    return () => {
      active = false;
    };
  }, [uri]);

  return resolved;
}
