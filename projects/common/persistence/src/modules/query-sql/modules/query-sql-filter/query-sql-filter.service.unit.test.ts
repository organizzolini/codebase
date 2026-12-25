import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { QuerySqlFilterService } from "./query-sql-filter.service";

describe(QuerySqlFilterService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(QuerySqlFilterService);

    expect(instance).toBeInstanceOf(QuerySqlFilterService);
  });
});
