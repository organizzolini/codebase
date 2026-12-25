import { describe, expect, it } from "vitest";

import { AttributeValueType } from "@codebase/interface/attributes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { GroupingSqlService } from "./grouping-sql.service";

import type {
  AttributeCatalog,
  NamedAttribute,
} from "../query-lookup/query-lookup.types";

/** An attribute whose id is its slug. */
const attribute = (
  slug: string,
  overrides: Partial<NamedAttribute> = {},
): NamedAttribute => ({
  id: slug,
  isFilterable: true,
  isGroupable: true,
  isRequired: false,
  isSelectable: true,
  isSortable: true,
  level: "attribute",
  parentId: null,
  slug,
  valueType: null,
  ...overrides,
});

const LETTER = attribute("letter", { valueType: AttributeValueType.CATEGORY });
const COUNT = attribute("count", { valueType: AttributeValueType.NUMBER });
const ATTRIBUTES = [
  LETTER,
  COUNT,
  attribute("alef", { isGroupable: false, level: "value", parentId: "letter" }),
  attribute("trait"),
  attribute("mute", { isGroupable: false }),
  // Every flag set, so only its level refuses it.
  attribute("size", { level: "root" }),
];
const CATALOG: AttributeCatalog = {
  bySlug: new Map(ATTRIBUTES.map((entry) => [entry.slug, entry])),
  required: [],
};

const pagination = { page: 2, size: 10 };

const build = async (): Promise<GroupingSqlService> => {
  const { instance } = await buildTestingModule(GroupingSqlService);

  return instance;
};

describe(GroupingSqlService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(GroupingSqlService);

    expect(instance).toBeInstanceOf(GroupingSqlService);
  });

  it("names every slug of a grouping and its path but other", async () => {
    const service = await build();

    expect(
      service.slugsOf({
        grouping: { filters: ["letter/other"], levels: ["letter"] },
        pagination,
        path: ["letter/alef"],
      }),
    ).toStrictEqual(["letter", "letter", "letter", "alef"]);
  });

  it("opens Other as the meanders holding no value of the field", async () => {
    const service = await build();
    const { level, opened } = service.plan(
      {
        grouping: { levels: ["letter", "trait"] },
        pagination,
        path: ["letter/other"],
      },
      CATALOG,
    );

    expect(level?.field.slug).toBe("trait");
    expect(opened).toStrictEqual([{ field: "letter", value: "other" }]);
  });

  it.each([
    ["count/4", "4"],
    ["count/0-125", "0.125"],
    ["count/other", "0"],
  ])("opens %s as the number %s", async (step, value) => {
    const service = await build();
    const { opened } = service.plan(
      { grouping: { levels: ["count"] }, pagination, path: [step] },
      CATALOG,
    );

    expect(opened).toStrictEqual([{ field: "count", value }]);
  });

  it("refuses a number's heading that is no number", async () => {
    const service = await build();
    const grouping = { levels: ["count"] };

    expect(() =>
      service.plan({ grouping, pagination, path: ["count/alef"] }, CATALOG),
    ).toThrow("alef is not a heading of count.");
  });

  it("lists a number's chosen headings by number", async () => {
    const service = await build();
    const grouping = { filters: ["count/2", "count/0-5"], levels: ["count"] };
    const { level } = service.plan({ grouping, pagination }, CATALOG);

    expect(level?.chosen).toStrictEqual(["2", "0.5"]);

    const { parameters, sql } = service.compile({
      filtered: { parameters: [], sql: "select 1" },
      level: { chosen: ["2", "0.5"], field: COUNT, hasOther: false },
      ...pagination,
    });

    expect(sql).toContain(
      `parent_id = $1 and ("value" = $2::text::double precision or "value" = $3::text::double precision)`,
    );
    expect(parameters.slice(0, 3)).toStrictEqual(["count", "2", "0.5"]);
  });

  it("lists a field's values, then Other, ordered to a unique slug", async () => {
    const service = await build();
    const { parameters, sort, sql } = service.compile({
      filtered: { parameters: [], sql: "select 1" },
      level: { chosen: undefined, field: LETTER, hasOther: true },
      ...pagination,
    });

    expect(sql).toContain("from attributes where parent_id = $1");
    expect(sql).toContain("union all");
    expect(parameters).toStrictEqual(["letter", "letter", 10, 10]);
    expect(sort.at(-1)).toBe(`"page".slug`);
  });

  it("lists only Other when nothing else is chosen", async () => {
    const service = await build();
    const { sql } = service.compile({
      filtered: { parameters: [], sql: "select 1" },
      level: { chosen: [], field: LETTER, hasOther: true },
      ...pagination,
    });

    expect(sql).toContain("from attributes where false");
    expect(sql).toContain("union all");
  });

  it("lists no number when only Other is chosen", async () => {
    const service = await build();
    const { sql } = service.compile({
      filtered: { parameters: [], sql: "select 1" },
      level: { chosen: [], field: COUNT, hasOther: true },
      ...pagination,
    });

    expect(sql).toContain("parent_id = $1 and (false)");
  });

  it.each<[string, readonly string[], string]>([
    ["a field not to group by", ["mute"], "mute cannot be grouped by."],
    ["a value as a level", ["alef"], "alef cannot be grouped by."],
    ["a root as a level", ["size"], "size cannot be grouped by."],
    ["an unknown level", ["nope"], "nope"],
  ])("refuses %s", async (_case, levels, message) => {
    const service = await build();

    expect(() =>
      service.plan({ grouping: { levels: [...levels] }, pagination }, CATALOG),
    ).toThrow(message);
  });

  it("refuses a root's heading among the chosen ones", async () => {
    const service = await build();
    const grouping = { filters: ["size/other"], levels: ["letter"] };

    expect(() => service.plan({ grouping, pagination }, CATALOG)).toThrow(
      "size cannot be grouped by.",
    );
  });
});
