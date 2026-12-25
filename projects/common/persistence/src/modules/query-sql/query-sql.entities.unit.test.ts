import { describe, expect, it } from "vitest";

import { QuerySqlBinder } from "./query-sql.entities";

describe(QuerySqlBinder, () => {
  it("casts from text, giving a value of a type one placeholder", () => {
    const binder = new QuerySqlBinder();

    expect([
      binder.bind("1", "text"),
      binder.bind(1, "bigint"),
      binder.bind("1", "bigint"),
      binder.bind("1", "text"),
    ]).toStrictEqual([
      "$1::text",
      "$2::text::bigint",
      "$2::text::bigint",
      "$1::text",
    ]);
    expect(binder.parameters).toStrictEqual(["1", 1]);
  });

  it("names each common table expression once", () => {
    const binder = new QuerySqlBinder();

    expect([
      binder.with("select 1"),
      binder.with("select 2"),
      binder.with("select 1"),
    ]).toStrictEqual([`"common_1"`, `"common_2"`, `"common_1"`]);
    expect(binder.expressions).toStrictEqual([
      `"common_1" as (select 1)`,
      `"common_2" as (select 2)`,
    ]);
  });
});
