import type { Frame, Viewport, CanvasItem } from './types';

export const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/* ---------------- YouTube ---------------- */

/** Pulls the 11-char video id out of any common YouTube URL form. */
export function parseYouTubeId(input: string): string | null {
  const text = input.trim();
  if (/^[\w-]{11}$/.test(text)) return text;
  const m =
    text.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:embed|shorts|live|v)\/)([\w-]{11})/) ||
    text.match(/youtube(?:-nocookie)?\.com\/watch\?(?:.*&)?v=([\w-]{11})/);
  return m ? m[1] : null;
}

export const jitter = (n: number) => Math.round((Math.random() - 0.5) * n);

/** Best-effort title lookup through YouTube's oEmbed endpoint. */
export async function fetchYouTubeTitle(videoId: string): Promise<string> {
  try {
    const res = await fetch(
      `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${videoId}`)}`,
    );
    if (!res.ok) return '';
    const data = (await res.json()) as { title?: string };
    return data.title ?? '';
  } catch {
    return '';
  }
}

/* ---------------- Images ---------------- */

export const looksLikeImageUrl = (s: string) =>
  /^(https?:\/\/\S+\.(png|jpe?g|gif|webp|avif|svg)(\?\S*)?|data:image\/)/i.test(s.trim());



/**
 * Largest data URL an image item can hold. The API accepts JSON bodies up to
 * Express's default 100kb, and every save sends the item's full content.
 */
export const MAX_IMAGE_DATA_URL = 80_000;

/**
 * Reads an uploaded image into a data URL small enough to store on the item:
 * it is downscaled and re-encoded, stepping quality and size down until it
 * fits MAX_IMAGE_DATA_URL. GIFs/SVGs are kept as-is (so GIFs still animate)
 * and must already be small enough.
 */


/** Fits a natural size into a box no larger than `max` on its long side. */
export function fitSize(width: number, height: number, max = 320) {
  const s = Math.min(1, max / Math.max(width, height));
  return { w: Math.round(width * s), h: Math.round(height * s) };
}

/* ---------------- Geometry ---------------- */

export type Handle = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw';

export const HANDLES: Record<Handle, [number, number]> = {
  nw: [-1, -1],
  n: [0, -1],
  ne: [1, -1],
  e: [1, 0],
  se: [1, 1],
  s: [0, 1],
  sw: [-1, 1],
  w: [-1, 0],
};

/**
 * Resizes a rotated box from one of its handles. The handle's opposite
 * edge/corner stays put on screen, which is what makes resizing a rotated
 * element feel right. dx/dy are the pointer movement in board units.
 */
export function resizeFrame(
  start: Frame,
  handle: Handle,
  dx: number,
  dy: number,
  keepAspect: boolean,
  min = 40,
): Pick<Frame, 'x' | 'y' | 'w' | 'h'> {
  const [hx, hy] = HANDLES[handle];
  const t = (start.rotation * Math.PI) / 180;
  const cos = Math.cos(t);
  const sin = Math.sin(t);

  // pointer delta in the element's own (unrotated) axes
  const lx = dx * cos + dy * sin;
  const ly = -dx * sin + dy * cos;

  let w = start.w + hx * lx;
  let h = start.h + hy * ly;

  if (keepAspect) {
    const ratio = start.w / start.h;
    if (hx !== 0 && hy !== 0) {
      if (w / start.w > h / start.h) h = w / ratio;
      else w = h * ratio;
    } else if (hx !== 0) h = w / ratio;
    else w = h * ratio;
    const grow = Math.max(1, min / w, min / h);
    w *= grow;
    h *= grow;
  } else {
    w = Math.max(min, w);
    h = Math.max(min, h);
  }

  // shift the centre so the anchored side doesn't move
  const dcx = hx === 0 ? 0 : (hx * (w - start.w)) / 2;
  const dcy = hy === 0 ? 0 : (hy * (h - start.h)) / 2;
  const cx = start.x + start.w / 2 + dcx * cos - dcy * sin;
  const cy = start.y + start.h / 2 + dcx * sin + dcy * cos;

  return { x: cx - w / 2, y: cy - h / 2, w, h };
}

/** Normalises an angle to (-180, 180]. */
export function normaliseAngle(deg: number): number {
  let a = deg % 360;
  if (a > 180) a -= 360;
  if (a <= -180) a += 360;
  return Math.round(a * 10) / 10;
}

/* ---------------- Board ---------------- */

export const BACKGROUNDS = [
  { key: 'preset:cork', label: 'Cork' },
  { key: 'preset:metal', label: 'Brushed metal' },
  { key: 'preset:dots', label: 'Dot grid' },
  { key: 'preset:chalk', label: 'Chalkboard' },
] as const;

export const MIN_ZOOM = 0.2;
export const MAX_ZOOM = 3;

export function fitViewport(items: CanvasItem[], width: number, height: number): Viewport {
  // default no items view port size 
  if (!items.length) return { x: width / 2, y: height / 2, zoom: 1 };

  // get min and max from all items on the canvas
  const minX = Math.min(...items.map((i) => i.content.x));
  const minY = Math.min(...items.map((i) => i.content.y));
  const maxX = Math.max(...items.map((i) => i.content.x + i.content.w));
  const maxY = Math.max(...items.map((i) => i.content.y + i.content.h));

  const pad = 40;
  const zoom = clamp(
    Math.min((width - pad * 2) / (maxX - minX), (height - pad * 2) / (maxY - minY)),
    MIN_ZOOM,
    1.25,
  );
  
  return {
    zoom,
    x: width / 2 - ((minX + maxX) / 2) * zoom,
    y: height / 2 - ((minY + maxY) / 2) * zoom,
  };
}

export function backgroundColor(bg: string): string {
  switch (bg) {
    case 'preset:metal': return '#9c9d9b';
    case 'preset:dots': return '#f3efe7';
    case 'preset:chalk': return '#2e3b34';
    default: return '#b78656'; // cork
  }
}

/* ---------------- Misc ---------------- */

// export const isTypingTarget = (el: EventTarget | null) =>
//   el instanceof HTMLElement &&
//   (el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName));

export function todayISO(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
