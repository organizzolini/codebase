import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PostgresqlNormalizationQueryService } from "../../../postgresql-normalization-query/postgresql-normalization-query.service";

import { PostgresqlNormalizationListsService } from "./postgresql-normalization-lists.service";

describe(PostgresqlNormalizationListsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      PostgresqlNormalizationListsService,
      { mocks: [PostgresqlNormalizationQueryService] },
    );

    expect(instance).toBeInstanceOf(PostgresqlNormalizationListsService);
  });
});
