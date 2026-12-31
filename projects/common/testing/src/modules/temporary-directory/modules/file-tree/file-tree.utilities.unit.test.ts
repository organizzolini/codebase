import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

import { describe, expect, it } from "vitest";

import { createTemporaryDirectory } from "../../temporary-directory.utilities";

import {
  createFileTree,
  loadFixture,
  writeFileTree,
} from "./file-tree.utilities";

// 🧪 Tests

describe("file trees", () => {
  describe(writeFileTree, () => {
    it("writes every file, creating the parent directories", () => {
      const root = createFileTree({});

      writeFileTree(root, { "a.txt": "one", "deep/nested/b.txt": "two" });

      expect(fs.readFileSync(path.join(root, "a.txt"), "utf8")).toBe("one");
      expect(
        fs.readFileSync(path.join(root, "deep/nested/b.txt"), "utf8"),
      ).toBe("two");
    });
  });

  describe(createFileTree, () => {
    let previousRoot = "";

    it("returns a root holding the files", () => {
      const root = createFileTree({ "src/main.ts": "export {};" });
      previousRoot = root;

      expect(fs.readFileSync(path.join(root, "src/main.ts"), "utf8")).toBe(
        "export {};",
      );
      expect(path.basename(root)).toContain("file-tree");
    });

    it("removes the root once its test finishes", () => {
      expect(previousRoot).not.toBe("");
      expect(fs.existsSync(previousRoot)).toBe(false);
    });

    it("names the directory after the label", () => {
      const root = createFileTree({}, { label: "glossary" });

      expect(path.basename(root)).toContain("glossary");
    });

    it("creates an empty .git directory only when asked", () => {
      const plain = createFileTree({});
      const repository = createFileTree({}, { git: true });

      expect(fs.existsSync(path.join(plain, ".git"))).toBe(false);
      expect(fs.readdirSync(path.join(repository, ".git"))).toStrictEqual([]);
    });

    it("initializes a repository git reads, apart from any above it", () => {
      const root = createFileTree({}, { repository: true });

      expect(
        execFileSync("git", ["rev-parse", "--show-toplevel"], {
          cwd: root,
          encoding: "utf8",
        }).trim(),
      ).toBe(root);
    });

    it("holds the root in the parent directory, creating it when missing", () => {
      const parent = path.join(createFileTree({}), "nested");
      const root = createFileTree({}, { parent });

      expect(path.dirname(root)).toBe(fs.realpathSync(parent));
    });

    it("links each symlink path to its target under the root", () => {
      const root = createFileTree(
        { "real/file.txt": "linked" },
        { symlinks: { "links/alias": "real" } },
      );

      expect(
        fs.lstatSync(path.join(root, "links/alias")).isSymbolicLink(),
      ).toBe(true);
      expect(
        fs.readFileSync(path.join(root, "links/alias/file.txt"), "utf8"),
      ).toBe("linked");
    });
  });

  describe(loadFixture, () => {
    it("reads a fixture by its path relative to the test file", () => {
      const directory = createTemporaryDirectory("fixtures");
      fs.mkdirSync(path.join(directory, "fixtures"));
      fs.writeFileSync(
        path.join(directory, "fixtures", "greeting.txt"),
        "salve",
      );
      const testFile = pathToFileURL(
        path.join(directory, "sample.unit.test.ts"),
      );

      expect(loadFixture(testFile.href, "fixtures/greeting.txt")).toBe("salve");
      expect(loadFixture(testFile, "./fixtures/greeting.txt")).toBe("salve");
    });

    it("reads a fixture beside this very test through import.meta.url", () => {
      expect(loadFixture(import.meta.url, "file-tree.utilities.ts")).toContain(
        "export function loadFixture",
      );
    });

    it("throws for a fixture that does not exist", () => {
      expect(() => loadFixture(import.meta.url, "missing.txt")).toThrow(
        /ENOENT/u,
      );
    });
  });
});
