/** What the editor must know about a file before it can go on the timeline. */
export interface MediaMetadata {
  kind: "video" | "image" | "audio";
  durationSec?: number;
  width?: number;
  height?: number;
  /** A small JPEG of the picture, or of a frame near the start of a video. */
  thumbnail?: Blob;
}

/** The browser cannot decode this file (damaged, or a codec it does not have). */
export class UnreadableMediaError extends Error {
  constructor(fileName: string) {
    super(`Cannot read ${fileName}`);
    this.name = "UnreadableMediaError";
  }
}

const THUMBNAIL_MAX_SIDE = 480;
const TIMEOUT_MS = 20_000;

/** The size that fits in a square of `max`, keeping the shape. Small pictures are not enlarged. */
export function fitWithin(width: number, height: number, max: number) {
  const scale = Math.min(1, max / Math.max(width, height));
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

export function mediaKind(mime: string): MediaMetadata["kind"] | null {
  const kind = mime.split("/")[0];
  return kind === "video" || kind === "image" || kind === "audio" ? kind : null;
}

function drawThumbnail(source: CanvasImageSource, width: number, height: number) {
  const size = fitWithin(width, height, THUMBNAIL_MAX_SIDE);
  const canvas = Object.assign(document.createElement("canvas"), size);
  canvas.getContext("2d")!.drawImage(source, 0, 0, size.width, size.height);
  return new Promise<Blob | undefined>((done) =>
    canvas.toBlob((blob) => done(blob ?? undefined), "image/jpeg", 0.8),
  );
}

/** Resolves on `event`; rejects when the element reports an error or takes too long. */
function once(el: HTMLMediaElement, event: string) {
  return new Promise<void>((resolve, reject) => {
    const signal = AbortSignal.timeout(TIMEOUT_MS);
    el.addEventListener(event, () => resolve(), { once: true, signal });
    el.addEventListener("error", () => reject(el.error), { once: true, signal });
    signal.addEventListener("abort", () => reject(signal.reason), { once: true });
  });
}

/** Files from MediaRecorder say Infinity until the browser has looked for their end. */
async function realDuration(el: HTMLMediaElement) {
  if (el.duration === Infinity) {
    const known = once(el, "durationchange");
    el.currentTime = Number.MAX_SAFE_INTEGER;
    await known;
  }
  return el.duration;
}

async function readTimed(file: File, kind: "video" | "audio"): Promise<MediaMetadata> {
  const url = URL.createObjectURL(file);
  const el = document.createElement(kind);
  try {
    const loaded = once(el, "loadeddata");
    el.muted = true;
    el.preload = "auto";
    el.src = url;
    await loaded;
    const durationSec = await realDuration(el);
    if (!(el instanceof HTMLVideoElement)) return { kind, durationSec };

    // The very first frame is often black.
    const seeked = once(el, "seeked");
    el.currentTime = Math.min(1, durationSec / 2);
    await seeked;
    const { videoWidth: width, videoHeight: height } = el;
    return { kind, durationSec, width, height, thumbnail: await drawThumbnail(el, width, height) };
  } finally {
    el.removeAttribute("src");
    el.load();
    URL.revokeObjectURL(url);
  }
}

async function readImage(file: File): Promise<MediaMetadata> {
  const bitmap = await createImageBitmap(file);
  try {
    const { width, height } = bitmap;
    return { kind: "image", width, height, thumbnail: await drawThumbnail(bitmap, width, height) };
  } finally {
    bitmap.close();
  }
}

export async function readMediaMetadata(file: File): Promise<MediaMetadata> {
  const kind = mediaKind(file.type);
  try {
    if (kind === "image") return await readImage(file);
    if (kind) return await readTimed(file, kind);
  } catch (cause) {
    throw Object.assign(new UnreadableMediaError(file.name), { cause });
  }
  throw new UnreadableMediaError(file.name);
}
