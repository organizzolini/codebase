import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PostgresqlNormalizationQueryService } from "../../../postgresql-normalization-query/postgresql-normalization-query.service";

import { PostgresqlNormalizationDoubtsService } from "./postgresql-normalization-doubts.service";

describe(PostgresqlNormalizationDoubtsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      PostgresqlNormalizationDoubtsService,
      { mocks: [PostgresqlNormalizationQueryService] },
    );

    expect(instance).toBeInstanceOf(PostgresqlNormalizationDoubtsService);
  });
});
