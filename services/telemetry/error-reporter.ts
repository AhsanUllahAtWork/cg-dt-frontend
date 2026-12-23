/** Single place to forward unexpected errors to a monitoring service. */
export function reportError(error: unknown, context: Record<string, unknown> = {}): void {
  console.error(error, context);
}
