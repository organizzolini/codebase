import { describe, expect, it } from "vitest";

import { SortOrder } from "@codebase/interface";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { SortingSqlService } from "./sorting-sql.service";

import type { NamedAttribute } from "../query-lookup/query-lookup.types";
import type { SortKey } from "./sorting-sql.types";

const key = (slug: string, order: SortOrder): SortKey => ({
  field: { id: `id-${slug}`, slug } as NamedAttribute,
  order,
});

const filtered = { parameters: ["x"], sql: "select 1" };

const build = async (): Promise<SortingSqlService> => {
  const { instance } = await buildTestingModule(SortingSqlService);

  return instance;
};

describe(SortingSqlService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SortingSqlService);

    expect(instance).toBeInstanceOf(SortingSqlService);
  });

  it("orders by each key, a missing value as 0, then rows, columns and Code", async () => {
    const service = await build();
    const { parameters, sort, sql } = service.compile({
      filtered,
      keys: [
        key("dot-count", SortOrder.DESCENDING),
        key("turn-count", SortOrder.ASCENDING),
      ],
      page: 3,
      size: 10,
    });

    expect(parameters).toStrictEqual([
      "x",
      "id-dot-count",
      "id-turn-count",
      10,
      20,
    ]);
    expect(sql).toContain(`coalesce("numbers"."key0", 0) as "key0"`);
    expect(sql).toContain(
      `order by "key0" desc, "key1" asc, "rows" asc, "columns" asc, code limit $4::text::bigint offset $5::text::bigint`,
    );
    expect(sort).toStrictEqual([
      `"page"."key0" desc`,
      `"page"."key1" asc`,
      `"page"."rows" asc`,
      `"page"."columns" asc`,
      `"page".code`,
    ]);
  });

  it("sorts by a meander's own columns without reading links", async () => {
    const service = await build();
    const { parameters, sort, sql } = service.compile({
      filtered,
      keys: [key("columns", SortOrder.DESCENDING)],
      page: 1,
      size: 10,
    });

    expect(sql).not.toContain("meander_attributes");
    expect(parameters).toStrictEqual(["x", 10, 0]);
    expect(sort).toStrictEqual([
      `"page"."columns" desc`,
      `"page"."rows" asc`,
      `"page".code`,
    ]);
  });

  it("sorts once by a field, in the order first given", async () => {
    const service = await build();
    const { sql } = service.compile({
      filtered,
      keys: [
        key("dot-count", SortOrder.DESCENDING),
        key("rows", SortOrder.DESCENDING),
        key("dot-count", SortOrder.ASCENDING),
        key("rows", SortOrder.ASCENDING),
      ],
      page: 1,
      size: 10,
    });

    expect(sql).toContain(
      `order by "key0" desc, "rows" desc, "columns" asc, code limit`,
    );
  });

  it("reads the links once, however many keys there are", async () => {
    const service = await build();
    const { sql } = service.compile({
      filtered,
      keys: [
        key("dot-count", SortOrder.ASCENDING),
        key("turn-count", SortOrder.ASCENDING),
      ],
      page: 1,
      size: 10,
    });

    expect(sql.split("from meander_attributes")).toHaveLength(2);
    expect(sql).toContain(
      `max("option"."value") filter (where "option".parent_id = $3) as "key1"`,
    );
  });

  it("reads each key's numbers without joining the kept meanders", async () => {
    const service = await build();
    const { sql } = service.compile({
      filtered,
      keys: [key("dot-count", SortOrder.ASCENDING)],
      page: 1,
      size: 10,
    });

    expect(sql).toContain(
      `on "option".id = "link".attribute_id where "option".parent_id = $2 group by`,
    );
    expect(sql).toContain(`with "picked" as materialized (select 1)`);
  });
});
