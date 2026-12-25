import { describe, expect, it } from "vitest";

import { AttributeValueType } from "@codebase/interface/attributes";
import { compileFilter, QuerySqlBinder } from "@codebase/persistence";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { MeandersMapService } from "./meanders-map.service";

import type {
  AttributeCatalog,
  NamedAttribute,
} from "../query-lookup/query-lookup.types";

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
  const { instance } = await buildTestingModule(MeandersMapService);

  return instance;
};

describe(MeandersMapService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(MeandersMapService);

    expect(instance).toBeInstanceOf(MeandersMapService);
  });

  it("reads meanders alone where only their own columns are named", async () => {
    const service = await build();
    const binder = new QuerySqlBinder();
    const map = service.mapOf(["rows", "rows"], CATALOG, binder);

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

  it("joins one pass over the links of the attributes named", async () => {
    const service = await build();
    const binder = new QuerySqlBinder();
    const map = service.mapOf(["dot-count", "glyph"], CATALOG, binder);

    expect(map.items.from.match(/from meander_attributes/gu)).toHaveLength(1);
    expect(map.items.from).toContain(`group by "link".meander_id`);
    expect(map.read("dot-count")).toStrictEqual({
      kind: "column",
      sql: `coalesce(held."number_0", 0)`,
      type: "double precision",
    });
    expect(binder.parameters).toContain("id-dot-count");
    expect(binder.parameters).toContain("id-glyph-69");
    expect(binder.parameters.join(" ")).not.toContain("id-empty");
  });

  it("gives each value of a category its bit, in as many columns as needed", async () => {
    expect.hasAssertions();

    const service = await build();
    const binder = new QuerySqlBinder();
    const map = service.mapOf(["glyph"], CATALOG, binder);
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
      compileFilter(
        {
          condition: { field: "glyph", operator: "is", values: ["glyph-62"] },
        },
        map,
        binder,
      ),
    ).resolves.toContain(`(held."bits_1" & 1) <> 0`);
  });

  it("holds no column of a category with no values", async () => {
    const service = await build();
    const map = service.mapOf(["empty"], CATALOG, new QuerySqlBinder());

    expect(map.items.from).not.toContain("bits");
    expect(map.read("empty")).toMatchObject({ kind: "flags", values: [] });
  });
});
