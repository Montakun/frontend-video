// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const init = vi.fn();
const captureException = vi.fn();
vi.mock("posthog-js/dist/module.slim.no-external", () => ({ posthog: { init, captureException } }));
vi.mock("posthog-js/dist/extension-bundles", () => ({ ErrorTrackingExtensions: {} }));

async function errors(key = "phc_test") {
  vi.resetModules();
  vi.stubEnv("NEXT_PUBLIC_POSTHOG_KEY", key);
  return import("./errors");
}
const settle = () => new Promise((r) => setTimeout(r, 20));
const ours = (message: string) => {
  const e = new Error(message);
  e.stack = `Error: ${message}\n    at f (${location.origin}/_next/static/chunks/a.js:1:2)`;
  return e;
};

beforeEach(() => {
  init.mockReset();
  captureException.mockReset();
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

it("reports each error once, at most five, and leaves out noise and extensions", async () => {
  const { reportError, watchErrors } = await errors();
  const stop = watchErrors();
  const theirs = new Error("x");
  theirs.stack = "Error\n at chrome-extension://abc/x.js:1:1";
  for (const e of [theirs, ours("ResizeObserver loop"), "text"]) reportError(e);
  await settle();
  expect(init).not.toHaveBeenCalled();
  window.dispatchEvent(new ErrorEvent("error", { error: ours("e0") }));
  for (let i = 0; i < 8; i++) reportError(ours(`e${i}`));
  await settle();
  expect(init).toHaveBeenCalledTimes(1);
  expect(captureException.mock.calls.map(([e]) => (e as Error).message)).toEqual([
    "e0",
    "e1",
    "e2",
    "e3",
    "e4",
  ]);
  stop();
});

it("is off without a key and with Do Not Track", async () => {
  (await errors("")).reportError(ours("a"));
  vi.stubGlobal("navigator", Object.assign(Object.create(navigator), { doNotTrack: "1" }));
  (await errors()).reportError(ours("a"));
  await settle();
  expect(init).not.toHaveBeenCalled();
});

it("sends no address, browser, query or e-mail address", async () => {
  const { onlyNeeded } = await errors();
  const sent = onlyNeeded({
    distinct_id: "random",
    $current_url: "https://video.montakun.com/p/1?token=secret",
    $raw_user_agent: "Mozilla",
    $exception_list: [{ value: "GET https://a.b/c?token=secret failed for an@example.com" }],
  });
  expect(sent).toEqual({
    distinct_id: "random",
    $exception_list: [{ value: "GET https://a.b/c failed for <email>" }],
    section: "video",
    $geoip_disable: true,
    $ip: null,
  });
});
