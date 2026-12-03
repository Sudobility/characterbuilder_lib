/**
 * Canvas thumbnail downscaler (moved out of the UI's ImageTile so the UI stays
 * presentational). Pure browser/DOM logic: given fetched image bytes and the
 * tile's display size, produce an object URL sized for the pixels the
 * object-cover crop needs, so large originals aren't shipped whole to a tile.
 */

/**
 * Downscale for the pixels the visible object-cover crop needs. A 2x reserve
 * prevents the browser from enlarging a thumbnail after responsive layout or
 * fractional crop rounding. Images already near that size keep original bytes.
 * Returns an object URL the caller must revoke.
 */
export async function prepareThumbnail(
  blob: Blob,
  tileWidth: number,
  tileHeight: number,
  dpr: number
): Promise<string> {
  try {
    if (typeof createImageBitmap !== 'function')
      return URL.createObjectURL(blob);
    const bitmap = await createImageBitmap(blob);
    try {
      const coverScale = Math.max(
        tileWidth / bitmap.width,
        tileHeight / bitmap.height
      );
      const scale = Math.min(1, coverScale * dpr * 2);
      if (scale >= 0.8) return URL.createObjectURL(blob);
      const outW = Math.max(1, Math.round(bitmap.width * scale));
      const outH = Math.max(1, Math.round(bitmap.height * scale));

      let curW = bitmap.width;
      let curH = bitmap.height;
      let canvas = draw(bitmap, curW, curH);

      // Halve until within 2× of the target, then land exactly on it.
      while (curW > outW * 2 && curH > outH * 2) {
        const nextW = Math.max(outW, Math.floor(curW / 2));
        const nextH = Math.max(outH, Math.floor(curH / 2));
        canvas = draw(canvas, nextW, nextH);
        curW = nextW;
        curH = nextH;
      }
      if (curW !== outW || curH !== outH) canvas = draw(canvas, outW, outH);

      const out = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, 'image/png')
      );
      return out ? URL.createObjectURL(out) : URL.createObjectURL(blob);
    } finally {
      bitmap.close?.();
    }
  } catch {
    return URL.createObjectURL(blob);
  }
}

/** Draws a source onto a new high-quality-smoothed canvas of the given size. */
function draw(
  source: CanvasImageSource,
  width: number,
  height: number
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas unavailable');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(source, 0, 0, width, height);
  return canvas;
}
