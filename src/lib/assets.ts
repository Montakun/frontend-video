import { ApiRequestError } from "./api";
import { readMediaMetadata } from "./media-metadata";

/** A file in the library, as the backend returns it (backend src/modules/assets). */
export interface Asset {
  id: string;
  kind: "video" | "image" | "audio";
  source: "ai" | "upload" | "library";
  name: string;
  mime: string;
  durationSec: number | null;
  width: number | null;
  height: number | null;
  url: string;
  thumbnailUrl: string | null;
  createdAt: string;
}

async function post<T>(path: string, body: object): Promise<T> {
  const res = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const json = await res.json().catch(() => null);
  if (!res.ok) throw new ApiRequestError(res.status, json?.error?.code);
  return json as T;
}

/** Sends a file straight to storage and returns its key. It is not in the library yet. */
export async function putLibraryFile(file: Blob, fileName: string): Promise<string> {
  const signed = await post<{
    key: string;
    uploadUrl: string;
    method: string;
    headers: Record<string, string>;
  }>("/api/uploads", { fileName, mime: file.type, size: file.size, purpose: "library" });
  const put = await fetch(signed.uploadUrl, {
    method: signed.method,
    headers: signed.headers,
    body: file,
  });
  if (!put.ok) throw new ApiRequestError(put.status, undefined);
  return signed.key;
}

/**
 * Adds an uploaded file to the library: reads its length and size, makes a thumbnail and sends
 * both. `key` is what putLibraryFile returned for this file.
 */
export async function finalizeUpload(key: string, file: File): Promise<Asset> {
  const { thumbnail, durationSec, width, height } = await readMediaMetadata(file);
  const thumbnailKey = thumbnail && (await putLibraryFile(thumbnail, "thumbnail.jpg"));
  return post<Asset>("/api/assets", {
    key,
    name: file.name,
    durationSec,
    width,
    height,
    thumbnailKey,
  });
}

/** The newest files of one kind in the viewer's library. */
export async function listAssets(kind: Asset["kind"], signal: AbortSignal): Promise<Asset[]> {
  const res = await fetch(`/api/assets?kind=${kind}&limit=30`, { signal, cache: "no-store" });
  if (!res.ok) throw new ApiRequestError(res.status, undefined);
  return ((await res.json()) as { items: Asset[] }).items;
}

/** Pictures a clip can start from. The backend refuses others, such as GIF. */
export const FRAME_TYPES = ["image/png", "image/jpeg", "image/webp"];
