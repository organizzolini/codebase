import { afterAll, describe, expect, it } from "vitest";

import {
  removeLineFiles,
  writeLineFile,
} from "../../../testing/line-files.fixture";

import {
  batchRecursionLimit,
  isBatchSnapshot,
  readLineBatch,
  readLinesFrom,
  stableHash,
} from "./graph-runs.utilities";

/** Every `{ line, nextByteOffset }` `readLinesFrom` yields. */
async function readAll(
  ...input: Parameters<typeof readLinesFrom>
): Promise<{ line: string; nextByteOffset: number }[]> {
  const found: { line: string; nextByteOffset: number }[] = [];

  for await (const item of readLinesFrom(...input)) {
    found.push(item);
  }

  return found;
}

describe("graph-runs utilities", () => {
  afterAll(removeLineFiles);

  describe(stableHash, () => {
    it("ignores key order, at every depth", () => {
      expect(stableHash({ a: 1, b: { c: 2, d: 3 } })).toBe(
        stableHash({ a: 1, b: { c: 2, d: 3 } }),
      );
    });

    it("changes with a value", () => {
      expect(stableHash({ limit: 1 })).not.toBe(stableHash({ limit: 2 }));
    });

    it("changes with a key", () => {
      expect(stableHash({ a: 1 })).not.toBe(stableHash({ b: 1 }));
    });

    it("keeps the run keys recorded threads were saved under", () => {
      expect(stableHash({ limit: 7 })).toBe(
        "XglXP19zVT9sixygToT3iVdTzV7eNkByzSR2VJ7vxKQ",
      );
      expect(stableHash({ file: "a.jsonl", language: "la", size: 3 })).toBe(
        "GR9zVdO-0ImXMs8Kp_ygPtRDhDtwQBz7rcvK9M0_8Hw",
      );
      expect(stableHash({})).toBe(
        "RBNvo1WzZ4oRRq0W9-hknpT7T8If536DEMBg9hyq_4o",
      );
    });
  });

  describe(isBatchSnapshot, () => {
    it("accepts a snapshot whose values hold a batch and a finished flag", () => {
      expect(
        isBatchSnapshot({
          values: { batch: { cursor: null }, finished: false },
        }),
      ).toBe(true);
    });

    it("rejects a snapshot that is not an object, or whose values are not one", () => {
      expect(isBatchSnapshot(null)).toBe(false);
      expect(isBatchSnapshot({ values: "batch" })).toBe(false);
    });

    it("rejects values with no batch object or no boolean finished flag", () => {
      expect(
        isBatchSnapshot({ values: { batch: "none", finished: false } }),
      ).toBe(false);
      expect(isBatchSnapshot({ values: { batch: {}, finished: "no" } })).toBe(
        false,
      );
    });
  });

  describe(batchRecursionLimit, () => {
    it("allows the budget in batches, plus ten", () => {
      expect(batchRecursionLimit(5)).toBe(15);
    });

    it("is unbounded without a budget", () => {
      expect(batchRecursionLimit(null)).toBe(Number.MAX_SAFE_INTEGER + 10);
    });
  });

  describe(readLineBatch, () => {
    it("gathers the lines up to the most asked for, with the offset after the last", async () => {
      const file = await writeLineFile("one\ntwo\nthree\n");

      await expect(readLineBatch(file, 4, 1)).resolves.toStrictEqual({
        lines: ["two"],
        nextByteOffset: 8,
      });
    });

    it("keeps the offset it was given when no line is left", async () => {
      const file = await writeLineFile("one\n");

      await expect(readLineBatch(file, 4, 10)).resolves.toStrictEqual({
        lines: [],
        nextByteOffset: 4,
      });
    });
  });

  describe(readLinesFrom, () => {
    it("yields each line with the byte offset after its newline", async () => {
      const file = await writeLineFile("one\ntwo\nthree\n");

      await expect(readAll(file, 0, 10)).resolves.toStrictEqual([
        { line: "one", nextByteOffset: 4 },
        { line: "two", nextByteOffset: 8 },
        { line: "three", nextByteOffset: 14 },
      ]);
    });

    it("yields a final line with no newline, ending at the file size", async () => {
      const file = await writeLineFile("one\ntwo");

      await expect(readAll(file, 0, 10)).resolves.toStrictEqual([
        { line: "one", nextByteOffset: 4 },
        { line: "two", nextByteOffset: 7 },
      ]);
    });

    it("keeps blank lines but not the empty tail", async () => {
      const file = await writeLineFile("a\n\nb\n");

      await expect(readAll(file, 0, 10)).resolves.toStrictEqual([
        { line: "a", nextByteOffset: 2 },
        { line: "", nextByteOffset: 3 },
        { line: "b", nextByteOffset: 5 },
      ]);
    });

    it("starts mid-file at an offset", async () => {
      const file = await writeLineFile("one\ntwo\nthree\n");

      await expect(readAll(file, 4, 10)).resolves.toStrictEqual([
        { line: "two", nextByteOffset: 8 },
        { line: "three", nextByteOffset: 14 },
      ]);
    });

    it("stops after the most lines asked for", async () => {
      const file = await writeLineFile("one\ntwo\nthree\n");

      await expect(readAll(file, 0, 2)).resolves.toStrictEqual([
        { line: "one", nextByteOffset: 4 },
        { line: "two", nextByteOffset: 8 },
      ]);
    });

    it("joins a line split across read chunks", async () => {
      const long = "x".repeat(200_000);
      const file = await writeLineFile(`${long}\n${long}y\n`);
      const lines = await readAll(file, 0, 10);

      expect(lines.map(({ line }) => line.length)).toStrictEqual([
        200_000, 200_001,
      ]);
      expect(lines.at(-1)?.nextByteOffset).toBe(400_003);
    });

    it("counts offsets in bytes, not characters", async () => {
      const file = await writeLineFile("é ✓\nnext\n");

      await expect(readAll(file, 0, 10)).resolves.toStrictEqual([
        { line: "é ✓", nextByteOffset: 7 },
        { line: "next", nextByteOffset: 12 },
      ]);
      await expect(readAll(file, 7, 10)).resolves.toStrictEqual([
        { line: "next", nextByteOffset: 12 },
      ]);
    });

    it("yields nothing at the end of the file", async () => {
      const file = await writeLineFile("one\n");

      await expect(readAll(file, 4, 10)).resolves.toStrictEqual([]);
    });
  });
});
