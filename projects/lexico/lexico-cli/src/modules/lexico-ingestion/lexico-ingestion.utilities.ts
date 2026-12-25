// 🌎 Public Functions

/**
 * An error's stack, or else message, then each cause's. Nothing else is read, as
 * other properties may hold pages, SQL parameters or credentials.
 */
export function describeError(
  error: unknown,
  seen = new Set<unknown>(),
): string {
  if (!(error instanceof Error)) return String(error);
  seen.add(error);
  const lines = [error.stack || error.message];
  // An aggregate, as of a host's addresses, holds its reasons in `errors`.
  const reasons: unknown[] =
    error instanceof AggregateError ? error.errors : [];
  const causes = [...reasons, error.cause];
  for (const cause of causes) {
    if (cause instanceof Error && !seen.has(cause)) {
      lines.push(`Caused by: ${describeError(cause, seen)}`);
    }
  }
  return lines.join("\n");
}

// 🔏 Private Functions
