import { describe, expect, it } from "vitest";

import { AttributeValueType } from "@codebase/interface/attributes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { MEANDER_LINKS } from "./meanders-map.constants";
import { MeandersMapService } from "./meanders-map.service";

import type {
  AttributeCatalog,
  NamedAttribute,
} from "../query-lookup/query-lookup.types";
import type { QuerySqlMap } from "@codebase/persistence";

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
const glyph = {
  level: "value",
  parentId: "id-glyph",
  valueType: null,
} as const;
const DOTS = new Map([["id-dots-2", 2]]);

const CATALOG: AttributeCatalog = {
  bySlug: new Map(
    [
      attribute("rows", number),
      attribute("dot-count", number),
      attribute("cross-count", number),
      attribute("glyph"),
      attribute("glyph-a", glyph),
      attribute("glyph-b", glyph),
      attribute("empty"),
      attribute("letters", { level: "root", valueType: null }),
    ].map((found) => [found.slug, found]),
  ),
  numbers: new Map([["id-dot-count", DOTS]]),
  required: [],
};

/** The map of the catalog. */
const mapping = async (): Promise<QuerySqlMap> => {
  const { instance } = await buildTestingModule(MeandersMapService);

  return instance.mapOf(CATALOG);
};

describe(MeandersMapService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(MeandersMapService);

    expect(instance).toBeInstanceOf(MeandersMapService);
  });

  it("reads the meanders, and what each row holds itself, from its table", async () => {
    const map = await mapping();

    expect(map.items).toStrictEqual({
      from: `meanders as "meander"`,
      id: `"meander".id`,
    });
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
  });

  it("reads another number by its links, 0 where none is stored", async () => {
    const map = await mapping();
    const storage = map.read("dot-count");

    expect(storage).toMatchObject({
      absent: 0,
      kind: "number",
      numbers: DOTS,
      table: MEANDER_LINKS,
    });
    // A heading's slug holds no dot, and a whole number none to write.
    expect(storage?.kind === "number" && storage.slug?.("key")).toBe(
      String.raw`replace(regexp_replace(key::text, '\.0$', ''), '.', '-')`,
    );
    expect(map.read("cross-count")).toMatchObject({ numbers: new Map() });
  });

  it("reads a category by the links to its values, in menu order", async () => {
    const map = await mapping();
    const storage = map.read("glyph");
    const idsOf = storage?.kind === "link" ? storage.idsOf : () => [];

    expect(storage).toMatchObject({
      kind: "link",
      table: MEANDER_LINKS,
      values: ["glyph-a", "glyph-b"],
    });
    expect(idsOf("glyph-b")).toStrictEqual(["id-glyph-b"]);
    expect(() => idsOf("nope")).toThrow(new RangeError("nope is not a value."));
    expect(map.read("empty")).toMatchObject({ kind: "link", values: [] });
  });

  it("stores no value, no root and nothing it does not know", async () => {
    const map = await mapping();

    expect(map.read("glyph-a")).toBeUndefined();
    expect(map.read("letters")).toBeUndefined();
    expect(map.read("nope")).toBeUndefined();
  });
});
