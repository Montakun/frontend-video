export interface Size {
  width: number;
  height: number;
}
export interface Point {
  x: number;
  y: number;
}
export type Aspect = "9:16" | "16:9";

export const aspectRatio = (aspect: Aspect) => (aspect === "9:16" ? 9 / 16 : 16 / 9);

/** Close enough that nobody would see what is cut off. */
export const fitsAspect = ({ width, height }: Size, aspect: Aspect) =>
  Math.abs(width / height / aspectRatio(aspect) - 1) < 0.01;

/**
 * The part of a picture that is used: the largest of this shape at zoom 1, smaller when zoomed
 * in. `center` is where the person dragged to; it is moved back when the part would leave the
 * picture. Everything is in pixels of the picture.
 */
export function cropArea(picture: Size, aspect: Aspect, zoom: number, center: Point) {
  const ratio = aspectRatio(aspect);
  const width = Math.min(picture.width, picture.height * ratio) / zoom;
  const height = width / ratio;
  const keep = (at: number, size: number, max: number) =>
    Math.min(Math.max(at, size / 2), max - size / 2);
  const x = keep(center.x, width, picture.width);
  const y = keep(center.y, height, picture.height);
  return { x: x - width / 2, y: y - height / 2, width, height, center: { x, y } };
}

const MAX_SIDE = 1920;

/** Cuts the area out as a JPEG. Video models work at 720p, so more than 1920 px is wasted. */
export async function cropPicture(
  source: CanvasImageSource,
  area: Size & Point,
  name: string,
): Promise<File> {
  const scale = Math.min(1, MAX_SIDE / Math.max(area.width, area.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(area.width * scale);
  canvas.height = Math.round(area.height * scale);
  canvas
    .getContext("2d")!
    .drawImage(source, area.x, area.y, area.width, area.height, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", 0.92));
  if (!blob) throw new Error("The browser could not save the picture");
  return new File([blob], `${name.replace(/\.[^.]+$/, "")}.jpg`, { type: blob.type });
}
