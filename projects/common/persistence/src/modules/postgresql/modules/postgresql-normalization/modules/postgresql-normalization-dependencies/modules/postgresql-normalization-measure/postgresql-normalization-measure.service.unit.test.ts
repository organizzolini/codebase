import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PostgresqlNormalizationQueryService } from "../../../postgresql-normalization-query/postgresql-normalization-query.service";

import { PostgresqlNormalizationMeasureService } from "./postgresql-normalization-measure.service";

describe(PostgresqlNormalizationMeasureService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      PostgresqlNormalizationMeasureService,
      { mocks: [PostgresqlNormalizationQueryService] },
    );

    expect(instance).toBeInstanceOf(PostgresqlNormalizationMeasureService);
  });
});
