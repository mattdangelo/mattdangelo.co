// palettegen only samples 250,000 pixels when clustering, so reading back every
// pixel of a large photo (48 MP is ~190 MB of RGBA) just freezes the page. This
// shrinks the image first so the readback stays small.
const TARGET_PIXELS = 1_000_000;

// Returns a copy of the bitmap with at most TARGET_PIXELS pixels and closes
// the original, or returns the original if it is already small enough.
// Nearest-neighbour resizing keeps real pixel colours rather than blending
// neighbours, so the palette matches what sampling the full image would find.
export const shrinkImage = async (
  bitmap: ImageBitmap,
): Promise<ImageBitmap> => {
  const { width, height } = bitmap;
  const scale = Math.sqrt(TARGET_PIXELS / (width * height));
  if (scale >= 1) {
    return bitmap;
  }

  try {
    const resized = await createImageBitmap(bitmap, {
      resizeWidth: Math.max(1, Math.round(width * scale)),
      resizeHeight: Math.max(1, Math.round(height * scale)),
      resizeQuality: 'pixelated',
    });
    bitmap.close();
    return resized;
  } catch {
    // A browser that can't resize this way still gets a correct palette from
    // the full-size image, just more slowly.
    return bitmap;
  }
};
