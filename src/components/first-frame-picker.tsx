"use client";

import { useState, type ReactNode } from "react";
import { finalizeUpload, putLibraryFile, type Asset } from "../lib/assets";
import { fitsAspect, type Aspect } from "../lib/crop";
import { CropDialog } from "./crop-dialog";
import { CloseIcon, PictureIcon } from "./icons";

const TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_MB = 10;
const RULE = `Use JPG, PNG or WebP, up to ${MAX_MB} MB.`;

type Step =
  | { is: "ready" }
  | { is: "cropping"; picture: HTMLImageElement; file: File }
  | { is: "uploading"; name: string }
  | { is: "refused"; name: string; why: string };

async function openPicture(file: File): Promise<HTMLImageElement> {
  const picture = new Image();
  picture.src = URL.createObjectURL(file);
  await picture.decode();
  return picture;
}

/**
 * The picture a shot starts from (Figma D01, D23 to D26). A picture of another shape is cut to the
 * project's first. Uploaded pictures are in the library too; send the id as `imageAssetId` to
 * POST /api/generate. `available` is `imageToVideo` of useGenerateOptions().
 */
export function FirstFramePicker({
  value,
  onChange,
  aspect,
  available,
}: {
  value: Asset | null;
  onChange: (picture: Asset | null) => void;
  aspect: Aspect;
  available: boolean;
}) {
  const [step, setStep] = useState<Step>({ is: "ready" });

  async function choose(file: File) {
    const refuse = (why: string) => setStep({ is: "refused", name: file.name, why });
    if (file.size > MAX_MB * 1024 * 1024)
      return refuse(`${Math.ceil(file.size / 1024 / 1024)} MB. ${RULE}`);
    if (!TYPES.includes(file.type)) return refuse(RULE);
    try {
      const picture = await openPicture(file);
      if (!fitsAspect({ width: picture.naturalWidth, height: picture.naturalHeight }, aspect))
        return setStep({ is: "cropping", picture, file });
      URL.revokeObjectURL(picture.src);
    } catch {
      return refuse(`This file cannot be opened. ${RULE}`);
    }
    await upload(file);
  }

  async function upload(file: File) {
    setStep({ is: "uploading", name: file.name });
    try {
      onChange(await finalizeUpload(await putLibraryFile(file, file.name), file));
      setStep({ is: "ready" });
    } catch {
      setStep({ is: "refused", name: file.name, why: "The upload did not work. Try again." });
    }
  }

  function closeCrop() {
    if (step.is === "cropping") URL.revokeObjectURL(step.picture.src);
    setStep({ is: "ready" });
  }

  if (!available)
    return (
      <p className="border-shell-control rounded-control text-on-shell-muted flex h-10 items-center gap-2.5 border border-dashed px-[11px] text-[13px]">
        <PictureIcon />
        This model cannot start from a picture
      </p>
    );

  if (step.is === "refused")
    return (
      <Card
        name={step.name}
        note={<span className="text-shell-error">{step.why}</span>}
        alert
        onRemove={() => setStep({ is: "ready" })}
      />
    );
  if (step.is === "uploading") return <Card name={step.name} note="Uploading…" />;
  if (value)
    return (
      <Card
        name={value.name}
        note="First frame of the shot"
        thumbnail={value.thumbnailUrl ?? value.url}
        onRemove={() => onChange(null)}
      />
    );

  return (
    <>
      <label className="border-shell-control rounded-control hover:bg-shell-2 has-focus-visible:outline-focus-on-shell relative flex h-10 cursor-pointer items-center gap-2.5 border border-dashed px-[11px] text-[13px] font-medium has-focus-visible:outline-2 has-focus-visible:outline-offset-2">
        <PictureIcon />
        Add a first-frame image
        <input
          type="file"
          accept={TYPES.join(",")}
          className="sr-only"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (file) void choose(file);
          }}
        />
      </label>
      {step.is === "cropping" && (
        <CropDialog
          picture={step.picture}
          name={step.file.name}
          aspect={aspect}
          onCancel={closeCrop}
          onCrop={(file) => {
            closeCrop();
            void upload(file);
          }}
        />
      )}
    </>
  );
}

function Card({
  name,
  note,
  thumbnail,
  alert,
  onRemove,
}: {
  name: string;
  note: ReactNode;
  thumbnail?: string;
  alert?: boolean;
  onRemove?: () => void;
}) {
  return (
    <div
      role={alert ? "alert" : "status"}
      className="border-shell-control rounded-control flex items-center gap-[11px] border p-2"
    >
      <div className="bg-shell-3 grid h-[58px] w-[42px] shrink-0 place-items-center overflow-hidden rounded-[2px]">
        {thumbnail ? (
          // eslint-disable-next-line @next/next/no-img-element -- already a small thumbnail
          <img src={thumbnail} alt="" className="size-full object-cover" />
        ) : (
          <PictureIcon size={18} />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-semibold">{name}</p>
        <p className="text-on-shell-muted mt-[3px] text-xs">{note}</p>
      </div>
      {onRemove && (
        <button
          type="button"
          aria-label={`Remove ${name}`}
          onClick={onRemove}
          className="hover:bg-shell-3 rounded-control grid size-7 shrink-0 place-items-center"
        >
          <CloseIcon />
        </button>
      )}
    </div>
  );
}
