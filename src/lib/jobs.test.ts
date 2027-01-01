import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { JobRequestError, pollJob, type GenerationJob } from "./jobs";

const job = (status: GenerationJob["status"]) => ({ id: "j1", status }) as GenerationJob;

describe("pollJob", () => {
  const load = vi.fn<(signal: AbortSignal) => Promise<GenerationJob>>();
  const onJob = vi.fn();
  const onError = vi.fn();
  let stop = () => {};
  const start = () => (stop = pollJob({ load, onJob, onError }));

  beforeEach(() => {
    vi.useFakeTimers();
    load.mockReset().mockResolvedValue(job("running"));
    onJob.mockReset();
    onError.mockReset();
  });
  afterEach(() => {
    stop();
    vi.useRealTimers();
  });

  it("asks every 3 s for 30 s, then every 5 s", async () => {
    const t0 = Date.now();
    const at: number[] = [];
    load.mockImplementation(async () => {
      at.push((Date.now() - t0) / 1000);
      return job("running");
    });
    start();
    await vi.advanceTimersByTimeAsync(45_000);
    expect(at).toEqual([0, 3, 6, 9, 12, 15, 18, 21, 24, 27, 30, 35, 40, 45]);
  });

  it.each(["done", "failed", "canceled"] as const)("stops when the job is %s", async (status) => {
    load.mockResolvedValueOnce(job("queued")).mockResolvedValueOnce(job(status));
    start();
    await vi.advanceTimersByTimeAsync(60_000);
    expect(load).toHaveBeenCalledTimes(2);
    expect(onJob).toHaveBeenLastCalledWith(job(status));
  });

  it("waits for a slow answer before asking again", async () => {
    let answer = (_: GenerationJob) => {};
    load.mockImplementationOnce(() => new Promise((ok) => (answer = ok)));
    start();
    await vi.advanceTimersByTimeAsync(20_000);
    expect(load).toHaveBeenCalledTimes(1);
    answer(job("running"));
    await vi.advanceTimersByTimeAsync(3_000);
    expect(load).toHaveBeenCalledTimes(2);
  });

  it("goes on after a network or server error", async () => {
    load
      .mockRejectedValueOnce(new TypeError("Failed to fetch"))
      .mockRejectedValueOnce(new JobRequestError(500))
      .mockResolvedValueOnce(job("done"));
    start();
    await vi.advanceTimersByTimeAsync(6_000);
    expect(onError).toHaveBeenCalledTimes(2);
    expect(onJob).toHaveBeenCalledWith(job("done"));
  });

  it.each([401, 403, 404])("gives up on HTTP %d", async (status) => {
    load.mockRejectedValue(new JobRequestError(status));
    start();
    await vi.advanceTimersByTimeAsync(60_000);
    expect(load).toHaveBeenCalledTimes(1);
    expect(onError).toHaveBeenCalledTimes(1);
  });

  it("says nothing more once stopped, even with a request on the way", async () => {
    let answer = (_: GenerationJob) => {};
    load.mockImplementationOnce(() => new Promise((ok) => (answer = ok)));
    start();
    stop();
    expect(load.mock.calls[0]![0].aborted).toBe(true);
    answer(job("running"));
    await vi.advanceTimersByTimeAsync(60_000);
    expect(onJob).not.toHaveBeenCalled();
    expect(load).toHaveBeenCalledTimes(1);
  });
});
