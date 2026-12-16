import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  removeLineFiles,
  writeLineFile,
} from "../../../../../testing/line-files.fixture";

import { LineBatchesService } from "./line-batches.service";

import type { LineRead } from "./line-batches.types";

let service: LineBatchesService;

/** Every `{ line, nextByteOffset }` `readLines` yields. */
async function readAll(
  ...input: Parameters<LineBatchesService["readLines"]>
): Promise<LineRead[]> {
  const found: LineRead[] = [];

  for await (const item of service.readLines(...input)) {
    found.push(item);
  }

  return found;
}

describe(LineBatchesService, () => {
  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(LineBatchesService));
  });

  afterAll(removeLineFiles);

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(LineBatchesService);

    expect(instance).toBeInstanceOf(LineBatchesService);
  });

  describe("read", () => {
    it("gathers the lines up to the most asked for, with the offset after the last", async () => {
      const file = await writeLineFile("one\ntwo\nthree\n");

      await expect(service.read(file, 4, 1)).resolves.toStrictEqual({
        lines: ["two"],
        nextByteOffset: 8,
      });
    });

    it("keeps the offset it was given when no line is left", async () => {
      const file = await writeLineFile("one\n");

      await expect(service.read(file, 4, 10)).resolves.toStrictEqual({
        lines: [],
        nextByteOffset: 4,
      });
    });
  });

  describe("readLines", () => {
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
