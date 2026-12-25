import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { querySqlFixtureMap } from "../../../../../testing/database-testing/fixtures/query-sql/query-sql.fixtures";
import { QuerySqlBinder } from "../../query-sql.entities";

import { QuerySqlPageService } from "./query-sql-page.service";

describe(QuerySqlPageService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(QuerySqlPageService);

    expect(instance).toBeInstanceOf(QuerySqlPageService);
  });

  it("compiles a page, its offset and limit bound", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(QuerySqlPageService);
    const binder = new QuerySqlBinder();

    const { sql } = await instance.compilePage(
      {
        page: { limit: 5, offset: 10 },
        sorting: [{ field: "name", order: "ascending" }],
      },
      querySqlFixtureMap("postgres"),
      binder,
    );

    expect(sql).toContain(`n."name" collate "C" as "key_1"`);
    expect(binder.parameters).toStrictEqual([5, 10]);
  });
});
