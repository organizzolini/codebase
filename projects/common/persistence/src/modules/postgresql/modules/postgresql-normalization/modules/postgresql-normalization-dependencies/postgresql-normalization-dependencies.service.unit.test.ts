import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PostgresqlNormalizationQueryService } from "../postgresql-normalization-query/postgresql-normalization-query.service";

import { PostgresqlNormalizationDoubtsService } from "./modules/postgresql-normalization-doubts/postgresql-normalization-doubts.service";
import { PostgresqlNormalizationListsService } from "./modules/postgresql-normalization-lists/postgresql-normalization-lists.service";
import { PostgresqlNormalizationMeasureService } from "./modules/postgresql-normalization-measure/postgresql-normalization-measure.service";
import { PostgresqlNormalizationSupportService } from "./modules/postgresql-normalization-support/postgresql-normalization-support.service";
import { PostgresqlNormalizationDependenciesService } from "./postgresql-normalization-dependencies.service";

describe(PostgresqlNormalizationDependenciesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      PostgresqlNormalizationDependenciesService,
      {
        mocks: [
          PostgresqlNormalizationDoubtsService,
          PostgresqlNormalizationListsService,
          PostgresqlNormalizationMeasureService,
          PostgresqlNormalizationQueryService,
          PostgresqlNormalizationSupportService,
        ],
      },
    );

    expect(instance).toBeInstanceOf(PostgresqlNormalizationDependenciesService);
  });
});
