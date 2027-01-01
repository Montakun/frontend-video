"use client";

import { useState } from "react";
import { ApiRequestError } from "../lib/api";
import { startGeneration } from "../lib/generate";
import type { GenerationJob } from "../lib/jobs";

const WHY: Record<string, string> = {
  QUOTA_EXCEEDED: "No shots left for today. You can still use this one.",
  BUDGET_EXCEEDED: "New shots are paused this month. You can still use this one.",
};

/**
 * Below the Generate button when the answer is a clip that existed already (Figma D16), else
 * nothing. `onMakeNew` gets the job of the new clip, to follow with useJobPolling().
 */
export function ReusedClip({
  job,
  onUse,
  onMakeNew,
}: {
  job: GenerationJob;
  onUse: () => void;
  onMakeNew: (job: GenerationJob) => void;
}) {
  const [sending, setSending] = useState(false);
  const [why, setWhy] = useState<string | null>(null);
  if (!job.cached) return null;

  async function makeNew() {
    setSending(true);
    setWhy(null);
    try {
      onMakeNew(await startGeneration(job, { fresh: true }));
    } catch (err) {
      const code = err instanceof ApiRequestError ? err.code : undefined;
      setWhy(WHY[code ?? ""] ?? "That did not work. Try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="border-shell-line mt-3 flex flex-col items-start gap-2 border-t pt-3">
      <div role="status" className="flex flex-col gap-2">
        <p className="text-sm font-semibold">This exact shot already exists</p>
        <p className="text-on-shell-muted text-xs leading-relaxed">
          Same prompt, model and length. Using it again is free and does not count as one of
          today&rsquo;s shots.
        </p>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onUse}
          className="bg-paper text-ink rounded-control h-[30px] px-2.5 text-xs font-semibold"
        >
          Use it, free
        </button>
        <button
          type="button"
          disabled={sending}
          onClick={() => void makeNew()}
          className="border-shell-control rounded-control hover:bg-shell-3 h-[30px] border px-2.5 text-xs font-semibold disabled:opacity-60"
        >
          {sending ? "Sending…" : "Make a new one · 1 shot"}
        </button>
      </div>
      {why && (
        <p role="alert" className="text-shell-error text-xs">
          {why}
        </p>
      )}
    </div>
  );
}
