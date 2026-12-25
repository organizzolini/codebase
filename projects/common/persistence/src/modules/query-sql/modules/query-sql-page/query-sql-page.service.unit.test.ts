import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { QuerySqlPageService } from "./query-sql-page.service";

describe(QuerySqlPageService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(QuerySqlPageService);

    expect(instance).toBeInstanceOf(QuerySqlPageService);
  });
});
