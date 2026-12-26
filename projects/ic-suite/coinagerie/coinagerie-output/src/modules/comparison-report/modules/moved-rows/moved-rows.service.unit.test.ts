import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { MovedRowsService } from "./moved-rows.service";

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
      "- `app` → `lib`: **beta**",
      "- **alpha**: `app` → `lib`\n  - before: Was.\n  - after: Now.",
    ]);
  });
});
