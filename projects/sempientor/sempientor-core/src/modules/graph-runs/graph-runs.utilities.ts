import { createHash } from "node:crypto";

import { RECURSION_HEADROOM } from "./graph-runs.constants";

import type { BatchGraphState, BatchState } from "./graph-runs.types";

// 🌎 Public Functions

/** The `recursionLimit` that lets a run take `budget` batches: unbounded when `null`. */
export function batchRecursionLimit(budget: null | number): number {
  return (budget ?? Number.MAX_SAFE_INTEGER) + RECURSION_HEADROOM;
}

/** Whether a thread snapshot holds the batch loop's state. */
export function isBatchSnapshot<State extends BatchState>(
  value: unknown,
): value is { readonly values: BatchGraphState<State> } {
  if (!isRecord(value) || !isRecord(value["values"])) {
    return false;
  }

  const { values } = value;

  return isRecord(values["batch"]) && typeof values["finished"] === "boolean";
}

/** A SHA-256 of the value as JSON with every object's keys sorted, so key order never matters. */
export function stableHash(value: unknown): string {
  return createHash("sha256")
    .update(JSON.stringify(value, withSortedKeys))
    .digest("base64url");
}

// 🔏 Private Functions

/** Whether the value is a plain object, not an array or `null`. */
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** A `JSON.stringify` replacer that puts each object's keys in order. */
function withSortedKeys(_key: string, value: unknown): unknown {
  return isRecord(value)
    ? Object.fromEntries(
        Object.entries(value).toSorted(([left], [right]) =>
          left.localeCompare(right),
        ),
      )
    : value;
}
