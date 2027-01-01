import type { Asset } from "./assets";

/** A generation job as the backend returns it (backend src/modules/video/jobs.ts). */
export interface GenerationJob {
  id: string;
  status: "queued" | "running" | "done" | "failed" | "canceled";
  progress: number | null;
  prompt: string;
  duration: 5 | 8;
  aspect: "16:9" | "9:16";
  imageAssetId: string | null;
  /** An earlier clip of the same request, handed out again: free, not one of today's shots. */
  cached: boolean;
  error: {
    code: "PROMPT_BLOCKED" | "PROVIDER_UNAVAILABLE" | "PROVIDER_ERROR" | "TIMEOUT";
  } | null;
  asset: Asset | null;
  createdAt: string;
  finishedAt: string | null;
}

export class JobRequestError extends Error {
  constructor(readonly status: number) {
    super(`GET /api/jobs: HTTP ${status}`);
  }
}

export async function fetchJob(id: string, signal: AbortSignal): Promise<GenerationJob> {
  const res = await fetch(`/api/jobs/${id}`, { signal, cache: "no-store" });
  if (!res.ok) throw new JobRequestError(res.status);
  return (await res.json()) as GenerationJob;
}

const FAST_MS = 3_000;
const SLOW_MS = 5_000;
const FAST_FOR_MS = 30_000;

const isFinal = (job: GenerationJob) =>
  job.status === "done" || job.status === "failed" || job.status === "canceled";

/** Signed out, not the owner, or no such job: asking again cannot help. */
const isHopeless = (err: unknown) =>
  err instanceof JobRequestError && [401, 403, 404].includes(err.status);

/**
 * Asks for a job now, then every 3 s for the first 30 s and every 5 s after that, until it is
 * done, failed or canceled. The next wait starts when an answer arrives, so slow requests never
 * pile up. A network or server error is reported and polling goes on.
 */
export function pollJob(opts: {
  load: (signal: AbortSignal) => Promise<GenerationJob>;
  onJob: (job: GenerationJob) => void;
  onError: (err: unknown) => void;
}): () => void {
  const abort = new AbortController();
  const startedAt = Date.now();
  let timer: ReturnType<typeof setTimeout> | undefined;

  async function tick() {
    try {
      const job = await opts.load(abort.signal);
      if (abort.signal.aborted) return;
      opts.onJob(job);
      if (isFinal(job)) return;
    } catch (err) {
      if (abort.signal.aborted) return;
      opts.onError(err);
      if (isHopeless(err)) return;
    }
    timer = setTimeout(tick, Date.now() - startedAt < FAST_FOR_MS ? FAST_MS : SLOW_MS);
  }
  void tick();

  return () => {
    abort.abort();
    clearTimeout(timer);
  };
}
