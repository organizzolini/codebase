import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PostgresqlNormalizationQueryService } from "../postgresql-normalization-query/postgresql-normalization-query.service";

import { FactCountsService } from "./modules/fact-counts/fact-counts.service";
import { TableDependenciesService } from "./table-dependencies.service";

describe(TableDependenciesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(TableDependenciesService, {
      mocks: [FactCountsService, PostgresqlNormalizationQueryService],
    });

    expect(instance).toBeInstanceOf(TableDependenciesService);
  });
});
