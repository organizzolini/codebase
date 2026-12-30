import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { MovedRowsService } from "./moved-rows.service";

import type { MovedWord } from "@coinagerie/interface";

describe(MovedRowsService, () => {
  let service: MovedRowsService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(MovedRowsService));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(MovedRowsService);

    expect(instance).toBeInstanceOf(MovedRowsService);
  });

  it("groups the words that kept their meaning ahead of the others", () => {
    const was = [{ definition: "Was.", projects: ["app"] }];
    const rows = service.list([
      {
        after: [{ definition: "Now.", projects: ["lib"] }],
        before: was,
        word: "alpha",
      },
      {
        after: [{ definition: "Was.", projects: ["lib"] }],
        before: was,
        word: "beta",
      },
    ]);

    expect(rows.map(({ line }) => line)).toStrictEqual([
      "- <code>app</code> → <code>lib</code>: **beta**",
      "- **alpha**: <code>app</code> → <code>lib</code>\n  - before: Was.\n  - after: Now.",
    ]);
  });

  it("keeps open the words nothing defines where they went, first", () => {
    const move = (word: string, before: string, after: string): MovedWord => ({
      after: [{ definition: after, projects: ["lib"] }],
      before: [{ definition: before, projects: ["app"] }],
      word,
    });
    const rows = service.list([
      move("alpha", "Same.", "Same."),
      move("beta", "", ""),
      move("gamma", "Was.", "Now."),
      move("delta", "Was.", ""),
      {
        after: [
          { definition: "Same.", projects: ["lib"] },
          { definition: "", projects: ["old"] },
        ],
        before: [
          { definition: "", projects: ["app"] },
          { definition: "Same.", projects: ["home"] },
        ],
        word: "epsilon",
      },
    ]);

    expect(
      rows.map(({ isOpen, line }) => [isOpen, line.split("\n")[0]]),
    ).toStrictEqual([
      [true, "- <code>app</code> → <code>lib</code> (undefined): **beta**"],
      [true, "- **delta**: <code>app</code> → <code>lib</code>"],
      [
        true,
        "- **epsilon**: <code>app</code>, <code>home</code> → <code>lib</code>, <code>old</code>",
      ],
      [false, "- <code>app</code> → <code>lib</code>: **alpha**"],
      [false, "- **gamma**: <code>app</code> → <code>lib</code>"],
    ]);
  });
});
