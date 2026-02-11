/**
 * Formats API error messages into user-friendly text.
 * Converts generic 500 / Internal Server Error messages into
 * meaningful, actionable descriptions based on the operation context.
 */

const GENERIC_PATTERNS = [
  /internal server error/i,
  /500/,
  /something went wrong/i,
  /unexpected error/i,
  /unknown error/i,
  /server error/i,
  /^error$/i,
  /an error occurred/i,
  /network error/i,
  /fetch failed/i,
];

function isGenericError(message: string): boolean {
  return GENERIC_PATTERNS.some((pattern) => pattern.test(message.trim()));
}

/**
 * Returns a user-friendly error message.
 * @param error - The error object from the mutation
 * @param context - A short description of the operation, e.g. "updating order status"
 */
export function getErrorMessage(error: Error, context?: string): string {
  const raw = error.message || "";

  // If the backend returned a specific, meaningful message, use it
  if (raw && !isGenericError(raw)) {
    return raw;
  }

  // For generic / 500 errors, provide a meaningful fallback
  const action = context ? ` while ${context}` : "";
  return `An unexpected error occurred${action}. Please try again or contact support if the problem persists.`;
}
