import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { querySqlFixtureMap } from "../../../../../testing/database-testing/fixtures/query-sql/query-sql.fixtures";
import { QuerySqlBinder } from "../../query-sql.entities";

import { QuerySqlLevelService } from "./query-sql-level.service";

describe(QuerySqlLevelService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(QuerySqlLevelService);

    expect(instance).toBeInstanceOf(QuerySqlLevelService);
  });

  it("compiles a level, its page's values bound", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(QuerySqlLevelService);
    const binder = new QuerySqlBinder();

    const { sort } = await instance.compileLevel(
      { field: "color", order: "ascending", page: { limit: 5, offset: 10 } },
      querySqlFixtureMap("postgres"),
      binder,
    );

    expect(sort).toStrictEqual([
      `p."rank" is null`,
      `p."count" asc`,
      `p."rank"`,
      `p."slug"`,
    ]);
    expect(binder.parameters).toStrictEqual([
      "blue",
      "green",
      "red",
      "other",
      5,
      10,
    ]);
  });
});
