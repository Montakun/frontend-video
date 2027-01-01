"use client";

import { useEffect, useRef, useState } from "react";
import { cropArea, cropPicture, type Aspect, type Point } from "../lib/crop";
import { PictureIcon } from "./icons";

/** Size of the stage in the design; the part that is used is as large as fits in it. */
const STAGE = { width: 574, height: 321 };
const MAX_ZOOM = 3;
const ARROWS: Record<string, Point> = {
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
};

/** Chooses which part of a picture becomes the first frame (Figma D24). */
export function CropDialog({
  picture,
  name,
  aspect,
  onCancel,
  onCrop,
}: {
  picture: HTMLImageElement;
  name: string;
  aspect: Aspect;
  onCancel: () => void;
  onCrop: (file: File) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const size = { width: picture.naturalWidth, height: picture.naturalHeight };
  const [zoom, setZoom] = useState(1);
  const [center, setCenter] = useState<Point>({ x: size.width / 2, y: size.height / 2 });
  const [failed, setFailed] = useState(false);
  const area = cropArea(size, aspect, zoom, center);
  const scale = Math.min(STAGE.height / area.height, STAGE.width / area.width);
  const frame = { width: area.width * scale, height: area.height * scale };

  useEffect(() => dialog.current?.showModal(), []);

  /** In screen pixels, starting from where the picture really is, not from a clamped wish. */
  const move = (dx: number, dy: number) =>
    setCenter({ x: area.center.x + dx / scale, y: area.center.y + dy / scale });

  async function use() {
    try {
      onCrop(await cropPicture(picture, area, name));
    } catch {
      setFailed(true);
    }
  }

  return (
    <dialog
      ref={dialog}
      onCancel={(e) => {
        e.preventDefault();
        onCancel();
      }}
      aria-labelledby="crop-title"
      className="bg-shell-2 text-on-shell border-shell-control m-auto w-[620px] max-w-[calc(100vw-2rem)] rounded border p-[22px] shadow-[0_24px_60px_#000000ba] backdrop:bg-black/60"
    >
      <h2 id="crop-title" className="text-[30px] leading-tight font-semibold tracking-[-0.3px]">
        Choose the part for the first frame
      </h2>
      <div
        role="group"
        tabIndex={0}
        aria-label="Picture. Drag it, or move it with the arrow keys."
        onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) move(-e.movementX, -e.movementY);
        }}
        onKeyDown={(e) => {
          const by = ARROWS[e.key];
          if (!by) return;
          e.preventDefault();
          move(by.x * 12, by.y * 12);
        }}
        className="relative mt-3.5 cursor-grab touch-none overflow-hidden bg-[#0b0a09] active:cursor-grabbing"
        style={{ height: STAGE.height }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- a local file */}
        <img
          src={picture.src}
          alt=""
          draggable={false}
          className="absolute max-w-none"
          style={{
            width: size.width * scale,
            left: `calc(50% - ${area.center.x * scale}px)`,
            top: STAGE.height / 2 - area.center.y * scale,
          }}
        />
        <div
          className="absolute top-1/2 left-1/2 -translate-1/2 shadow-[0_0_0_1000px_#0b0a09b0]"
          style={frame}
        />
      </div>
      <div className="mt-3.5 flex items-center gap-3">
        <PictureIcon size={16} />
        <input
          type="range"
          aria-label="Zoom"
          min={1}
          max={MAX_ZOOM}
          step={0.01}
          value={zoom}
          onChange={(e) => setZoom(Number(e.target.value))}
          className="accent-on-shell h-1 flex-1"
        />
        <PictureIcon size={24} />
      </div>
      <div className="mt-3.5 flex items-center gap-2.5 text-[13px]">
        <p role="status" className={failed ? "text-shell-error" : "text-on-shell-muted"}>
          {failed ? "This picture could not be cut. Try another one." : "Drag to choose the part"}
        </p>
        <button
          type="button"
          onClick={onCancel}
          className="border-shell-control rounded-control hover:bg-shell-3 ml-auto h-9 border px-3.5 font-semibold"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={() => void use()}
          className="bg-paper text-ink rounded-control h-9 px-3.5 font-semibold"
        >
          Use this picture
        </button>
      </div>
    </dialog>
  );
}
