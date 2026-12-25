import { QueryFailedError, QueryRunnerAlreadyReleasedError } from "typeorm";

import {
  LOST_CONNECTION_MESSAGE,
  REJECTED_DATA_CODE_CLASSES,
  SOCKET_ERROR_CODE,
} from "./ingestion-run.constants";

import type { LibrarySourceRange } from "../library/modules/library-sources/library-sources.types";

// 🌎 Public Functions

/**
 * Fails a run the site refused, which would otherwise report success.
 *
 * @param outcomes - Whether each item fetched was stored.
 * @throws When there were items and none was stored.
 */
export function assertAnyStored(source: string, outcomes: boolean[]): void {
  if (outcomes.length > 0 && !outcomes.includes(true)) {
    throw new Error(
      `Every fetch failed (${outcomes.length}), so nothing of ${source} was stored`,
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

/**
 * Whether the database failed, not the item: a run must stop, as its later
 * items would fail too or leave a gap behind them.
 */
export function isDatabaseFailure(error: unknown): boolean {
  if (error instanceof QueryFailedError) {
    const cause: unknown = error.driverError;
    const code = cause instanceof Error ? readProperty(cause, "code") : "";
    return !REJECTED_DATA_CODE_CLASSES.has(code.slice(0, 2));
  }
  // What a transaction's next query meets once its connection is gone.
  if (error instanceof QueryRunnerAlreadyReleasedError) return true;
  if (!(error instanceof Error)) return false;
  // Raised while connecting, so no query wraps it.
  return (
    SOCKET_ERROR_CODE.test(readProperty(error, "code")) ||
    readProperty(error, "severity") !== "" ||
    LOST_CONNECTION_MESSAGE.test(error.message)
  );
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

/** An error's text property, or `""` when it has none. */
function readProperty(error: Error, name: "code" | "severity"): string {
  const value: unknown = Reflect.get(error, name);
  return typeof value === "string" ? value : "";
}
