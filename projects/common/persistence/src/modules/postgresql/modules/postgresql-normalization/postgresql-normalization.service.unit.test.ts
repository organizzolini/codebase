import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PostgresqlNormalizationService } from "./postgresql-normalization.service";

describe(PostgresqlNormalizationService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      PostgresqlNormalizationService,
    );

    expect(instance).toBeInstanceOf(PostgresqlNormalizationService);
  });
});
