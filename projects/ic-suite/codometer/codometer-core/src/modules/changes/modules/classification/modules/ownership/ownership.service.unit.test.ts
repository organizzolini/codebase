import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { OwnershipService } from "./ownership.service";

import type { TreeItem } from "../../../items/items.types";

/** An item with the given extent, declared by `path`. */
function item(
  kind: TreeItem["extent"]["kind"],
  extentPath: string,
  declaredBy = extentPath,
): TreeItem {
  return {
    extent: { kind, path: extentPath },
    name: declaredBy,
    path: declaredBy,
    project: "codebase",
    span: undefined,
    type: kind,
  };
}

describe(OwnershipService, () => {
  let service: OwnershipService;

  const file = item("file", "a/b/foo-bar.sql");
  const short = item("stem", "a/b/foo", "a/b/foo.ts");
  const long = item("stem", "a/b/foo-bar", "a/b/foo-bar.ts");
  const outer = item("folder", "a", "a/a.module.ts");
  const inner = item("folder", "a/b", "a/b/b.module.ts");
  const second = item("folder", "a/b", "a/b/c.module.ts");
  const root = item("folder", ".", "project.json");
  const all = [file, short, long, outer, inner, second, root];

  beforeAll(async () => {
    const { instance } = await buildTestingModule(OwnershipService);
    service = instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(OwnershipService);

    expect(instance).toBeInstanceOf(OwnershipService);
  });

  it.each([
    ["its file item first", "a/b/foo-bar.sql", [file]],
    ["the longest stem next", "a/b/foo-bar-up.sql", [long]],
    ["a shorter stem when no longer one fits", "a/b/foo-up.sql", [short]],
    ["both folder items of the nearest folder", "a/b/x.ts", [inner, second]],
    ["a declaring file's item alone", "a/b/c.module.ts", [second]],
    ["the nearest folder at any depth", "a/d/e.ts", [outer]],
    ["the tree's own item when nothing is nearer", "z.ts", [root]],
  ])("gives a file to %s", (_, filePath, owners) => {
    expect(service.ownersOf(all, filePath)).toStrictEqual(owners);
  });

  it("gives no folder above an unreadable one its files", () => {
    expect(service.ownersOf([outer], "a/b/x.ts", ["a/b"])).toStrictEqual([]);
    expect(service.ownersOf([], "a/b/x.ts", ["a/b"])).toStrictEqual([]);
    expect(service.ownersOf([inner], "a/b/x.ts", ["a"])).toStrictEqual([inner]);
  });

  it.each([
    ["a folder holds anything under it", outer, "a/b/c/d.ts", true],
    ["a folder holds nothing beside it", inner, "a/x.ts", false],
    ["a file holds itself", file, "a/b/foo-bar.sql", true],
    ["a stem holds its own siblings", long, "a/b/foo-bar.css", true],
    ["a stem leaves a longer stem's alone", short, "a/b/foo-bar.css", false],
    ["a declaration holds no file", item("declaration", "a.ts"), "a.ts", false],
  ])("says %s", (_, holder, filePath, expected) => {
    expect(service.sitsInside(holder, filePath, all)).toBe(expected);
  });

  describe("pathPrefixOf", () => {
    it.each([
      [".", ""],
      ["src/a", "src/a/"],
    ])("starts the paths inside %s with %o", (folder, prefix) => {
      expect(service.pathPrefixOf(folder)).toBe(prefix);
    });
  });
});
