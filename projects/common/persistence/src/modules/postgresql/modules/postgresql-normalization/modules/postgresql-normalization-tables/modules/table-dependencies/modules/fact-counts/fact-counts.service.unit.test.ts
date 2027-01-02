import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PostgresqlNormalizationQueryService } from "../../../postgresql-normalization-query/postgresql-normalization-query.service";

import { FactCountsService } from "./fact-counts.service";

describe(FactCountsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(FactCountsService, {
      mocks: [PostgresqlNormalizationQueryService],
    });

    expect(instance).toBeInstanceOf(FactCountsService);
  });
});
