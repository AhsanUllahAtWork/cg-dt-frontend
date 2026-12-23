interface ApiErrorOptions {
  status: number;
  code: string;
  message: string;
  details?: unknown;
}

/** Failure returned by the REST API, or `status: 0` when the request never reached it. */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details: unknown;

  constructor({ status, code, message, details }: ApiErrorOptions) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

/**
 * Extracts per-field messages from the error `details`.
 *
 * @remarks Accepts both `[{ field, message }]` and `{ field: message }` shapes.
 */
export function getFieldErrors(error: unknown): Record<string, string> {
  if (!(error instanceof ApiError) || !error.details || typeof error.details !== "object") return {};

  const entries: [unknown, unknown][] = Array.isArray(error.details)
    ? error.details.map((detail) => [detail?.field, detail?.message])
    : Object.entries(error.details);

  return Object.fromEntries(
    entries.filter((entry): entry is [string, string] => typeof entry[0] === "string" && typeof entry[1] === "string")
  );
}
