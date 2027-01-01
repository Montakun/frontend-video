"use client";

import { useCallback, useEffect, useState } from "react";
import { fetchGenerateOptions, type GenerateOptions } from "../lib/generate";

/**
 * What the viewer can generate now, or null while unknown (loading, signed out, offline). Asked
 * again when the window comes back into view, because the team shares its quota. Call `refresh`
 * after a clip is started or has failed.
 */
export function useGenerateOptions() {
  const [options, setOptions] = useState<GenerateOptions | null>(null);
  const [asked, setAsked] = useState(0);
  const refresh = useCallback(() => setAsked((n) => n + 1), []);

  useEffect(() => {
    const abort = new AbortController();
    fetchGenerateOptions(abort.signal).then(setOptions, () => {
      if (!abort.signal.aborted) setOptions(null);
    });
    return () => abort.abort();
  }, [asked]);

  useEffect(() => {
    window.addEventListener("focus", refresh);
    return () => window.removeEventListener("focus", refresh);
  }, [refresh]);

  return { options, refresh };
}
