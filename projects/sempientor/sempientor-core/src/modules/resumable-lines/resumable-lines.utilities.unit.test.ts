import { Readable } from "node:stream";

import { describe, expect, it } from "vitest";

import { splitLines } from "./resumable-lines.utilities";

/** Collects everything a line splitter yields. */
async function collect(chunks: (Buffer | string)[]): Promise<string[]> {
  const lines: string[] = [];

  for await (const line of splitLines(Readable.from(chunks))) {
    lines.push(line);
  }

  return lines;
}

describe("resumable lines utilities", () => {
  describe(splitLines, () => {
    it("joins a line that arrives in several chunks and ends without a newline", async () => {
      expect.hasAssertions();

      await expect(collect(["one\ntw", "o\nth", "ree"])).resolves.toStrictEqual(
        ["one", "two", "three"],
      );
    });

    it("keeps a multibyte character that two buffers split", async () => {
      expect.hasAssertions();

      const bytes = Buffer.from("café\nnext\n");

      await expect(
        collect([bytes.subarray(0, 4), bytes.subarray(4)]),
      ).resolves.toStrictEqual(["café", "next"]);
    });

    it("yields blank lines and no empty line after the last newline", async () => {
      expect.hasAssertions();

      await expect(collect(["a\n\nb\n"])).resolves.toStrictEqual([
        "a",
        "",
        "b",
      ]);
    });
  });
});
