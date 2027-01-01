import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiRequestError } from "./api";
import { startGeneration, tightestQuota } from "./generate";

const q = (used: number, limit: number) => ({ used, limit, remaining: limit - used });
const resetAt = "2026-12-04T17:00:00.000Z";

describe("tightestQuota", () => {
  it("shows the limit that will be reached first", () => {
    expect(tightestQuota({ user: q(3, 10), team: null, resetAt })).toMatchObject({
      scope: "user",
      remaining: 7,
    });
    expect(tightestQuota({ user: q(3, 10), team: q(28, 30), resetAt })).toMatchObject({
      scope: "team",
      remaining: 2,
    });
    expect(tightestQuota({ user: q(3, 10), team: q(23, 30), resetAt }).scope).toBe("user");
  });
});

describe("startGeneration", () => {
  afterEach(() => vi.unstubAllGlobals());
  const answer = (status: number, json: object) => {
    const fetch = vi.fn(async (_path: string, _init: RequestInit) =>
      Response.json(json, { status }),
    );
    vi.stubGlobal("fetch", fetch);
    return () => JSON.parse(String(fetch.mock.calls[0]![1].body));
  };
  const job = { prompt: "a cat", duration: 5, aspect: "9:16", imageAssetId: null } as const;

  it("takes the clip that exists, unless a new one is asked for", async () => {
    const sent = answer(201, { id: "j", cached: true });
    expect(await startGeneration(job)).toMatchObject({ cached: true });
    expect(sent()).toEqual({ prompt: "a cat", duration: 5, aspect: "9:16", fresh: false });
  });

  it("makes the same shot again from a job, with its picture and nothing else of it", async () => {
    const sent = answer(201, { id: "j" });
    const before = { ...job, imageAssetId: "pic", id: "old", status: "done", cached: true };
    await startGeneration(before, { fresh: true });
    expect(sent()).toEqual({
      prompt: "a cat",
      duration: 5,
      aspect: "9:16",
      imageAssetId: "pic",
      fresh: true,
    });
  });

  it("says why it was refused", async () => {
    answer(429, { error: { code: "QUOTA_EXCEEDED" } });
    const refused = await startGeneration(job).catch((e: unknown) => e);
    expect(refused).toBeInstanceOf(ApiRequestError);
    expect(refused).toMatchObject({ status: 429, code: "QUOTA_EXCEEDED" });
  });
});
