// Writes a cursive "m" into the browser tab icon, stroke by stroke, once on load.
// The static /favicon.svg is the same path fully drawn, so the end state matches it.

type Point = [number, number];
type Cubic = [Point, Point, Point, Point];

// Keep in sync with public/favicon.svg (64x64 viewBox).
const SEGMENTS: Cubic[] = [
  [[6, 42], [9, 36], [12, 25], [15, 19]],
  [[15, 19], [15, 28], [15, 38], [15, 45]],
  [[15, 45], [15, 28], [19, 19], [25, 19]],
  [[25, 19], [30, 19], [32, 23], [32, 29]],
  [[32, 29], [32, 35], [32, 40], [32, 45]],
  [[32, 45], [32, 28], [36, 19], [42, 19]],
  [[42, 19], [47, 19], [49, 23], [49, 29]],
  [[49, 29], [49, 33], [49, 37], [49, 41]],
  [[49, 41], [49, 46], [52, 47], [58, 42]],
];

const SIZE = 64;
const STROKE_WIDTH = 6.5;
const INK = '#F0EAD6';
const DURATION_MS = 2200;

const bezierPoint = ([p0, c1, c2, p1]: Cubic, t: number): Point => {
  const u = 1 - t;
  const a = u * u * u;
  const b = 3 * u * u * t;
  const c = 3 * u * t * t;
  const d = t * t * t;
  return [
    a * p0[0] + b * c1[0] + c * c2[0] + d * p1[0],
    a * p0[1] + b * c1[1] + c * c2[1] + d * p1[1],
  ];
};

// Flatten the curves into a polyline with cumulative lengths so we can draw
// "the first N units" of the stroke.
const samplePath = (stepsPerSegment = 32) => {
  const points: Point[] = [SEGMENTS[0][0]];
  const lengths: number[] = [0];
  for (const segment of SEGMENTS) {
    for (let i = 1; i <= stepsPerSegment; i++) {
      const point = bezierPoint(segment, i / stepsPerSegment);
      const prev = points[points.length - 1];
      lengths.push(
        lengths[lengths.length - 1] +
          Math.hypot(point[0] - prev[0], point[1] - prev[1]),
      );
      points.push(point);
    }
  }
  return { points, lengths, total: lengths[lengths.length - 1] };
};

// Mostly constant pen speed (like real handwriting) with a slight
// ease in and out at the ends.
const pace = (t: number) => {
  const easeInOut = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  return 0.7 * t + 0.3 * easeInOut;
};

const drawFrame = (
  ctx: CanvasRenderingContext2D,
  path: ReturnType<typeof samplePath>,
  progress: number,
) => {
  ctx.clearRect(0, 0, SIZE, SIZE);

  const target = path.total * progress;
  if (target <= 0) {
    return;
  }

  ctx.strokeStyle = INK;
  ctx.lineWidth = STROKE_WIDTH;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(...path.points[0]);
  for (let i = 1; i < path.points.length; i++) {
    if (path.lengths[i] <= target) {
      ctx.lineTo(...path.points[i]);
      continue;
    }
    // Partial final step
    const [x0, y0] = path.points[i - 1];
    const [x1, y1] = path.points[i];
    const span = path.lengths[i] - path.lengths[i - 1];
    const t = span > 0 ? (target - path.lengths[i - 1]) / span : 0;
    ctx.lineTo(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t);
    break;
  }
  ctx.stroke();
};

/**
 * Animates the tab icon once. While it runs, the static icon links are taken
 * out of the document and a single dedicated link is updated each frame, so
 * the browser isn't re-choosing between several icons on every frame. Returns
 * a cleanup function that stops the animation and restores the static icons.
 */
export const animateFavicon = (): (() => void) => {
  const noop = () => {};

  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
    return noop;
  }

  const staticLinks = Array.from(
    document.querySelectorAll<HTMLLinkElement>('link[rel~="icon"]'),
  );
  const canvas = document.createElement('canvas');
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext('2d');
  if (staticLinks.length === 0 || !ctx) {
    return noop;
  }

  const animatedLink = document.createElement('link');
  animatedLink.rel = 'icon';
  animatedLink.type = 'image/png';

  const path = samplePath();
  let frameId = 0;
  let start = 0;
  let started = false;

  const showFrame = (progress: number) => {
    drawFrame(ctx, path, progress);
    animatedLink.href = canvas.toDataURL('image/png');
  };

  const tick = (now: number) => {
    if (!start) {
      start = now;
    }
    const t = Math.min((now - start) / DURATION_MS, 1);
    // The final frame is the finished "m", same as the static icon, so the
    // animated link is simply left in place once done.
    showFrame(pace(t));
    if (t < 1) {
      frameId = requestAnimationFrame(tick);
    }
  };

  const begin = () => {
    started = true;
    staticLinks.forEach((link) => link.remove());
    showFrame(0);
    document.head.appendChild(animatedLink);
    frameId = requestAnimationFrame(tick);
  };

  // If the page opened in a background tab, wait until it's first seen.
  const onVisible = () => {
    if (!document.hidden) {
      document.removeEventListener('visibilitychange', onVisible);
      begin();
    }
  };

  if (document.hidden) {
    document.addEventListener('visibilitychange', onVisible);
  } else {
    begin();
  }

  return () => {
    document.removeEventListener('visibilitychange', onVisible);
    cancelAnimationFrame(frameId);
    if (started) {
      animatedLink.remove();
      staticLinks.forEach((link) => document.head.appendChild(link));
    }
  };
};
