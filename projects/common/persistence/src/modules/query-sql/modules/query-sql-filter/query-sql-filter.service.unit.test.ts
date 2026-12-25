import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { QuerySqlBinder } from "../../query-sql.entities";

import { QuerySqlFilterService } from "./query-sql-filter.service";

describe(QuerySqlFilterService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(QuerySqlFilterService);

    expect(instance).toBeInstanceOf(QuerySqlFilterService);
  });

  it("compiles a filter", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(QuerySqlFilterService);
    const map = {
      items: { from: "item as n", id: "n.id" },
      read: () => undefined,
      ties: ["n.id"] as const,
    };

    await expect(
      instance.compileFilter(undefined, map, new QuerySqlBinder()),
    ).resolves.toBe("true");
  });
});
