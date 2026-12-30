"use client";

import { useGenerateOptions } from "../hooks/use-generate-options";
import { tightestQuota } from "../lib/generate";

/** "7 of 10 shots left today", for the header of the project pages (Figma K01, J01). */
export function QuotaLeft() {
  const { options } = useGenerateOptions();
  if (!options) return null;
  const { remaining, limit, scope } = tightestQuota(options.quota);
  return (
    <p role="status" className="text-on-shell-muted text-[13px]">
      {remaining} of {limit} {scope === "team" && "team "}shots left today
    </p>
  );
}

/**
 * Below the Generate button once nothing is left today (Figma D18, D19), else nothing. The button
 * to keep the prompt shows when the panel can do that.
 */
export function QuotaUsedUp({ onSavePrompt }: { onSavePrompt?: () => void }) {
  const { options } = useGenerateOptions();
  if (!options) return null;
  const { user, resetAt } = options.quota;
  const { remaining, limit, used, scope } = tightestQuota(options.quota);
  if (remaining > 0) return null;
  const time = new Date(resetAt).toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return (
    <div
      role="status"
      className="border-shell-line mt-3 flex flex-col items-start gap-2 border-t pt-3"
    >
      <p className="text-sm font-semibold">
        {scope === "team"
          ? `Your team has used ${used} of ${limit} shots`
          : `You have made all ${limit} shots for today`}
      </p>
      <p className="text-on-shell-muted text-xs leading-relaxed">
        {scope === "team"
          ? `You made ${user.used}. The whole team can generate again at ${time}.`
          : `More at ${time}. You can still edit and export.`}
      </p>
      {onSavePrompt && (
        <button
          type="button"
          onClick={onSavePrompt}
          className="border-shell-control rounded-control hover:bg-shell-3 h-[30px] border px-2.5 text-xs font-semibold"
        >
          Save the prompt for tomorrow
        </button>
      )}
    </div>
  );
}
