import type { PostHog } from "posthog-js/dist/module.slim.no-external";

/**
 * Errors in the browser go to PostHog (MON-76), the way frontend-prompts does it in its
 * src/lib/analytics.ts. Off without NEXT_PUBLIC_POSTHOG_KEY, and for a browser that asks not to be
 * tracked. PostHog's code is downloaded only when something breaks.
 */
const KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY;

/** One broken page can throw in a loop. */
const MAX_ERRORS = 5;
let count = 0;
const seen = new Set<string>();

/** What PostHog needs to count people and visits. The SDK adds much more; none of it is sent. */
const NEEDED = [
  "token",
  "distinct_id",
  "$device_id",
  "$session_id",
  "$insert_id",
  "$time",
  "$lib",
  "$lib_version",
  "$process_person_profile",
  "$exception_level",
];

function allowed(): boolean {
  if (!KEY || typeof window === "undefined") return false;
  const n = navigator as Navigator & { globalPrivacyControl?: boolean };
  return n.doNotTrack !== "1" && n.globalPrivacyControl !== true;
}

/** Not ours to fix: browser noise, and scripts of extensions, which have no file of this site. */
const worthSending = (e: Error) =>
  !/^(Script error|ResizeObserver loop)/.test(e.message) &&
  Boolean(e.stack?.includes(window.location.origin));

/** Messages may quote an address with its query, or an e-mail address. */
export const scrub = (text: string) =>
  text
    .replace(/(https?:\/\/[^\s?#"')]+)[?#][^\s"')]*/g, "$1")
    .replace(/[^\s@<>"']+@[^\s@<>"']+\.[a-z]{2,}/gi, "<email>")
    .slice(0, 500);

const scrubAll = (v: unknown): unknown => {
  if (typeof v === "string") return scrub(v);
  if (Array.isArray(v)) return v.map(scrubAll);
  if (v && typeof v === "object")
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, scrubAll(x)]));
  return v;
};

/** The properties of an event, cut down to what we said we send. */
export function onlyNeeded(properties: Record<string, unknown>): Record<string, unknown> {
  return {
    ...Object.fromEntries(NEEDED.filter((k) => k in properties).map((k) => [k, properties[k]])),
    $exception_list: scrubAll(properties.$exception_list),
    section: "video",
    $geoip_disable: true,
    // PostHog adds the address of the caller when this is not there.
    $ip: null,
  };
}

let client: Promise<PostHog> | undefined;
function load(): Promise<PostHog> {
  client ??= Promise.all([
    import("posthog-js/dist/module.slim.no-external"),
    import("posthog-js/dist/extension-bundles"),
  ]).then(([{ posthog }, { ErrorTrackingExtensions }]) => {
    posthog.init(KEY!, {
      api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com",
      extensionClasses: ErrorTrackingExtensions,
      persistence: "localStorage",
      person_profiles: "never",
      respect_dnt: true,
      autocapture: false,
      capture_pageview: false,
      capture_pageleave: false,
      capture_performance: false,
      disable_session_recording: true,
      disable_surveys: true,
      advanced_disable_flags: true,
      disable_external_dependency_loading: true,
      before_send: (e) =>
        e?.event === "$exception"
          ? { ...e, properties: onlyNeeded(e.properties), $set: undefined, $set_once: undefined }
          : null,
    });
    return posthog;
  });
  return client;
}

export function reportError(error: unknown): void {
  if (!allowed() || !(error instanceof Error) || !worthSending(error)) return;
  const id = `${error.name}: ${error.message}`;
  if (seen.has(id) || count >= MAX_ERRORS) return;
  seen.add(id);
  count++;
  load()
    .then((posthog) => posthog.captureException(error))
    // A blocker, or no network: the editor works the same without it.
    .catch(() => undefined);
}

/** Errors nobody caught. React's own go through error.tsx. */
export function watchErrors(): () => void {
  const onError = (e: ErrorEvent) => reportError(e.error);
  const onRejection = (e: PromiseRejectionEvent) => reportError(e.reason);
  window.addEventListener("error", onError);
  window.addEventListener("unhandledrejection", onRejection);
  return () => {
    window.removeEventListener("error", onError);
    window.removeEventListener("unhandledrejection", onRejection);
  };
}
