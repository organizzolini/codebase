import { describe, expect, it } from "vitest";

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
  parentId: null,
  slug,
  ...overrides,
});

const LETTER = attribute("letter");
const ATTRIBUTES = [
  LETTER,
  attribute("alef", { isGroupable: false, parentId: "letter" }),
  attribute("trait"),
  attribute("mute", { isGroupable: false }),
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
    expect(opened).toStrictEqual([
      {
        child: { field: LETTER, kind: "links", picks: [LETTER] },
        kind: "not",
      },
    ]);
  });

  it("lists a field's values, then Other, ordered to a unique slug", async () => {
    const service = await build();
    const { parameters, sort, sql } = service.statement({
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
    const { sql } = service.statement({
      filtered: { parameters: [], sql: "select 1" },
      level: { chosen: [], field: LETTER, hasOther: true },
      ...pagination,
    });

    expect(sql).toContain("from attributes where false");
    expect(sql).toContain("union all");
  });

  it("leaves the totals of an empty page", async () => {
    const service = await build();
    const level = { chosen: undefined, field: LETTER, hasOther: true };

    expect(
      service.answer(
        [
          {
            count: null,
            items: 7,
            name: null,
            note: null,
            slug: null,
            total: 3,
          },
        ],
        { level, pagination },
      ),
    ).toStrictEqual({
      groups: { headings: [], pageInfo: { ...pagination, total: 3 } },
      meanders: null,
      pageInfo: { ...pagination, total: 7 },
    });
    expect(service.answer([], { level, pagination }).pageInfo.total).toBe(0);
  });

  it.each<[string, readonly string[], string]>([
    ["a field not to group by", ["mute"], "mute cannot be grouped by."],
    ["a value as a level", ["alef"], "alef cannot be grouped by."],
    ["an unknown level", ["nope"], "nope"],
  ])("refuses %s", async (_case, levels, message) => {
    const service = await build();

    expect(() =>
      service.plan({ grouping: { levels: [...levels] }, pagination }, CATALOG),
    ).toThrow(message);
  });
});
