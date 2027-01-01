import { ApiRequestError, post } from "./api";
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

/** The viewer's pictures, newest first. `cursor` is `nextCursor` of the page before. */
export async function fetchPictures(cursor: string | null, signal: AbortSignal) {
  const query = new URLSearchParams({ kind: "image", limit: "12", ...(cursor ? { cursor } : {}) });
  const res = await fetch(`/api/assets?${query}`, { signal, cache: "no-store" });
  if (!res.ok) throw new ApiRequestError(res.status, undefined);
  return (await res.json()) as { items: Asset[]; nextCursor: string | null };
}

/** The bytes of a picture in the library. Storage must allow this site to read it (CORS). */
export async function downloadPicture({ url, name, mime }: Asset): Promise<File> {
  const res = await fetch(url);
  if (!res.ok) throw new ApiRequestError(res.status, undefined);
  return new File([await res.blob()], name, { type: mime });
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
