import path from "node:path";

import { beforeAll, describe, expect, it } from "vitest";

import { createTemporaryDirectory, writeFileTree } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ProjectMovesService } from "./project-moves.service";

import type { Branch, Snapshot } from "../../snapshots.types";

/** A project's manifest and as many files of code as asked. */
function project(
  root: string,
  name: string,
  files: readonly string[],
): Record<string, string> {
  return {
    [path.posix.join(root, "project.json")]: JSON.stringify({ name }),
    ...Object.fromEntries(
      files.map((file) => [path.posix.join(root, file), ""]),
    ),
  };
}

/** One side of a branch holding the files. */
function snapshot(files: Record<string, string>): Snapshot {
  const directory = createTemporaryDirectory("project-moves");
  writeFileTree(directory, files);

  return { directory, paths: Object.keys(files) };
}

describe(ProjectMovesService, () => {
  let service: ProjectMovesService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(ProjectMovesService));
  });

  /** A branch between two sets of files, and the renames git saw. */
  function branchOf(
    before: Record<string, string>,
    after: Record<string, string>,
    renames: Record<string, string> = {},
  ): Branch {
    return {
      after: snapshot(after),
      before: snapshot(before),
      files: Object.keys(before)
        .filter((file) => !(file in after))
        .map((file) => ({ after: renames[file], before: file, edits: 1 })),
      renames: new Map(Object.entries(renames)),
      root: "/repository",
    };
  }

  /** Each project's folder before to its folder after, from the root. */
  function pair(
    ...sides: Parameters<typeof branchOf>
  ): [string, string | undefined][] {
    return [
      ...service.pairProjects({
        branch: branchOf(...sides),
        workingDirectory: "/repository",
      }),
    ];
  }

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ProjectMovesService);

    expect(instance).toBeInstanceOf(ProjectMovesService);
  });

  it("tells renames from the working directory", () => {
    const branch = branchOf(
      {},
      {},
      { "c.ts": "d", "work/a.ts": "work/b/a.ts" },
    );

    expect(
      Object.fromEntries(service.listRenames(branch, "/repository/work")),
    ).toStrictEqual({
      "../c.ts": "../d",
      "a.ts": "b/a.ts",
    });
  });

  it("pairs a project that stayed, and one its name alone followed", () => {
    expect(
      pair(
        { ...project("app", "app", ["a.ts"]), ...project("lib", "lib", ["b"]) },
        {
          ...project("app", "app", ["c.ts"]),
          ...project("libraries/lib", "lib", ["d"]),
        },
      ),
    ).toStrictEqual([
      ["app", "app"],
      ["lib", "libraries/lib"],
    ]);
  });

  it("keeps apart two projects only a manifest's rename joins", () => {
    expect(
      pair(
        project("old", "old", ["a.ts", "b.ts"]),
        project("new", "new", ["c.ts", "d.ts"]),
        {
          "old/project.json": "new/project.json",
        },
      ),
    ).toStrictEqual([]);
  });

  it("counts a file for the folder at the top it is in, not for the root around it", () => {
    expect(
      pair(
        {
          ...project("old", "old", ["a.ts", "b.ts"]),
          ...project(".", "all", []),
        },
        {
          ...project("new", "new", ["a.ts", "b.ts"]),
          ...project(".", "all", []),
        },
        {
          "old/a.ts": "new/a.ts",
          "old/b.ts": "new/b.ts",
          "old/project.json": "new/project.json",
        },
      ),
    ).toStrictEqual([
      [".", "."],
      ["old", "new"],
    ]);
  });

  it("pairs a renamed project more than half of whose files moved, not half", () => {
    const before = project("old", "old", ["a.ts", "b.ts", "c.ts"]);
    const after = project("new", "new", ["a.ts", "b.ts", "c.ts"]);
    const half = {
      "old/a.ts": "new/a.ts",
      "old/project.json": "new/project.json",
    };

    expect(pair(before, after, half)).toStrictEqual([]);
    expect(
      pair(before, after, { ...half, "old/b.ts": "new/b.ts" }),
    ).toStrictEqual([["old", "new"]]);
  });

  it("pairs a project renamed in place, but not one that replaced another there", () => {
    const before = project("app", "old", ["a.ts", "b.ts"]);

    expect(pair(before, project("app", "new", ["a.ts", "b.ts"]))).toStrictEqual(
      [["app", "app"]],
    );
    expect(pair(before, project("app", "new", ["c.ts", "d.ts"]))).toStrictEqual(
      [["app", undefined]],
    );
  });

  it("leaves a project that stayed its place when another is merged into it", () => {
    expect(
      pair(
        { ...project("a", "a", ["a.ts"]), ...project("b", "b", ["b.ts"]) },
        project("b", "b", ["a.ts", "b.ts"]),
        { "a/a.ts": "b/a.ts", "a/project.json": "b/project.json" },
      ),
    ).toStrictEqual([["b", "b"]]);
  });

  it.each([
    { from: "a", what: "a folder listed first" },
    { from: "z", what: "a folder listed last" },
  ])(
    "leaves a project renamed in place its folder when $what is merged into it",
    ({ from }) => {
      expect(
        pair(
          {
            ...project(from, "alpha", ["a.ts", "b.ts"]),
            ...project("m", "other", ["c.ts"]),
          },
          project("m", "united", ["a.ts", "b.ts", "c.ts"]),
          { [`${from}/a.ts`]: "m/a.ts", [`${from}/b.ts`]: "m/b.ts" },
        ),
      ).toStrictEqual([["m", "m"]]);
    },
  );

  it("follows two names that swapped folders, whose files git sees staying", () => {
    expect(
      pair(
        { ...project("x", "a", ["i.ts"]), ...project("y", "b", ["i.ts"]) },
        { ...project("x", "b", ["i.ts"]), ...project("y", "a", ["i.ts"]) },
      ),
    ).toStrictEqual([
      ["x", "y"],
      ["y", "x"],
    ]);
  });

  it("follows a split project to where its name stayed, not most of its files", () => {
    expect(
      pair(
        project("a", "a", ["a.ts", "b.ts", "c.ts", "d.ts"]),
        {
          ...project("a", "a", ["a.ts"]),
          ...project("c", "c", ["b.ts", "c.ts", "d.ts"]),
        },
        { "a/b.ts": "c/b.ts", "a/c.ts": "c/c.ts", "a/d.ts": "c/d.ts" },
      ),
    ).toStrictEqual([["a", "a"]]);
  });

  it("finds the folder a project had before, and none for one in the folder of another", () => {
    const moves = new Map([
      ["lib", "moved"],
      ["replaced", undefined],
      ["stayed", "stayed"],
    ]);

    expect(
      ["moved", "stayed", "lib", "replaced", "unpaired"].map((folder) =>
        service.findFolderBefore(folder, moves),
      ),
    ).toStrictEqual(["lib", "stayed", undefined, undefined, "unpaired"]);
  });

  it("follows the files of the one of two namesakes that moved", () => {
    const moved = ["a.ts", "b.ts"];

    expect(
      pair(
        {
          ...project("one", "twin", ["other.ts"]),
          ...project("two", "twin", moved),
        },
        project("three", "twin", moved),
        { "two/a.ts": "three/a.ts", "two/b.ts": "three/b.ts" },
      ),
    ).toStrictEqual([["two", "three"]]);
  });

  it("counts a file for the nearest project above it", () => {
    const before = {
      ...project(".", "root", ["README.md"]),
      ...project("app", "app", ["a.ts", "b.ts"]),
    };
    const after = {
      ...project(".", "root", ["README.md"]),
      ...project("app/inner", "inner", ["a.ts", "b.ts"]),
    };

    expect(
      pair(before, after, {
        "app/a.ts": "app/inner/a.ts",
        "app/b.ts": "app/inner/b.ts",
      }),
    ).toStrictEqual([
      [".", "."],
      ["app", "app/inner"],
    ]);
  });

  it("names a project by the first manifest that can be read", () => {
    const manifests = (root: string): Record<string, string> => ({
      [`${root}/package.json`]: '{"name":"kept"}',
      [`${root}/project.json`]: "not json",
    });

    expect(pair(manifests("old"), manifests("new"))).toStrictEqual([
      ["old", "new"],
    ]);
  });

  it("reads the name a folder's manifests give, if one does", () => {
    const directory = createTemporaryDirectory("project-names");
    writeFileTree(directory, {
      "named/package.json": '{"name":"lib"}',
      "other/package.json": "{}",
    });

    expect(service.readName(path.join(directory, "named"))).toBe("lib");
    expect(service.readName(path.join(directory, "other"))).toBeUndefined();
  });

  it("takes the projects a caller's marker makes, a nameless one by its folder", () => {
    const branch = branchOf(
      { "app/marker": "", "app/package.json": "{}", "lib/package.json": "{}" },
      { "app/marker": "", "app/package.json": "{}", "lib/package.json": "{}" },
    );

    expect([
      ...service.pairProjects({
        branch,
        projectOf: (file) =>
          path.posix.basename(file) === "marker"
            ? path.posix.dirname(file)
            : undefined,
        workingDirectory: "/repository",
      }),
    ]).toStrictEqual([["app", "app"]]);
  });
});
