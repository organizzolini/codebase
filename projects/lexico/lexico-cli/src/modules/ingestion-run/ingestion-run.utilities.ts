import type { LibrarySourceRange } from "../library/modules/library-sources/library-sources.types";

// 🌎 Public Functions

/**
 * Fails a run that stored none of what it tried.
 *
 * @param outcomes - Whether each fetched item was stored.
 * @throws When none of the items was stored.
 */
export function assertAnyStored(source: string, outcomes: boolean[]): void {
  if (outcomes.length > 0 && !outcomes.includes(true)) {
    throw new Error(
      `Nothing of ${source} was stored, of ${outcomes.length} tried`,
    );
  }
}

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
  const reasons = isAggregate(error) ? error.errors : [];
  const causes = [...reasons, error.cause];
  for (const cause of causes) {
    if (cause instanceof Error && !seen.has(cause)) {
      lines.push(`Caused by: ${describeError(cause, seen)}`);
    }
  }
  return lines.join("\n");
}

/** The items positioned from `start` to `end`, both included, in byte order. */
export function selectRange<T>(
  items: T[],
  toPosition: (item: T) => string,
  { end, start }: LibrarySourceRange,
): T[] {
  return items
    .filter((item) => {
      const position = toPosition(item);
      return (
        (start === undefined || comparePositions(position, start) >= 0) &&
        (end === undefined || comparePositions(position, end) <= 0)
      );
    })
    .toSorted((left, right) =>
      comparePositions(toPosition(left), toPosition(right)),
    );
}

// 🔏 Private Functions

/** Compares two positions by their bytes, as `COLLATE "C"` does. */
function comparePositions(left: string, right: string): number {
  return Buffer.compare(Buffer.from(left), Buffer.from(right));
}

/** Whether the error gathers several, typed as unknowns rather than `any`. */
function isAggregate(error: Error): error is Error & { errors: unknown[] } {
  return error instanceof AggregateError;
}
