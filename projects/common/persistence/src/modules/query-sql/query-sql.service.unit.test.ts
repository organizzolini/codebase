import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { QuerySqlService } from "./query-sql.service";

describe(QuerySqlService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(QuerySqlService);

    expect(instance).toBeInstanceOf(QuerySqlService);
  });
});
