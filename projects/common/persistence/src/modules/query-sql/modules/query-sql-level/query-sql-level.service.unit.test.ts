import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { QuerySqlLevelService } from "./query-sql-level.service";

describe(QuerySqlLevelService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(QuerySqlLevelService);

    expect(instance).toBeInstanceOf(QuerySqlLevelService);
  });
});
