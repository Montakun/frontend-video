"use client";

import { useEffect, useState } from "react";
import { fetchJob, pollJob, type GenerationJob } from "../lib/jobs";

interface JobState {
  job: GenerationJob | null;
  /** The last request failed. Cleared by the next answer; `job` keeps its last known value. */
  error: unknown;
}

const EMPTY: JobState = { job: null, error: null };

/** Follows a generation job until it ends. Pass null when there is no job to follow. */
export function useJobPolling(jobId: string | null): JobState {
  const [state, setState] = useState<JobState & { jobId: string | null }>({
    jobId: null,
    ...EMPTY,
  });

  useEffect(() => {
    if (!jobId) return;
    return pollJob({
      load: (signal) => fetchJob(jobId, signal),
      onJob: (job) => setState({ jobId, job, error: null }),
      onError: (error) =>
        setState((s) => ({ jobId, job: s.jobId === jobId ? s.job : null, error })),
    });
  }, [jobId]);

  // Until the first answer for a new id, the state still holds the previous job.
  return state.jobId === jobId ? { job: state.job, error: state.error } : EMPTY;
}
