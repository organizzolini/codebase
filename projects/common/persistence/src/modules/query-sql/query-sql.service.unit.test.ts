import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { QuerySqlService } from "./query-sql.service";

describe(QuerySqlService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(QuerySqlService);

    expect(instance).toBeInstanceOf(QuerySqlService);
  });

  it("gives each statement its own binder", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(QuerySqlService);
    instance.createBinder().bind("a", "text");

    expect(instance.createBinder().parameters).toStrictEqual([]);
  });
});
