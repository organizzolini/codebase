import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  FILTER_MAXIMUM_NODES,
  GROUPING_MAXIMUM_FILTERS,
  GROUPING_MAXIMUM_LEVELS,
  SELECTING_MAXIMUM_ATTRIBUTES,
  SORTING_MAXIMUM_LEVELS,
} from "@codebase/interface";
import { Meander } from "@codebase/meanderaw-db";

import { linkMeander, saveAttributes } from "../../../testing/attribute-seed";
import {
  DATABASE_TIMEOUT_MILLISECONDS,
  startMeanderawApplication,
  takeOverIngest,
} from "../../../testing/meanderaw-application";
import { SORTING_MAXIMUM_ATTRIBUTES } from "../../meanderaw-api.constants";

import { AttributesModule } from "./attributes.module";

import type { SeedField } from "../../../testing/attribute-seed";
import type { MeanderawApplication } from "../../../testing/meanderaw-application";

const QUERY = `{ attributes {
  attributes {
    slug name note icon link section value parent count isDisabled isNumeric
    isDiscrete isFilteringRequired isGroupingDefault isSelectingDefault
    isSortingDefault operators strips valueType parents { order slug }
    defaultFilter { operator values } groupingSteps { slug name } implies
    isFilterable isGroupable isGroupingRequired isMultivalued isSelectable
    isSortable
  }
  limits { filterNodes groupingFilters groupingLevels selectingAttributes sortingAttributes sortingLevels }
  metrics { slug }
} }`;

/** The roots, the one written second ranked first. */
const PATTERNS = { name: "Patterns", rank: 1, slug: "patterns" };
const SIZE = { name: "Size", rank: 2, slug: "size" };

/** A flag field, a number with values, and a field nothing holds. */
const FIELDS: readonly SeedField[] = [
  {
    isGroupable: true,
    isGroupDefault: true,
    isSelectedDefault: true,
    name: "Pattern",
    rank: 1,
    root: PATTERNS,
    section: "Patterns",
    slug: "pattern",
    values: [
      { link: "https://example.com/arcade", name: "Arcade", slug: "arcade" },
      { note: "Stripes.", slug: "bars" },
    ],
  },
  {
    defaultValue: 10,
    isFilterRequired: true,
    isGroupable: true,
    isSortable: true,
    isSortedDefault: true,
    rank: 1,
    root: SIZE,
    slug: "rows",
    values: [
      { name: "10", slug: "rows-10", value: 10 },
      { icon: "rows-2", name: "2", slug: "rows-2", value: 2 },
    ],
  },
  {
    isFilterable: false,
    isSelectable: false,
    rank: 2,
    root: SIZE,
    slug: "hidden",
    values: [],
  },
];

/** Each meander's Code and the values it holds. */
const MEANDERS = [
  ["a", ["arcade", "bars", "rows-2"]],
  ["b", ["arcade", "rows-2"]],
  ["c", ["rows-10"]],
] as const;

/** Serves the `attributes` query over HTTP from a migrated Postgres and its copies. */
describe("attributes resolver end-to-end suite", () => {
  let application: MeanderawApplication;
  let ingest: () => Promise<void>;
  let ids: Map<string, string>;

  const read = async (): Promise<Record<string, unknown>> => {
    await ingest();
    const body = await application.query(QUERY);

    expect(body.errors).toBeUndefined();

    return body.data?.["attributes"] as Record<string, unknown>;
  };

  const attributesBySlug = async (): Promise<
    Map<string, Record<string, unknown>>
  > => {
    const { attributes } = (await read()) as {
      attributes: Record<string, unknown>[];
    };

    return new Map(
      attributes.map((attribute) => [String(attribute["slug"]), attribute]),
    );
  };

  beforeAll(async () => {
    application = await startMeanderawApplication([AttributesModule]);
    ingest = await takeOverIngest(application.database);
  }, DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await application.stop();
  }, DATABASE_TIMEOUT_MILLISECONDS);

  it("holds the query in the generated schema", async () => {
    expect.hasAssertions();

    const body = await application.query(
      `{ __schema { queryType { fields { name type { kind ofType { name } } } } } }`,
    );

    expect(body.data).toStrictEqual({
      __schema: {
        queryType: {
          fields: [
            {
              name: "attributes",
              type: { kind: "NON_NULL", ofType: { name: "Attributes" } },
            },
          ],
        },
      },
    });
  });

  it("answers no attributes before any draw", async () => {
    expect.hasAssertions();

    await expect(read()).resolves.toStrictEqual({
      attributes: [],
      limits: {
        filterNodes: FILTER_MAXIMUM_NODES,
        groupingFilters: GROUPING_MAXIMUM_FILTERS,
        groupingLevels: GROUPING_MAXIMUM_LEVELS,
        selectingAttributes: SELECTING_MAXIMUM_ATTRIBUTES,
        sortingAttributes: SORTING_MAXIMUM_ATTRIBUTES,
        sortingLevels: SORTING_MAXIMUM_LEVELS,
      },
      metrics: [],
    });
  });

  it("lists each root, its fields and their values, with what each strip may do", async () => {
    expect.hasAssertions();

    ids = await saveAttributes(application.database, FIELDS);
    await application.database.repository(Meander).insert(
      MEANDERS.map(([code]) => ({
        code,
        columns: 1,
        isHardcoded: false,
        lattice: "square",
        repeats: 1,
        rows: 1,
        symmetricalCodes: [],
      })),
    );
    for (const [code, slugs] of MEANDERS) {
      await linkMeander(application.database, ids, { code, slugs });
    }

    const attributes = await attributesBySlug();

    // Roots and fields by rank, values by number then slug.
    expect([...attributes.keys()]).toStrictEqual([
      "patterns",
      "pattern",
      "arcade",
      "bars",
      "size",
      "rows",
      "rows-2",
      "rows-10",
      "hidden",
    ]);
    expect(attributes.get("size")).toStrictEqual({
      count: null,
      defaultFilter: null,
      groupingSteps: null,
      icon: null,
      implies: null,
      isDisabled: false,
      isDiscrete: false,
      isFilterable: false,
      isFilteringRequired: false,
      isGroupable: false,
      isGroupingDefault: false,
      isGroupingRequired: false,
      isMultivalued: null,
      isNumeric: false,
      isSelectable: false,
      isSelectingDefault: false,
      isSortable: false,
      isSortingDefault: false,
      link: null,
      name: "Size",
      note: "",
      operators: [],
      parent: null,
      parents: [],
      section: null,
      slug: "size",
      strips: [],
      value: null,
      valueType: null,
    });
    expect(attributes.get("pattern")).toStrictEqual({
      count: 2,
      defaultFilter: null,
      groupingSteps: null,
      icon: null,
      implies: null,
      isDisabled: false,
      isDiscrete: true,
      isFilterable: true,
      isFilteringRequired: false,
      isGroupable: true,
      isGroupingDefault: true,
      isGroupingRequired: false,
      isMultivalued: true,
      isNumeric: false,
      isSelectable: true,
      isSelectingDefault: true,
      isSortable: false,
      isSortingDefault: false,
      link: null,
      name: "Pattern",
      note: "",
      operators: ["IS", "ALL_OF", "ANY"],
      parent: null,
      parents: [{ order: 1, slug: "patterns" }],
      section: "Patterns",
      slug: "pattern",
      strips: ["FILTER", "GROUP", "SELECT"],
      value: null,
      valueType: "CATEGORY",
    });
    expect(attributes.get("arcade")).toMatchObject({
      isDiscrete: false,
      link: "https://example.com/arcade",
      operators: [],
      parent: "pattern",
      parents: [{ order: 1, slug: "pattern" }],
      section: null,
      strips: ["FILTER", "SELECT"],
      valueType: null,
    });
    expect(attributes.get("bars")).toMatchObject({
      note: "Stripes.",
      parents: [{ order: 2, slug: "pattern" }],
    });
    expect(attributes.get("rows")).toMatchObject({
      defaultFilter: { operator: "IS", values: ["10"] },
      isFilteringRequired: true,
      isMultivalued: false,
      isNumeric: true,
      isSortingDefault: true,
      operators: [
        "IS",
        "BETWEEN",
        "AT_LEAST",
        "AT_MOST",
        "GREATER_THAN",
        "LESS_THAN",
        "ANY",
      ],
      strips: ["FILTER", "GROUP", "SELECT", "SORT"],
      valueType: "NUMBER",
    });
    expect(attributes.get("rows-2")).toMatchObject({
      icon: "rows-2",
      isNumeric: false,
      parent: "rows",
      parents: [{ order: 1, slug: "rows" }],
      value: 2,
    });
    expect(attributes.get("hidden")).toMatchObject({
      isDiscrete: true,
      isNumeric: false,
      operators: [],
      strips: [],
    });
  });

  it("counts each meander once, under a value and under its field", async () => {
    expect.hasAssertions();

    const attributes = await attributesBySlug();
    const plain = await application.database.dataSource.query<
      { count: string; slug: string }[]
    >(
      `SELECT attribute.slug, count(DISTINCT link.meander_id) AS count
       FROM attributes AS attribute
       LEFT JOIN attributes AS held
         ON held.id = attribute.id OR held.parent_id = attribute.id
       LEFT JOIN meander_attributes AS link ON link.attribute_id = held.id
       WHERE attribute.parent_id IS NOT NULL
       GROUP BY attribute.slug`,
    );

    // Every row but the two roots, which count nothing.
    expect(plain).toHaveLength(attributes.size - 2);
    for (const { count, slug } of plain) {
      expect(attributes.get(slug)).toHaveProperty("count", Number(count));
      expect(attributes.get(slug)).toHaveProperty(
        "isDisabled",
        Number(count) === 0,
      );
    }
    // Two meanders, though they hold three pattern links.
    expect(attributes.get("pattern")).toHaveProperty("count", 2);
    expect(attributes.get("rows")).toHaveProperty("count", 3);
    expect(attributes.get("hidden")).toMatchObject({
      count: 0,
      isDisabled: true,
    });
  });

  it("keeps its answer until the copies change", async () => {
    expect.hasAssertions();

    const before = await attributesBySlug();
    await linkMeander(application.database, ids, {
      code: "c",
      slugs: ["bars"],
    });
    const body = await application.query(QUERY);
    const after = await attributesBySlug();

    expect(body.data?.["attributes"]).toMatchObject({
      attributes: [...before.values()],
    });
    expect(before.get("bars")).toHaveProperty("count", 1);
    expect(after.get("bars")).toHaveProperty("count", 2);
  });

  it("lists an attribute added to the database, with no code change", async () => {
    expect.hasAssertions();

    const added = await saveAttributes(application.database, [
      {
        name: "Spirals",
        rank: 3,
        root: SIZE,
        slug: "spiral-count",
        values: [{ slug: "spiral-count-1", value: 1 }],
      },
    ]);
    await linkMeander(application.database, added, {
      code: "c",
      slugs: ["spiral-count-1"],
    });

    const attributes = await attributesBySlug();

    expect(attributes.get("spiral-count")).toMatchObject({
      count: 1,
      isNumeric: true,
      name: "Spirals",
    });
    expect(attributes.get("spiral-count-1")).toHaveProperty(
      "parent",
      "spiral-count",
    );
  });

  it("counts a category's meanders once, even where its values hold numbers", async () => {
    expect.hasAssertions();

    const added = await saveAttributes(application.database, [
      {
        slug: "marks",
        values: [
          { slug: "marks-1", value: 1 },
          { slug: "marks-2", value: 2 },
        ],
        valueType: "category",
      },
    ]);
    await linkMeander(application.database, added, {
      code: "a",
      slugs: ["marks-1", "marks-2"],
    });

    const attributes = await attributesBySlug();

    expect(attributes.get("marks")?.["count"]).toBe(1);
  });

  it("orders a category's values by rank before their slugs", async () => {
    expect.hasAssertions();

    await saveAttributes(application.database, [
      {
        slug: "turned",
        values: [
          { rank: 2, slug: "turned-a" },
          { rank: 1, slug: "turned-b" },
        ],
        valueType: "category",
      },
    ]);

    const attributes = await attributesBySlug();

    expect(
      [...attributes.keys()].filter((slug) => slug.startsWith("turned-")),
    ).toStrictEqual(["turned-b", "turned-a"]);
    expect(
      ["turned-b", "turned-a"].map((slug) => attributes.get(slug)?.["parents"]),
    ).toStrictEqual([
      [{ order: 1, slug: "turned" }],
      [{ order: 2, slug: "turned" }],
    ]);
  });
});
