import { describe, expect, it } from "vitest";
import { fitWithin, mediaKind } from "./media-metadata";

describe("fitWithin", () => {
  it("keeps the shape and never enlarges", () => {
    expect(fitWithin(1080, 1920, 480)).toEqual({ width: 270, height: 480 });
    expect(fitWithin(1920, 1080, 480)).toEqual({ width: 480, height: 270 });
    expect(fitWithin(100, 50, 480)).toEqual({ width: 100, height: 50 });
    expect(fitWithin(10_000, 3, 480)).toEqual({ width: 480, height: 1 });
  });
});

describe("mediaKind", () => {
  it("knows what the editor can use", () => {
    expect(mediaKind("video/quicktime")).toBe("video");
    expect(mediaKind("image/png")).toBe("image");
    expect(mediaKind("audio/mpeg")).toBe("audio");
    expect(mediaKind("application/pdf")).toBeNull();
    expect(mediaKind("")).toBeNull();
  });
});
