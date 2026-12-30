import { createMock } from "@golevelup/ts-vitest";
import { getRepositoryToken } from "@nestjs/typeorm";
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  ConditionOperator,
  queryInputSchema,
  QueryPropertiesService,
  QueryRootsService,
} from "@codebase/interface";
import { AttributeValueType } from "@codebase/interface/attributes";
import { authorEras, type Repository, Text } from "@codebase/lexico-db";
import {
  AnalyticalAnswersService,
  AnalyticalIngestService,
} from "@codebase/persistence";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { LibraryAttributesService } from "./library-attributes.service";

import type { LibraryValueRow } from "./library-attributes.types";
import type { GraphQLData } from "@codebase/interface";
import type { Attribute } from "@codebase/interface/attributes";

const { ANY, AT_LEAST, AT_MOST, BETWEEN, CONTAINS } = ConditionOperator;
const { GREATER_THAN, IS, LESS_THAN, STARTS_WITH } = ConditionOperator;
const { CATEGORY, NUMBER, TEXT } = AttributeValueType;

const OPERATORS = {
  [CATEGORY]: [IS, ANY],
  [NUMBER]: [IS, BETWEEN, AT_LEAST, AT_MOST, GREATER_THAN, LESS_THAN, ANY],
  [TEXT]: [CONTAINS, IS, STARTS_WITH, ANY],
};

/** Attributes that compare otherwise than their kind: years only overlap. */
const OWN_OPERATORS: ReadonlyMap<string, readonly ConditionOperator[]> =
  new Map([
    ["about-any-field", [CONTAINS]],
    ["author-years", [BETWEEN, ANY]],
    ["inscription-years", [BETWEEN, ANY]],
  ]);

/** The spec's table: filter, group, sort, select, kind; and the search box's. */
const TABLE = [
  ["author", "filter group sort select", CATEGORY],
  ["author-full-name", "filter sort select", TEXT],
  ["era", "filter group sort select", CATEGORY],
  ["author-years", "filter sort select", NUMBER],
  ["work", "filter group select", CATEGORY],
  ["title", "filter sort", TEXT],
  ["about-any-field", "filter", TEXT],
  ["collection", "filter group sort select", CATEGORY],
  ["edition", "filter sort select", TEXT],
  ["editors", "filter select", TEXT],
  ["print-year", "filter sort select", NUMBER],
  ["province", "filter group select", CATEGORY],
  ["inscription-type", "filter group select", CATEGORY],
  ["material", "filter group select", CATEGORY],
  ["find-spot", "filter select", TEXT],
  ["inscription-years", "filter sort select", NUMBER],
  ["line-count", "filter sort select", NUMBER],
  ["word-count", "filter sort select", NUMBER],
  ["recognised-word-count", "filter sort select", NUMBER],
] as const;

/** One value of the data. */
const value = (
  attribute: string,
  slug: string,
  name: string,
  note: null | string = null,
): LibraryValueRow => ({ attribute, name, note, slug });

const VALUES = [
  value("author", "livy", "Livy"),
  value("author", "vergil", "Vergil"),
  value("work", "livy-history", "History", "A work by Livy"),
  value("province", "roma", "Roma"),
];

const ingest = createMock<AnalyticalIngestService>();

const PROVIDERS = [
  AnalyticalAnswersService,
  { provide: AnalyticalIngestService, useValue: ingest },
  {
    provide: getRepositoryToken(Text),
    useValue: createMock<Repository<Text>>(),
  },
];

describe(LibraryAttributesService, () => {
  let service: LibraryAttributesService;

  beforeEach(async () => {
    vi.resetAllMocks();
    ingest.readSnapshot.mockResolvedValue("1");
    ingest.query.mockResolvedValue(VALUES);
    ({ instance: service } = await buildTestingModule(
      LibraryAttributesService,
      { providers: PROVIDERS },
    ));
  });

  /** The rows, by slug. */
  const readRows = async (): Promise<Map<string, GraphQLData<Attribute>>> => {
    const { attributes } = await service.findAll();

    return new Map(attributes.map((row) => [row.slug, row]));
  };

  /** The slugs listed under a parent, in its order. */
  const childrenOf = async (parent: string): Promise<string[]> => {
    const rows = await readRows();

    return [...rows.values()]
      .flatMap(({ parents, slug }) =>
        parents
          .filter((link) => link.slug === parent)
          .map(({ order }) => ({ order, slug })),
      )
      .toSorted((left, right) => left.order - right.order)
      .map(({ slug }) => slug);
  };

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(LibraryAttributesService, {
      providers: PROVIDERS,
    });

    expect(instance).toBeInstanceOf(LibraryAttributesService);
  });

  it.each(TABLE)("allows %s exactly: %s", async (slug, uses, valueType) => {
    expect.hasAssertions();

    const rows = await readRows();

    expect(rows.get(slug)).toMatchObject({
      isDisabled: false,
      isFilterable: uses.includes("filter"),
      isFilteringRequired: false,
      isGroupable: uses.includes("group"),
      isGroupingRequired: false,
      isMultivalued: false,
      isSelectable: uses.includes("select"),
      isSortable: uses.includes("sort"),
      operators: OWN_OPERATORS.get(slug) ?? OPERATORS[valueType],
      valueType,
    });
  });

  it("lists every root, then the table's attributes, then every value", async () => {
    expect.hasAssertions();

    const { attributes } = await service.findAll();
    const kinds = attributes.map(({ parents, valueType }) =>
      parents.length === 0 ? "root" : valueType ? "attribute" : "value",
    );

    expect([...new Set(kinds)]).toStrictEqual(["root", "attribute", "value"]);
    expect(kinds).toStrictEqual(
      ["root", "attribute", "value"].flatMap((kind) =>
        kinds.filter((each) => each === kind),
      ),
    );
    expect(
      attributes.flatMap(({ slug, valueType }) => (valueType ? [slug] : [])),
    ).toStrictEqual(TABLE.map(([slug]) => slug));
  });

  it("puts every attribute under one root, which allows nothing itself", async () => {
    expect.hasAssertions();

    const rows = await readRows();
    const roots = [...rows.values()].filter(
      ({ parents }) => parents.length === 0,
    );
    const children = await Promise.all(
      roots.map(async ({ slug }) => childrenOf(slug)),
    );

    expect(children.flat()).toStrictEqual(TABLE.map(([slug]) => slug));
    expect(rows.get("print-year")?.parents).toStrictEqual([
      { order: 4, slug: "about-sources" },
    ]);
    for (const root of roots) {
      expect(root).toMatchObject({
        isFilterable: false,
        isGroupable: false,
        isSelectable: false,
        isSortable: false,
        operators: [],
        valueType: null,
      });
    }
  });

  it("starts by author then work, their facts shown, in title order", async () => {
    expect.hasAssertions();

    const { attributes } = await service.findAll();
    const slugsOf = (
      flag: "isGroupingDefault" | "isSelectingDefault" | "isSortingDefault",
    ): string[] =>
      attributes.filter((row) => row[flag]).map(({ slug }) => slug);

    expect(slugsOf("isGroupingDefault")).toStrictEqual(["author", "work"]);
    expect(slugsOf("isSelectingDefault")).toStrictEqual([
      "author-full-name",
      "era",
      "author-years",
    ]);
    expect(slugsOf("isSortingDefault")).toStrictEqual(["title"]);
  });

  it("fixes an author's facts by author, and the author too by work", async () => {
    expect.hasAssertions();

    const { attributes } = await service.findAll();
    const fixed = attributes.flatMap(({ properties, slug }) =>
      properties ? [[slug, properties]] : [],
    );
    const { instance } = await buildTestingModule(QueryPropertiesService);

    expect(fixed).toStrictEqual([
      ["author", ["author-full-name", "era", "author-years"]],
      ["work", ["author", "author-full-name", "era", "author-years"]],
    ]);
    expect(
      instance.facetOf("author-years", ["era", "author", "work"], attributes),
    ).toBe(1);
    expect(instance.facetOf("era", ["era", "author"], attributes)).toBe(0);
    expect(instance.facetOf("author", ["work"], attributes)).toBe(0);
    expect(
      instance.facetOf("author-years", ["province"], attributes),
    ).toBeUndefined();
  });

  it("lists the eras from the first to the last", async () => {
    expect.hasAssertions();

    const rows = await readRows();
    const eras = await childrenOf("era");

    expect(eras.map((slug) => rows.get(slug)?.name)).toStrictEqual(authorEras);
    expect(eras).toStrictEqual([
      "archaic",
      "classical",
      "imperial",
      "late",
      "medieval",
      "neo-latin",
    ]);
  });

  it("lists the data's values under their attribute, a work with its author", async () => {
    expect.hasAssertions();

    const rows = await readRows();

    await expect(childrenOf("author")).resolves.toStrictEqual([
      "livy",
      "vergil",
    ]);
    await expect(childrenOf("collection")).resolves.toStrictEqual([]);
    expect(rows.get("livy-history")).toMatchObject({
      isFilterable: true,
      isGroupable: false,
      isSelectable: false,
      isSortable: false,
      name: "History",
      note: "A work by Livy",
      operators: [],
      parents: [{ order: 1, slug: "work" }],
      valueType: null,
    });
    expect(rows.get("livy")?.note).toBe("");
  });

  it("names slugs a query can hold, and stands a root for its attributes", async () => {
    expect.hasAssertions();

    const { attributes } = await service.findAll();
    const { instance } = await buildTestingModule(QueryRootsService);

    expect(() =>
      queryInputSchema().parse({
        pagination: { page: 1, size: 1 },
        selecting: { attributes: attributes.map(({ slug }) => slug) },
      }),
    ).not.toThrow();
    expect(
      instance.expandRoots(
        ["about-inscriptions"],
        attributes.filter(
          ({ isGroupable, parents }) => isGroupable || parents.length === 0,
        ),
      ),
    ).toStrictEqual(["province", "inscription-type", "material"]);
  });

  it("offers the metrics of a heading, and the query limits", async () => {
    expect.hasAssertions();

    const { limits, metrics } = await service.findAll();

    expect(metrics.map(({ name, slug }) => [slug, name])).toStrictEqual([
      ["texts", "Texts"],
      ["works", "Works"],
      ["total-words", "Total words"],
    ]);
    expect(limits).toStrictEqual({
      filterNodes: 256,
      groupingFacets: 8,
      selectingAttributes: 128,
      sortingFacets: 8,
    });
  });

  it("reads the values once until the copies change", async () => {
    expect.hasAssertions();

    await Promise.all([service.findAll(), service.findAll()]);
    await service.findAll();

    expect(ingest.query).toHaveBeenCalledTimes(1);

    ingest.readSnapshot.mockResolvedValue("2");
    ingest.query.mockResolvedValue([value("province", "dacia", "Dacia")]);

    await expect(childrenOf("province")).resolves.toStrictEqual(["dacia"]);
    expect(ingest.query).toHaveBeenCalledTimes(2);
  });
});
