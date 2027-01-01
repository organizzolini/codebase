import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PostgresqlNormalizationQueryService } from "../postgresql-normalization-query/postgresql-normalization-query.service";

import { PostgresqlNormalizationListsService } from "./modules/postgresql-normalization-lists/postgresql-normalization-lists.service";
import { PostgresqlNormalizationDependenciesService } from "./postgresql-normalization-dependencies.service";

describe(PostgresqlNormalizationDependenciesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      PostgresqlNormalizationDependenciesService,
      {
        mocks: [
          PostgresqlNormalizationListsService,
          PostgresqlNormalizationQueryService,
        ],
      },
    );

    expect(instance).toBeInstanceOf(PostgresqlNormalizationDependenciesService);
  });
});
