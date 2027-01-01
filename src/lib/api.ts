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
