export class ApiRequestError extends Error {
  constructor(
    readonly status: number,
    /** The backend's error code, e.g. PAYLOAD_TOO_LARGE. */
    readonly code: string | undefined,
  ) {
    super(`HTTP ${status}${code ? ` ${code}` : ""}`);
    this.name = "ApiRequestError";
  }
}

export async function post<T>(path: string, body: object): Promise<T> {
  const res = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const json = await res.json().catch(() => null);
  if (!res.ok) throw new ApiRequestError(res.status, json?.error?.code);
  return json as T;
}
