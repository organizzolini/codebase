import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PostgresqlNormalizationQueryService } from "../../../postgresql-normalization-query/postgresql-normalization-query.service";

import { PostgresqlNormalizationSupportService } from "./postgresql-normalization-support.service";

describe(PostgresqlNormalizationSupportService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      PostgresqlNormalizationSupportService,
      { mocks: [PostgresqlNormalizationQueryService] },
    );

    expect(instance).toBeInstanceOf(PostgresqlNormalizationSupportService);
  });
});
