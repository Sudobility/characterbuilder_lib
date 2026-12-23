/**
 * Image downscale helpers (moved here from `characterbuilder_ui` so the UI stays
 * presentational — these are browser/DOM utilities, not view code).
 *
 * `fileToDownscaledDataUrl` reads an uploaded File; `blobToDownscaledDataUrl`
 * downscales fetched image bytes. Both return a JPEG data URL, keep aspect ratio,
 * never upscale, and fall back to the raw data URL if canvas is unavailable.
 */
export const REFERENCE_PHOTO_MAX_DIMENSION = 768;

export async function fileToDownscaledDataUrl(
  file: File,
  maxDim = REFERENCE_PHOTO_MAX_DIMENSION,
  quality = 0.85
): Promise<string> {
  const raw = await readAsDataUrl(file);
  try {
    const img = await loadImage(raw);
    const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
    if (scale >= 1) return raw;
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);
    const ctx = canvas.getContext('2d');
    if (!ctx) return raw;
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', quality);
  } catch {
    return raw;
  }
}

export async function blobToDownscaledDataUrl(
  blob: Blob,
  maxDim = 768,
  quality = 0.85
): Promise<string> {
  const raw = await blobToDataUrl(blob);
  try {
    const img = await loadImage(raw);
    const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
    if (scale >= 1) return raw;
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);
    const ctx = canvas.getContext('2d');
    if (!ctx) return raw;
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', quality);
  } catch {
    return raw;
  }
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}
