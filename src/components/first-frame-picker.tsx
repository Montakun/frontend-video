"use client";

import { cx } from "@montaku/ui";
import { useEffect, useId, useState } from "react";
import { finalizeUpload, FRAME_TYPES, listAssets, putLibraryFile, type Asset } from "../lib/assets";

/**
 * Chooses the picture a clip starts from: one from the library, or a new upload, which is then in
 * the library too. Render it only when useGenerateOptions() says `imageToVideo`; send the chosen
 * asset's id as `imageAssetId` to POST /api/generate.
 */
export function FirstFramePicker({
  value,
  onChange,
}: {
  value: Asset | null;
  onChange: (picture: Asset | null) => void;
}) {
  const name = useId();
  const [pictures, setPictures] = useState<Asset[]>([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const abort = new AbortController();
    listAssets("image", abort.signal).then(
      (items) => setPictures(items.filter((a) => FRAME_TYPES.includes(a.mime))),
      () => {
        if (!abort.signal.aborted) setError("Could not load your pictures.");
      },
    );
    return () => abort.abort();
  }, []);

  async function upload(file: File) {
    setError(null);
    if (!FRAME_TYPES.includes(file.type)) return setError("Choose a PNG, JPEG or WebP picture.");
    setUploading(true);
    try {
      const picture = await finalizeUpload(await putLibraryFile(file, file.name), file);
      setPictures((all) => [picture, ...all]);
      onChange(picture);
    } catch {
      setError("The upload did not work. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <fieldset className="text-sm">
      <legend className="mb-2 font-medium">First frame</legend>
      <div className="grid max-h-56 grid-cols-4 gap-2 overflow-y-auto p-1">
        <label
          className={cx(
            "border-shell-line-strong text-on-shell-muted hover:bg-shell-3 relative grid aspect-square cursor-pointer place-items-center rounded border border-dashed text-center text-xs",
            "has-focus-visible:outline-focus-on-shell has-focus-visible:outline-2 has-focus-visible:outline-offset-2",
          )}
        >
          {uploading ? "Uploading…" : "Upload"}
          <input
            type="file"
            accept={FRAME_TYPES.join(",")}
            className="sr-only"
            disabled={uploading}
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (file) void upload(file);
            }}
          />
        </label>
        {pictures.map((p) => (
          <label
            key={p.id}
            className={cx(
              "bg-shell-2 relative aspect-square cursor-pointer overflow-hidden rounded",
              "has-checked:outline-focus-on-shell has-checked:outline-2",
              "has-focus-visible:outline-focus-on-shell has-focus-visible:outline-2 has-focus-visible:outline-offset-2",
            )}
          >
            <input
              type="radio"
              name={name}
              className="sr-only"
              checked={value?.id === p.id}
              onChange={() => onChange(p)}
            />
            {/* eslint-disable-next-line @next/next/no-img-element -- already a small thumbnail */}
            <img
              src={p.thumbnailUrl ?? p.url}
              alt={p.name}
              loading="lazy"
              className="size-full object-cover"
            />
          </label>
        ))}
      </div>
      {value && (
        <button
          type="button"
          onClick={() => onChange(null)}
          className="text-on-shell-muted mt-2 text-xs underline"
        >
          Start without a picture
        </button>
      )}
      {error && (
        <p role="alert" className="mt-2 text-xs">
          {error}
        </p>
      )}
    </fieldset>
  );
}
