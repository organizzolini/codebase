import { createHash } from "node:crypto";
import { createReadStream } from "node:fs";

import { NEWLINE, RECURSION_HEADROOM } from "./graph-runs.constants";

import type {
  BatchGraphState,
  BatchState,
  LineBatch,
  LineRead,
} from "./graph-runs.types";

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

/**
 * Up to `maximumLines` lines of the file from `byteOffset`, with the byte offset
 * after the last; blank lines count, and the empty tail does not.
 */
export async function readLineBatch(
  file: string,
  byteOffset: number,
  maximumLines: number,
): Promise<LineBatch> {
  const lines: string[] = [];
  let nextByteOffset = byteOffset;

  for await (const read of readLinesFrom(file, byteOffset, maximumLines)) {
    lines.push(read.line);
    nextByteOffset = read.nextByteOffset;
  }

  return { lines, nextByteOffset };
}

/**
 * The file's lines from `byteOffset`, at most `maximumLines`, each with the byte
 * offset after its newline (or the end of the file, for a last line without
 * one). Offsets count bytes, so a multi-byte character never shifts them.
 */
export async function* readLinesFrom(
  file: string,
  byteOffset: number,
  maximumLines: number,
): AsyncGenerator<LineRead> {
  const decoder = new TextDecoder();
  const chunks: AsyncIterable<Buffer, void, undefined> = createReadStream(
    file,
    { start: byteOffset },
  );
  let pending: Buffer = Buffer.alloc(0);
  let offset = byteOffset;
  let yielded = 0;

  for await (const chunk of chunks) {
    const split = splitCompleteLines(Buffer.concat([pending, chunk]));

    pending = split.rest;

    for (const bytes of split.lines) {
      if (yielded >= maximumLines) {
        return;
      }

      offset += bytes.length + 1;
      yielded += 1;
      yield { line: decoder.decode(bytes), nextByteOffset: offset };
    }
  }

  if (pending.length > 0 && yielded < maximumLines) {
    yield {
      line: decoder.decode(pending),
      nextByteOffset: offset + pending.length,
    };
  }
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

/** The bytes of each newline-ended line in `bytes`, and the bytes after the last newline. */
function splitCompleteLines(bytes: Buffer): { lines: Buffer[]; rest: Buffer } {
  const lines: Buffer[] = [];
  let start = 0;
  let lineEnd = bytes.indexOf(NEWLINE, start);

  while (lineEnd !== -1) {
    lines.push(bytes.subarray(start, lineEnd));
    start = lineEnd + 1;
    lineEnd = bytes.indexOf(NEWLINE, start);
  }

  return { lines, rest: bytes.subarray(start) };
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
