import { useState } from 'react';

/** Start with the current photo and let the user switch to the hairstyle catalog. */
export function usePhotoHairstyle(photo: string | null, enabled: boolean) {
  const [catalogPhoto, setCatalogPhoto] = useState<string | null>();
  const usesCatalog = enabled && catalogPhoto === photo;
  const selected = enabled && !!photo && !usesCatalog;

  return {
    selected,
    usesCatalog,
    selectCatalog: () => setCatalogPhoto(photo),
    reset: () => setCatalogPhoto(undefined),
    choice:
      enabled && photo
        ? {
            uri: photo,
            selected,
            onSelect: () => setCatalogPhoto(undefined),
          }
        : undefined,
  };
}
