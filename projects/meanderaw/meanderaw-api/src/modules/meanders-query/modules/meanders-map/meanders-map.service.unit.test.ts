import { beforeAll, describe, expect, it } from "vitest";

import { AttributeValueType } from "@codebase/interface/attributes";
import {
  QuerySqlBinder,
  QuerySqlFilterService,
  QuerySqlLevelService,
} from "@codebase/persistence";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { MeandersMapService } from "./meanders-map.service";

import type {
  AttributeCatalog,
  NamedAttribute,
} from "../query-lookup/query-lookup.types";
import type { MeandersRead } from "./meanders-map.types";
import type { QuerySqlCondition, QuerySqlMap } from "@codebase/persistence";

const PROVIDERS = [QuerySqlFilterService];

const attribute = (
  slug: string,
  overrides: Partial<NamedAttribute> = {},
): NamedAttribute => ({
  id: `id-${slug}`,
  isFilterable: true,
  isGroupable: true,
  isRequired: false,
  isSelectable: true,
  isSortable: true,
  level: "attribute",
  name: slug,
  note: null,
  parentId: null,
  slug,
  valueType: AttributeValueType.CATEGORY,
  ...overrides,
});

const number = { valueType: AttributeValueType.NUMBER };

/** A category of 70 values, more than one `bigint` has bits for. */
const GLYPHS = Array.from({ length: 70 }, (_, index) =>
  attribute(`glyph-${String(index)}`, {
    level: "value",
    parentId: "id-glyph",
    valueType: null,
  }),
);

const CATALOG: AttributeCatalog = {
  bySlug: new Map(
    [
      attribute("rows", number),
      attribute("dot-count", number),
      attribute("glyph"),
      attribute("empty"),
      ...GLYPHS,
    ].map((found) => [found.slug, found]),
  ),
  required: [],
};

const build = async (): Promise<MeandersMapService> => {
  const { instance } = await buildTestingModule(MeandersMapService, {
    providers: PROVIDERS,
  });

  return instance;
};

/** The map of a query comparing `conditions` and reading `read`. */
const mapping = async (
  { conditions = [], read = [] }: Partial<MeandersRead>,
  binder = new QuerySqlBinder(),
): Promise<QuerySqlMap> => {
  const service = await build();

  return service.mapOf({ conditions, read }, CATALOG, binder);
};

const condition = (
  field: string,
  operator: QuerySqlCondition["operator"],
  ...values: string[]
): QuerySqlCondition => ({ field, operator, values });

/** What the map's storage of a condition's field answers it with. */
const termOf = async (
  map: QuerySqlMap,
  compared: QuerySqlCondition,
): Promise<string> => {
  const storage = map.read(compared.field);
  if (storage?.kind !== "custom") throw new Error("Not a number.");
  const { filter } = storage;

  return filter(compared, new QuerySqlBinder());
};

describe(MeandersMapService, () => {
  let querySqlLevelService: QuerySqlLevelService;
  let querySqlFilterService: QuerySqlFilterService;

  beforeAll(async () => {
    ({ instance: querySqlLevelService } = await buildTestingModule(
      QuerySqlLevelService,
      {
        providers: PROVIDERS,
      },
    ));
    ({ instance: querySqlFilterService } = await buildTestingModule(
      QuerySqlFilterService,
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(MeandersMapService, {
      providers: PROVIDERS,
    });

    expect(instance).toBeInstanceOf(MeandersMapService);
  });

  it("reads meanders alone where only their own columns are named", async () => {
    const binder = new QuerySqlBinder();
    const map = await mapping(
      { conditions: [condition("rows", "is", "2")], read: ["rows"] },
      binder,
    );

    expect(map.items).toStrictEqual({
      from: `meanders as "meander"`,
      id: `"meander".id`,
    });
    expect(binder.parameters).toStrictEqual([]);
    expect(map.read("rows")).toStrictEqual({
      kind: "column",
      sql: `"meander"."rows"`,
      type: "bigint",
    });
    expect(map.read("columns")).toMatchObject({ sql: `"meander"."columns"` });
    expect(map.ties).toStrictEqual([
      `"meander"."rows"`,
      `"meander"."columns"`,
      `"meander".code`,
    ]);
    expect(map.read("dot-count")).toBeUndefined();
  });

  it("compares a number as bits of one column, holding no value of it", async () => {
    expect.hasAssertions();

    const binder = new QuerySqlBinder();
    const atLeast = condition("dot-count", "at-least", "2");
    const below = condition("dot-count", "less-than", "0.5");
    const map = await mapping(
      { conditions: [atLeast, below, atLeast] },
      binder,
    );
    const { from } = map.items;

    expect(from.match(/from meander_attributes/gu)).toHaveLength(1);
    expect(from).toContain(`bit_or("wanted"."met_0") as "met_0"`);
    expect(from).not.toContain("max(");
    // The builder writes the comparison: once a value's, once 0's.
    expect(from).toContain(`coalesce(("option"."value" >= $`);
    // Bit 1 says a value is stored, and each distinct condition has its own.
    await expect(termOf(map, atLeast)).resolves.toMatch(
      /^\(held\."met_0" & 2\) <> 0 or \(coalesce\(held\."met_0" & 1, 0\) = 0 and coalesce\(\(0 >= \$\d+::text::double precision\), false\)\)$/u,
    );
    await expect(termOf(map, below)).resolves.toContain(`& 4) <> 0 or `);
    expect(binder.parameters).toStrictEqual(["2", "0.5", "id-dot-count"]);
  });

  it("goes on to another column past the bits of one", async () => {
    expect.hasAssertions();

    const conditions = Array.from({ length: 70 }, (_, index) =>
      condition("dot-count", "is", String(index)),
    );
    const map = await mapping({ conditions });

    expect(map.items.from).toContain(`bit_or("wanted"."met_1") as "met_1"`);
    await expect(
      termOf(map, condition("dot-count", "is", "69")),
    ).resolves.toContain(`(held."met_1" & 256) <> 0`);
  });

  it("reads no column for any number", async () => {
    expect.hasAssertions();

    const any = condition("dot-count", "any");
    const binder = new QuerySqlBinder();
    const map = await mapping({ conditions: [any] }, binder);

    expect(map.items.from).toBe(`meanders as "meander"`);
    expect(binder.parameters).toStrictEqual([]);
    await expect(termOf(map, any)).resolves.toBe("true");
  });

  it("reads a number's value only where it is grouped or sorted by", async () => {
    const binder = new QuerySqlBinder();
    const map = await mapping({ read: ["dot-count"] }, binder);
    const storage = map.read("dot-count");
    const custom = storage?.kind === "custom" ? storage : undefined;
    const { sql } = await querySqlLevelService.compileLevel(
      { field: "dot-count", page: { limit: 1, offset: 0 } },
      map,
      binder,
    );

    expect(map.items.from).toContain(`max("wanted"."number_0") as "number_0"`);
    expect(map.items.from).not.toContain("met_");
    expect(custom?.headings?.(binder)).toBe(`coalesce(counted."number_0", 0)`);
    expect(custom?.sortKey?.(binder)).toBe(`coalesce(counted."number_0", 0)`);
    // A heading's slug holds no dot, and a whole number none to write.
    expect(sql).toContain(
      String.raw`replace(regexp_replace(g."key"::text, '\.0$', ''), '.', '-')`,
    );
  });

  it("compares the value itself where the statement reads it anyway", async () => {
    expect.hasAssertions();

    const atLeast = condition("dot-count", "at-least", "2");
    const map = await mapping({ conditions: [atLeast], read: ["dot-count"] });

    // Bits beside the values would be a second pass over the same links.
    expect(map.items.from.match(/from meander_attributes/gu)).toHaveLength(1);
    expect(map.items.from).not.toContain("met_");
    await expect(termOf(map, atLeast)).resolves.toContain(
      `coalesce(counted."number_0", 0) >= $`,
    );
  });

  it("joins the values apart from the bits", async () => {
    const map = await mapping({
      conditions: [condition("glyph", "is", "glyph-1")],
      read: ["dot-count"],
    });

    // Both in one pass made DuckDB several times slower to filter.
    expect(map.items.from.match(/from meander_attributes/gu)).toHaveLength(2);
    expect(map.items.from).toContain(`group by "link".meander_id) as held on`);
    expect(map.items.from).toContain(
      `group by "link".meander_id) as counted on`,
    );
  });

  it("gives each value of a category its bit, in as many columns as needed", async () => {
    expect.hasAssertions();

    const binder = new QuerySqlBinder();
    const map = await mapping({ read: ["glyph"] }, binder);
    const storage = map.read("glyph");

    expect(storage).toMatchObject({
      kind: "flags",
      values: GLYPHS.map(({ slug }) => slug),
    });

    const columnOf = storage?.kind === "flags" ? storage.columnOf : () => "";

    expect(columnOf("glyph-0")).toBe(`(held."bits_0" & 1) <> 0`);
    expect(columnOf("glyph-61")).toBe(
      `(held."bits_0" & 2305843009213693952) <> 0`,
    );
    expect(columnOf("glyph-62")).toBe(`(held."bits_1" & 1) <> 0`);
    expect(columnOf("glyph-69")).toBe(`(held."bits_1" & 128) <> 0`);
    expect(() => columnOf("nope")).toThrow(RangeError);
    await expect(
      querySqlFilterService.compileFilter(
        {
          condition: { field: "glyph", operator: "is", values: ["glyph-62"] },
        },
        map,
        binder,
      ),
    ).resolves.toContain(`(held."bits_1" & 1) <> 0`);
  });

  it("holds no column of a category with no values", async () => {
    const map = await mapping({ read: ["empty"] });

    expect(map.items.from).not.toContain("bits");
    expect(map.read("empty")).toMatchObject({ kind: "flags", values: [] });
  });
});
