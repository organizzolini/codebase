import { getDataSourceToken } from "@nestjs/typeorm";
import { describe, expect, it } from "vitest";

import { QueryRootsService } from "@codebase/interface";
import { AttributeValueType } from "@codebase/interface/attributes";
import { AnalyticalIngestService } from "@codebase/persistence";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { QueryLookupService } from "../query-lookup/query-lookup.service";

import { MeandersHeadingsService } from "./meanders-headings.service";

import type {
  AttributeCatalog,
  NamedAttribute,
} from "../query-lookup/query-lookup.types";

const PROVIDERS = [
  { provide: getDataSourceToken(), useValue: {} },
  AnalyticalIngestService,
  QueryLookupService,
  QueryRootsService,
];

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
  name: slug,
  note: null,
  parentId: null,
  slug,
  valueType: null,
  ...overrides,
});

const value = (slug: string, note: null | string = null): NamedAttribute =>
  attribute(slug, {
    isGroupable: false,
    level: "value",
    name: slug.toUpperCase(),
    note,
    parentId: "letter",
  });

const LETTER = attribute("letter", { valueType: AttributeValueType.CATEGORY });
const COUNT = attribute("count", { valueType: AttributeValueType.NUMBER });
/** In the order the lookup answers: a category's values in menu order. */
const ATTRIBUTES = [
  LETTER,
  COUNT,
  value("bet", "Second"),
  value("alef"),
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

const build = async (): Promise<MeandersHeadingsService> => {
  const { instance } = await buildTestingModule(MeandersHeadingsService, {
    providers: PROVIDERS,
  });

  return instance;
};

describe(MeandersHeadingsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(MeandersHeadingsService, {
      providers: PROVIDERS,
    });

    expect(instance).toBeInstanceOf(MeandersHeadingsService);
  });

  it("names every slug of its headings but other", async () => {
    const service = await build();

    expect(service.slugsOf(["letter/other", "letter/alef"])).toStrictEqual([
      "letter",
      "letter",
      "alef",
    ]);
  });

  it("names no more of a malformed heading than two slugs could be", async () => {
    const service = await build();

    expect(
      service.slugsOf(["letter/alef/beh/gimel", `letter/${"a".repeat(129)}`]),
    ).toStrictEqual(["letter", "alef", "letter"]);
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
    ["count/0", "0"],
    ["count/0-125", "0.125"],
  ])("opens %s as the number %s", async (step, number) => {
    const service = await build();
    const { opened } = service.plan(
      { grouping: { levels: ["count"] }, pagination, path: [step] },
      CATALOG,
    );

    expect(opened).toStrictEqual([{ field: "count", value: number }]);
  });

  it.each(["alef", "other"])(
    "refuses %s as a number's heading",
    async (heading) => {
      const service = await build();
      const grouping = { levels: ["count"] };

      expect(() =>
        service.plan(
          { grouping, pagination, path: [`count/${heading}`] },
          CATALOG,
        ),
      ).toThrow(`${heading} is not a heading of count.`);
    },
  );

  it("lists every heading of a level with none chosen", async () => {
    const service = await build();
    const { level } = service.plan(
      { grouping: { levels: ["letter"] }, pagination },
      CATALOG,
    );

    expect(level).toStrictEqual({ field: LETTER, headings: [] });
  });

  it.each<[string, string[], string[]]>([
    [
      "count",
      ["count/2", "count/10", "count/0-5", "count/2"],
      ["0-5", "2", "10"],
    ],
    [
      "letter",
      ["letter/other", "letter/alef", "letter/bet"],
      ["bet", "alef", "other"],
    ],
    ["letter", ["letter/other"], ["other"]],
  ])(
    "hands over %s's chosen headings in menu order",
    async (field, filters, headings) => {
      const service = await build();
      const grouping = { filters, levels: [field] };
      const { level } = service.plan({ grouping, pagination }, CATALOG);

      expect(level?.headings).toStrictEqual(headings);
    },
  );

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

  it("answers a category's headings by their values' names and notes", async () => {
    const service = await build();
    const row = { items: 7, total: 3 };
    const page = service.pageOf(
      [
        { ...row, count: 2, slug: "bet" },
        { ...row, count: 1, slug: "other" },
      ],
      { catalog: CATALOG, field: LETTER, pagination },
    );

    expect(page).toStrictEqual({
      groups: {
        headings: [
          {
            count: 2,
            filter: "letter/bet",
            metrics: [],
            name: "BET",
            note: "Second",
          },
          {
            count: 1,
            filter: "letter/other",
            metrics: [],
            name: "Other",
            note: null,
          },
        ],
        pageInfo: { ...pagination, total: 3 },
      },
      meanders: null,
      pageInfo: { ...pagination, total: 7 },
    });
  });

  it("answers a number's heading by its slug, named as the number", async () => {
    const service = await build();
    const page = service.pageOf(
      [{ count: 2, items: 2, slug: "0-125", total: 1 }],
      { catalog: CATALOG, field: COUNT, pagination },
    );

    expect(page.groups?.headings).toStrictEqual([
      {
        count: 2,
        filter: "count/0-125",
        metrics: [],
        name: "0.125",
        note: null,
      },
    ]);
  });

  it("answers a page past the end with both totals", async () => {
    const service = await build();
    const page = service.pageOf(
      [{ count: null, items: 7, slug: null, total: 3 }],
      { catalog: CATALOG, field: COUNT, pagination },
    );

    expect(page.groups).toStrictEqual({
      headings: [],
      pageInfo: { ...pagination, total: 3 },
    });
    expect(page.pageInfo).toStrictEqual({ ...pagination, total: 7 });
  });
});
