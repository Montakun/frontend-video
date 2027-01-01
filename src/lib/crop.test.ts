import { describe, expect, it } from "vitest";
import { cropArea, fitsAspect } from "./crop";

const wide = { width: 1600, height: 900 };
const middle = { x: 800, y: 450 };

describe("cropArea", () => {
  it("takes the largest part of the shape, from the middle", () => {
    expect(cropArea(wide, "9:16", 1, middle)).toMatchObject({
      x: 546.875,
      y: 0,
      width: 506.25,
      height: 900,
    });
    expect(cropArea({ width: 900, height: 1600 }, "16:9", 1, { x: 450, y: 800 })).toMatchObject({
      x: 0,
      width: 900,
      height: 506.25,
    });
  });

  it("gets smaller when zoomed in, with the same shape", () => {
    const a = cropArea(wide, "9:16", 2, middle);
    expect(a.height).toBe(450);
    expect(a.width / a.height).toBeCloseTo(9 / 16);
  });

  it("never leaves the picture", () => {
    const left = cropArea(wide, "9:16", 1, { x: -500, y: -500 });
    expect(left).toMatchObject({ x: 0, y: 0 });
    const right = cropArea(wide, "9:16", 2, { x: 9_999, y: 9_999 });
    expect(right.x + right.width).toBeCloseTo(wide.width);
    expect(right.y + right.height).toBeCloseTo(wide.height);
  });
});

describe("fitsAspect", () => {
  it("does not ask to crop a picture that already fits", () => {
    expect(fitsAspect({ width: 1080, height: 1920 }, "9:16")).toBe(true);
    expect(fitsAspect({ width: 1079, height: 1920 }, "9:16")).toBe(true);
    expect(fitsAspect({ width: 1200, height: 1920 }, "9:16")).toBe(false);
    expect(fitsAspect({ width: 1080, height: 1920 }, "16:9")).toBe(false);
  });
});
