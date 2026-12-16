export function getErrorMessage(error: unknown, fallback = "Server error"): string {
  return error instanceof Error ? error.message : fallback;
}
