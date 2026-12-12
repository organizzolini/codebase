import { describe, expect, it } from "vitest";

import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { DiscoverAffixesService } from "./discover-affixes.service";

describe(DiscoverAffixesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(DiscoverAffixesService, {
      mocks: [DataSource],
    });

    expect(instance).toBeInstanceOf(DiscoverAffixesService);
  });
});
