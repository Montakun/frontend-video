"use client";

import { useGenerateOptions } from "../hooks/use-generate-options";
import { tightestQuota } from "../lib/generate";

/** "7 of 10 clips left today", for the Generate panel. Nothing while the number is unknown. */
export function QuotaLeft() {
  const { options } = useGenerateOptions();
  if (!options) return null;
  const { remaining, limit, scope } = tightestQuota(options.quota);
  const reset = new Date(options.quota.resetAt).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
  return (
    <p role="status" className="text-on-shell-muted mt-3 text-xs">
      <span className="text-on-shell font-mono tabular-nums">
        {remaining} of {limit}
      </span>{" "}
      {scope === "team" ? "team clips" : "clips"} left today
      {remaining === 0 && `. More at ${reset}`}
    </p>
  );
}
