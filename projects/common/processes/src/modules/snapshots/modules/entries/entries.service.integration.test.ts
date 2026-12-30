import { symlinkSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { createTemporaryDirectory, writeFileTree } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { EntriesService } from "./entries.service";

describe("entriesService (integration)", () => {
  describe("reading an entry of a side", () => {
    it.each([
      ["a file's bytes", "a.txt", Buffer.from("a\n")],
      ["where a link points, unfollowed", "link", "link to a.txt"],
      ["where a dangling link points", "dangling", "link to nowhere"],
      ["nothing for a folder", "folder", undefined],
      ["nothing for a missing path", "missing", undefined],
      ["nothing for a path through a file", "a.txt/inside", undefined],
    ])("returns %s", async (_, filePath, expected) => {
      expect.hasAssertions();

      const directory = createTemporaryDirectory("entry");
      writeFileTree(directory, { "a.txt": "a\n", "folder/b.txt": "b\n" });
      symlinkSync("a.txt", path.join(directory, "link"));
      symlinkSync("nowhere", path.join(directory, "dangling"));
      const { instance } = await buildTestingModule(EntriesService);

      expect(instance.readEntry(directory, filePath)).toStrictEqual(expected);
    });

    it("raises what is no question of what the path holds", async () => {
      expect.hasAssertions();

      const directory = createTemporaryDirectory("entry");
      const { instance } = await buildTestingModule(EntriesService);

      expect(() => instance.readEntry(directory, "a".repeat(5000))).toThrow(
        "ENAMETOOLONG",
      );
    });
  });
});
