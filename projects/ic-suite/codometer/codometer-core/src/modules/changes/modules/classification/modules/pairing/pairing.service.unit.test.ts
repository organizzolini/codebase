import path from "node:path";

import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PairingService } from "./pairing.service";

import type { ChangeItem } from "../../../items/items.types";
import type { ChangedFile } from "../../../snapshots/snapshots.types";

/** A `folders` item, whose path is its folder. */
function folder(name: string, at: string): ChangeItem {
  return { ...item(name, at), extent: { kind: "folder", path: at } };
}

/** An item of a type, named and placed. */
function item(
  name: string,
  at: string,
  kind: ChangeItem["extent"]["kind"] = "declaration",
  type = "thing",
): ChangeItem {
  return {
    extent: { kind, path: kind === "folder" ? path.dirname(at) : at },
    name,
    path: at,
    project: "codebase",
    span: undefined,
    type,
  };
}

describe(PairingService, () => {
  let service: PairingService;

  /** Each pair as `before>after`, by name and path. */
  function pair(
    before: ChangeItem[],
    after: ChangeItem[],
    files: ChangedFile[] = [],
    paths: string[] = [],
  ): string[] {
    const written = (each: ChangeItem | undefined): string =>
      each ? `${each.name}@${each.path}` : "";

    return service
      .pair({
        after,
        afterSnapshot: { directory: "", paths },
        before,
        files,
      })
      .map((each) => `${written(each.before)}>${written(each.after)}`);
  }

  const renamed = (before: string, after: string): ChangedFile => ({
    after,
    before,
    edits: 0,
  });

  beforeAll(async () => {
    const { instance } = await buildTestingModule(PairingService);
    service = instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(PairingService);

    expect(instance).toBeInstanceOf(PairingService);
  });

  it("pairs by path and name, duplicates in order", () => {
    expect(
      pair(
        [item("a", "x.ts"), item("a", "x.ts"), item("b", "x.ts")],
        [item("b", "x.ts"), item("a", "x.ts")],
      ),
    ).toStrictEqual(["a@x.ts>a@x.ts", "b@x.ts>b@x.ts", "a@x.ts>"]);
  });

  it("follows git's renames", () => {
    expect(
      pair(
        [item("a", "x.ts"), item("b", "x.ts")],
        [item("a", "y.ts"), item("b", "y.ts")],
        [renamed("x.ts", "y.ts")],
      ),
    ).toStrictEqual(["a@x.ts>a@y.ts", "b@x.ts>b@y.ts"]);
  });

  it("pairs the only item left at a path, then the only one left with a name", () => {
    expect(
      pair(
        [item("old", "x.ts"), item("far", "y.ts")],
        [item("new", "x.ts"), item("far", "z.ts")],
      ),
    ).toStrictEqual(["old@x.ts>new@x.ts", "far@y.ts>far@z.ts"]);
  });

  it("pairs nothing that two share, or that another type has", () => {
    expect(
      pair(
        [item("a", "x.ts"), item("a", "y.ts"), item("b", "w.ts")],
        [item("a", "z.ts"), item("b", "w.ts", "declaration", "other")],
      ),
    ).toStrictEqual(["a@x.ts>", "a@y.ts>", "b@w.ts>", ">a@z.ts", ">b@w.ts"]);
  });

  it("leaves a name its file gives every such file to git", () => {
    expect(
      pair(
        [item("package.json", "a/package.json", "file")],
        [item("package.json", "b/package.json", "file")],
      ),
    ).toStrictEqual([
      "package.json@a/package.json>",
      ">package.json@b/package.json",
    ]);
  });

  it("follows a folder to where most of its files went", () => {
    expect(
      pair(
        [folder("old", "s/old")],
        [folder("new", "s/new"), folder("odd", "s/odd")],
        [
          renamed("s/old/a.md", "s/odd/a.md"),
          renamed("s/old/b.md", "s/new/b.md"),
          renamed("s/old/c.md", "s/new/c.md"),
          renamed("s/old/d.md", "s/new/e.md"),
          { after: "s/new/f.md", before: undefined, edits: 1 },
        ],
      ),
    ).toStrictEqual(["old@s/old>new@s/new", ">odd@s/odd"]);
  });

  it("keeps a folder that still holds files where it is", () => {
    expect(
      pair(
        [folder("old", "s/old")],
        [folder("old", "s/old"), folder("new", "s/new")],
        [renamed("s/old/a.md", "s/new/a.md")],
        ["s/old/b.md"],
      ),
    ).toStrictEqual(["old@s/old>old@s/old", ">new@s/new"]);
  });
});
