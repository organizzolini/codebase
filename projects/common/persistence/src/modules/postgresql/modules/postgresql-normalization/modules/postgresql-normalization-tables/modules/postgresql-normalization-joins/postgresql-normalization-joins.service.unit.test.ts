import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PostgresqlNormalizationQueryService } from "../postgresql-normalization-query/postgresql-normalization-query.service";

import { PostgresqlNormalizationJoinsService } from "./postgresql-normalization-joins.service";

describe(PostgresqlNormalizationJoinsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      PostgresqlNormalizationJoinsService,
      {
        mocks: [PostgresqlNormalizationQueryService],
      },
    );

    expect(instance).toBeInstanceOf(PostgresqlNormalizationJoinsService);
  });
});
