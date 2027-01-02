import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PostgresqlTablesService } from "../../../../../../../postgresql-utilities/modules/postgresql-tables/postgresql-tables.service";
import { PostgresqlNormalizationReferencesService } from "../../../postgresql-normalization-candidates/modules/postgresql-normalization-references/postgresql-normalization-references.service";
import { PostgresqlNormalizationQueryService } from "../postgresql-normalization-query/postgresql-normalization-query.service";

import { PostgresqlNormalizationLinksService } from "./postgresql-normalization-links.service";

describe(PostgresqlNormalizationLinksService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      PostgresqlNormalizationLinksService,
      {
        mocks: [
          PostgresqlNormalizationQueryService,
          PostgresqlNormalizationReferencesService,
          PostgresqlTablesService,
        ],
      },
    );

    expect(instance).toBeInstanceOf(PostgresqlNormalizationLinksService);
  });
});
