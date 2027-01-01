import { ApiRequestError, post } from "./api";
import type { GenerationJob } from "./jobs";

interface QuotaScope {
  limit: number;
  used: number;
  remaining: number;
}

/** GET /api/generate: what the Generate panel shows before anything is sent. */
export interface GenerateOptions {
  quota: { user: QuotaScope; team: QuotaScope | null; resetAt: string };
  /** The current model can start from a picture: show the first-frame picker. */
  imageToVideo: boolean;
}

export async function fetchGenerateOptions(signal: AbortSignal): Promise<GenerateOptions> {
  const res = await fetch("/api/generate", { signal, cache: "no-store" });
  if (!res.ok) throw new ApiRequestError(res.status, undefined);
  return (await res.json()) as GenerateOptions;
}

export type GenerateRequest = Pick<
  GenerationJob,
  "prompt" | "duration" | "aspect" | "imageAssetId"
>;

/**
 * Starts a clip. The same request as before answers with the clip that exists (`cached`), unless
 * `fresh` asks for a new one.
 */
export function startGeneration(
  { prompt, duration, aspect, imageAssetId }: GenerateRequest,
  { fresh = false } = {},
): Promise<GenerationJob> {
  return post<GenerationJob>("/api/generate", {
    prompt,
    duration,
    aspect,
    ...(imageAssetId ? { imageAssetId } : {}),
    fresh,
  });
}

/** The limit that will be reached first: the person's own, or the one shared with the team. */
export function tightestQuota({ user, team }: GenerateOptions["quota"]) {
  return team && team.remaining < user.remaining
    ? { ...team, scope: "team" as const }
    : { ...user, scope: "user" as const };
}
