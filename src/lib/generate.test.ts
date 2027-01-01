import { describe, expect, it } from "vitest";
import { tightestQuota } from "./generate";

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
