import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PostgresqlNormalizationQueryService } from "../../../postgresql-normalization-query/postgresql-normalization-query.service";

import { PostgresqlNormalizationCountsService } from "./postgresql-normalization-counts.service";

describe(PostgresqlNormalizationCountsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      PostgresqlNormalizationCountsService,
      {
        mocks: [PostgresqlNormalizationQueryService],
      },
    );

    expect(instance).toBeInstanceOf(PostgresqlNormalizationCountsService);
  });
});
