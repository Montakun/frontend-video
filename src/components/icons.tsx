import type { SVGProps } from "react";

const base = (size: number): SVGProps<SVGSVGElement> => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  "aria-hidden": true,
  focusable: false,
});

export function PictureIcon({ size = 17 }: { size?: number }) {
  return (
    <svg {...base(size)} strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="16" rx="1" />
      <circle cx="15.5" cy="9" r="1.25" />
      <path d="m3 17 6-6 5 5 2.5-2.5L21 18" />
    </svg>
  );
}

export function CloseIcon({ size = 15 }: { size?: number }) {
  return (
    <svg {...base(size)} strokeLinecap="round">
      <path d="m5 5 14 14M19 5 5 19" />
    </svg>
  );
}
