import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ProjectMovesModule } from "../project-moves/project-moves.module";

import { FileMovesService } from "./file-moves.service";

describe(FileMovesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(FileMovesService, {
      imports: [ProjectMovesModule],
    });

    expect(instance).toBeInstanceOf(FileMovesService);
  });

  it("takes a rewritten file along with its project, unless another file is there", async () => {
    const { instance } = await buildTestingModule(FileMovesService, {
      imports: [ProjectMovesModule],
    });
    const service: FileMovesService = instance;
    const renames = new Map([
      ["work/lib/a.ts", "work/moved/new.ts"],
      ["work/lib/c.ts", "work/moved/b.ts"],
    ]);

    const moves = service.list({
      branch: {
        after: {
          directory: "/after",
          paths: [
            "work/lib/nested/d.ts",
            "work/moved/a.ts",
            "work/moved/b.ts",
            "work/moved/new.ts",
            "work/moved/rewritten.ts",
            "work/root.ts",
          ],
        },
        before: {
          directory: "/before",
          paths: [
            "work/lib/a.ts",
            "work/lib/b.ts",
            "work/lib/c.ts",
            "work/lib/gone.ts",
            "work/lib/nested/d.ts",
            "work/lib/rewritten.ts",
            "work/root.ts",
          ],
        },
        files: [],
        renames,
        root: "/repository",
      },
      projectMoves: new Map([
        [".", "."],
        ["lib", "moved"],
        ["lib/nested", "lib/nested"],
      ]),
      workingDirectory: "/repository/work",
    });

    expect(Object.fromEntries(moves)).toStrictEqual({
      "lib/a.ts": "moved/new.ts",
      "lib/c.ts": "moved/b.ts",
      "lib/rewritten.ts": "moved/rewritten.ts",
    });
  });

  // Git lists a file edited in place as renamed to itself.
  it("takes an edited file along with its project into a folder another left", async () => {
    const { instance: service } = await buildTestingModule(FileMovesService, {
      imports: [ProjectMovesModule],
    });
    const paths = ["kept/e.ts", "lib/a.ts", "other/a.ts", "other/nested/a.ts"];

    const moves = service.list({
      branch: {
        after: { directory: "/after", paths },
        before: {
          directory: "/before",
          paths: [...paths, "gone/e.ts", "lib/nested/a.ts"],
        },
        files: [],
        renames: new Map(paths.map((file) => [file, file])),
        root: "/repository",
      },
      projectMoves: new Map([
        [".", "."],
        ["gone", "kept"],
        ["kept", undefined],
        ["lib", "other"],
        ["other", "lib"],
        ["other/nested", "other/nested"],
      ]),
      workingDirectory: "/repository",
    });

    expect(Object.fromEntries(moves)).toStrictEqual({
      "gone/e.ts": "kept/e.ts",
      // The project it was in is gone, and the file there now is another's.
      "kept/e.ts": undefined,
      "lib/a.ts": "other/a.ts",
      "other/a.ts": "lib/a.ts",
      "other/nested/a.ts": "other/nested/a.ts",
    });
  });
});
