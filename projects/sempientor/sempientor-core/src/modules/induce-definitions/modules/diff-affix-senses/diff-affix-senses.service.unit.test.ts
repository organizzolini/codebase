import { describe, expect, it } from "vitest";

import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { DiffAffixSensesService } from "./diff-affix-senses.service";

describe(DiffAffixSensesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(DiffAffixSensesService, {
      mocks: [DataSource],
    });

    expect(instance).toBeInstanceOf(DiffAffixSensesService);
  });
});
