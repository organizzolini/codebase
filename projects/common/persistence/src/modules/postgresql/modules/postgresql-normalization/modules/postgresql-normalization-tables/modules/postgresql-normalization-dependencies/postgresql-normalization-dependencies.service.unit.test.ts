import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PostgresqlNormalizationQueryService } from "../postgresql-normalization-query/postgresql-normalization-query.service";

import { PostgresqlNormalizationCountsService } from "./modules/postgresql-normalization-counts/postgresql-normalization-counts.service";
import { PostgresqlNormalizationDependenciesService } from "./postgresql-normalization-dependencies.service";

describe(PostgresqlNormalizationDependenciesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      PostgresqlNormalizationDependenciesService,
      {
        mocks: [
          PostgresqlNormalizationCountsService,
          PostgresqlNormalizationQueryService,
        ],
      },
    );

    expect(instance).toBeInstanceOf(PostgresqlNormalizationDependenciesService);
  });
});
