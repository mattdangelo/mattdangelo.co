interface Rgb {
  r: number;
  g: number;
  b: number;
}

// Colours with less difference than this between their strongest and weakest
// channels look grey, so their hue is meaningless.
const MIN_CHROMA = 20;

const chroma = ({ r, g, b }: Rgb) => Math.max(r, g, b) - Math.min(r, g, b);

const lightness = ({ r, g, b }: Rgb) => r * 299 + g * 587 + b * 114;

// Position on the colour wheel in degrees (0-360).
const hue = (color: Rgb) => {
  const { r, g, b } = color;
  const c = chroma(color);
  const max = Math.max(r, g, b);
  if (max === r) return (((g - b) / c) * 60 + 360) % 360;
  if (max === g) return ((b - r) / c) * 60 + 120;
  return ((r - g) / c) * 60 + 240;
};

// Puts similar colours next to each other: hues in rainbow order, then greys
// from dark to light.
export const sortByHue = <T extends Rgb>(colors: readonly T[]): T[] => {
  const greys = colors
    .filter((color) => chroma(color) < MIN_CHROMA)
    .sort((a, b) => lightness(a) - lightness(b));
  const hues = colors
    .filter((color) => chroma(color) >= MIN_CHROMA)
    .sort((a, b) => hue(a) - hue(b));

  // The colour wheel is a circle, so start after its widest gap. Otherwise
  // reds just below 360 and just above 0 end up at opposite ends.
  let start = 0;
  let widest = -1;
  hues.forEach((color, i) => {
    const previous = hues[(i + hues.length - 1) % hues.length];
    const gap = (hue(color) - hue(previous) + 360) % 360;
    if (gap > widest) {
      widest = gap;
      start = i;
    }
  });

  return [...hues.slice(start), ...hues.slice(0, start), ...greys];
};
