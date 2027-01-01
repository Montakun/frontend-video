import { ApiRequestError } from "./api";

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

/** The limit that will be reached first: the person's own, or the one shared with the team. */
export function tightestQuota({ user, team }: GenerateOptions["quota"]) {
  return team && team.remaining < user.remaining
    ? { ...team, scope: "team" as const }
    : { ...user, scope: "user" as const };
}
