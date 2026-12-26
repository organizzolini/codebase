import { getDataSourceToken } from "@nestjs/typeorm";
import { describe, expect, it } from "vitest";

import { ConditionOperator, QueryRootsService } from "@codebase/interface";
import { AttributeValueType } from "@codebase/interface/attributes";
import { AnalyticalIngestService } from "@codebase/persistence";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { QueryLookupService } from "../query-lookup/query-lookup.service";

import { MeandersCheckService } from "./meanders-check.service";

import type {
  AttributeCatalog,
  FilterTreeNode,
  NamedAttribute,
} from "../query-lookup/query-lookup.types";

const PROVIDERS = [
  { provide: getDataSourceToken(), useValue: {} },
  AnalyticalIngestService,
  QueryLookupService,
  QueryRootsService,
];

/** A filterable attribute, or a value of `parentId`. */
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
  valueType: AttributeValueType.CATEGORY,
  ...overrides,
});

const value = (slug: string, parentId: string): NamedAttribute =>
  attribute(slug, { level: "value", parentId, valueType: null });

const ROWS = attribute("rows", {
  isRequired: true,
  valueType: AttributeValueType.NUMBER,
});

const ATTRIBUTES = [
  ROWS,
  attribute("dot-count", { valueType: AttributeValueType.NUMBER }),
  attribute("pattern"),
  value("arcade", "pattern"),
  value("comb", "pattern"),
  { ...value("fret", "pattern"), isFilterable: false },
  attribute("mute", { isFilterable: false }),
  attribute("size", { level: "root", valueType: null }),
];

const CATALOG: AttributeCatalog = {
  bySlug: new Map(ATTRIBUTES.map((found) => [found.slug, found])),
  required: [ROWS],
};

const when = (
  field: string,
  operator: ConditionOperator,
  ...values: string[]
): FilterTreeNode => ({ condition: { field, operator, values } });

const { ALL_OF, ANY, AT_LEAST, BETWEEN, IS, MATCHES } = ConditionOperator;

/** Keeps the required filter beside a condition under test. */
const beside = (node: FilterTreeNode): FilterTreeNode => ({
  and: [when("rows", ANY), node],
});

const build = async (): Promise<MeandersCheckService> => {
  const { instance } = await buildTestingModule(MeandersCheckService, {
    providers: PROVIDERS,
  });

  return instance;
};

describe(MeandersCheckService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(MeandersCheckService, {
      providers: PROVIDERS,
    });

    expect(instance).toBeInstanceOf(MeandersCheckService);
  });

  it.each<[string, FilterTreeNode]>([
    ["a number's numbers", when("rows", IS, "4", "1.5", "-1", "1e+3")],
    ["an open end of a range", when("rows", BETWEEN, "", "4")],
    ["a comparison, which keeps the filter", when("rows", AT_LEAST, "3")],
    ["a category's values and other", beside(when("pattern", IS, "other"))],
    ["a list", beside(when("pattern", ALL_OF, "arcade", "comb"))],
    ["a number under not", { not: when("rows", IS, "4") }],
    [
      "a number in every branch of an or",
      { or: [when("rows", IS, "4"), when("rows", ANY)] },
    ],
    [
      "a number in one branch of an excluded or",
      { not: { or: [when("rows", IS, "4"), when("pattern", ANY)] } },
    ],
  ])("takes %s", async (_case, root) => {
    const service = await build();

    expect(() => {
      service.check(root, CATALOG);
    }).not.toThrow();
  });

  it.each<[string, FilterTreeNode | undefined, string]>([
    [
      "an unknown attribute",
      when("nope", IS, "1"),
      "No attribute is named nope.",
    ],
    [
      "an unknown value",
      beside(when("pattern", IS, "nope")),
      "No value is named nope.",
    ],
    [
      "a value of another attribute",
      beside(when("pattern", IS, "rows")),
      "rows is not a value of pattern.",
    ],
    [
      "other outside IS",
      beside(when("pattern", ALL_OF, "other")),
      "other is not a value of pattern.",
    ],
    [
      "text that is no number",
      when("rows", IS, "rows-4"),
      "rows-4 is not a number.",
    ],
    [
      "a number too large",
      when("rows", IS, "1e+999"),
      "1e+999 is not a number.",
    ],
    [
      "an operator a number does not take",
      when("rows", ALL_OF, "4"),
      "ALL_OF does not apply to rows.",
    ],
    [
      "an operator a category does not take",
      beside(when("pattern", MATCHES, "arcade")),
      "MATCHES does not apply to pattern.",
    ],
    ["a root", when("size", ANY), "size cannot be filtered by."],
    [
      "a value as a field",
      when("arcade", ANY),
      "arcade cannot be filtered by.",
    ],
    ["a mute attribute", when("mute", ANY), "mute cannot be filtered by."],
    [
      "a mute value",
      beside(when("pattern", IS, "fret")),
      "fret cannot be filtered by.",
    ],
    ["an empty node", {}, "sets none of and, or, not or condition"],
    ["no filter", undefined, "must filter by rows"],
    ["only another attribute", when("pattern", ANY), "must filter by rows"],
    [
      "a number in one branch of an or",
      { or: [when("rows", IS, "4"), when("pattern", ANY)] },
      "must filter by rows",
    ],
    [
      "a number in every branch but of an excluded and",
      { not: { and: [when("rows", IS, "4"), when("pattern", ANY)] } },
      "must filter by rows",
    ],
  ])("refuses %s", async (_case, root, message) => {
    const service = await build();

    expect(() => {
      service.check(root, CATALOG);
    }).toThrow(message);
  });

  it("names every attribute and value of a tree", async () => {
    const service = await build();

    expect(
      service.slugsOf({
        or: [
          { not: when("rows", IS, "4") },
          { and: [when("pattern", IS, "arcade")] },
        ],
      }),
    ).toStrictEqual(["rows", "4", "pattern", "arcade"]);
  });

  it("lists the tree's conditions, in the order written", async () => {
    const service = await build();

    expect(
      service.conditionsOf({
        or: [{ not: when("rows", IS, "4") }, when("pattern", ANY)],
      }),
    ).toStrictEqual([
      { field: "rows", operator: IS, values: ["4"] },
      { field: "pattern", operator: ANY, values: [] },
    ]);
  });
});
