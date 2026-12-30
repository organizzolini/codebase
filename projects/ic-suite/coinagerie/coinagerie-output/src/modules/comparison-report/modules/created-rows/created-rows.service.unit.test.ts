import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { CreatedRowsService } from "./created-rows.service";

describe(CreatedRowsService, () => {
  let service: CreatedRowsService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(CreatedRowsService));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(CreatedRowsService);

    expect(instance).toBeInstanceOf(CreatedRowsService);
  });

  it("puts a word nothing defines before the defined ones", () => {
    const listings = [{ definition: "Defined.", projects: ["app"] }];
    const rows = service.list([
      { alsoIn: [], listings, word: "alpha" },
      {
        alsoIn: [],
        listings: [{ definition: "", projects: ["app"] }],
        word: "beta",
      },
    ]);

    expect(rows.map(({ line }) => line)).toStrictEqual([
      "- <code>app</code> (undefined): **beta**",
      "- **alpha** in <code>app</code>: Defined.",
    ]);
  });
});
