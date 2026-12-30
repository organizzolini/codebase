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

  it("reads a link table once, whatever is asked of it", () => {
    const binder = new QuerySqlBinder();
    const table = {
      item: "item_id",
      table: "links",
      type: "bigint",
      value: "value_id",
    } as const;

    expect([
      binder.holds(table, ["1", "2"]),
      binder.holds(table, ["2", "1"]),
      binder.holds(table, ["2"]),
      binder.least(table, new Map([["2", 5]])),
      binder.least(table, new Map([["2", 5]])),
    ]).toStrictEqual([
      `(held_1."bits_0" & 1) <> 0`,
      `(held_1."bits_0" & 1) <> 0`,
      `(held_1."bits_0" & 2) <> 0`,
      `held_1."number_0"`,
      `held_1."number_0"`,
    ]);
    expect(binder.joins("e.id")).toBe(
      ` left join (select "linked".item_id as "item", bit_or(h."bits_0") as "bits_0", min(h."number_0") as "number_0" from links as "linked" join (values ($1::text::bigint, 1::bigint, null::double precision), ($2::text::bigint, 3::bigint, 5::double precision)) as h("id", "bits_0", "number_0") on h."id" = "linked".value_id where "linked".value_id in ($1::text::bigint, $2::text::bigint) group by 1) as held_1 on held_1."item" = e.id`,
    );
    expect(binder.parameters).toStrictEqual(["1", "2"]);
  });

  it("joins a subquery's links there, binding in the statement", () => {
    const binder = new QuerySqlBinder();
    const table = {
      item: "slug",
      table: "kin",
      type: "bigint",
      value: "kin_id",
    } as const;
    binder.bind("1", "text");
    const nested = binder.nested();

    expect(nested.holds(table, ["2"])).toBe(`(held_1."bits_0" & 1) <> 0`);
    expect(nested.with("select 1")).toBe(`"common_1"`);
    expect(nested.joins("e.slug")).toContain("($2::text::bigint, 1::bigint)");
    expect(binder.joins("n.id")).toBe("");
    expect(nested.parameters).toStrictEqual(binder.parameters);
    expect(nested.expressions).toStrictEqual(binder.expressions);
  });

  it("reads no link table for no ids", () => {
    const binder = new QuerySqlBinder();
    const table = {
      item: "item_id",
      table: "links",
      type: "bigint",
      value: "value_id",
    } as const;

    expect([
      binder.holds(table, []),
      binder.least(table, new Map()),
      binder.joins("e.id"),
    ]).toStrictEqual(["false", "null::double precision", ""]);
  });
});
