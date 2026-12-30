import { beforeAll, describe, expect, it } from "vitest";

import { QueryRootsService } from "@codebase/interface";
import { AttributeValueType } from "@codebase/interface/attributes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { createAttributeIndex } from "../../../../../testing/attributes/attribute-index";

import { AttributeRowsService } from "./attribute-rows.service";

import type { AttributeSpec } from "../../../../../testing/attributes/attribute-index";
import type { GraphQLData } from "@codebase/interface";
import type { Attribute } from "@codebase/interface/attributes";

type Row = GraphQLData<Attribute>;

const ROOT_FIELDS: AttributeSpec[] = [
  {
    children: [{ id: "solar", key: "event-type-solar", name: "Solar" }],
    id: "event-type",
    name: "Event Type",
    rank: 1,
    section: "Event",
  },
  {
    id: "temporality",
    name: "Temporality",
    rank: 3,
    section: "Event",
  },
  {
    children: [
      { id: "hour", key: "duration-hour", name: "Hour", rank: 2 },
      { id: "day", key: "duration-day", name: "Day", rank: 1 },
    ],
    flags: { isSelectable: false, isSortable: false },
    id: "duration",
    name: "Duration",
    rank: 4,
    section: "Event",
  },
  {
    children: [
      { id: "moon", key: "body-moon", name: "Moon", rank: 2 },
      { id: "sun", key: "body-sun", name: "Sun", rank: 1 },
    ],
    id: "body",
    name: "Body",
    rank: 5,
    section: "Body",
  },
  {
    flags: { isFilterable: false, isGroupable: false },
    id: "body-type",
    name: "Body Type",
    rank: 6,
    section: "Body",
  },
];

/** Every row of the fields above, by slug. */
async function readRows(
  counts?: ReadonlyMap<string, number>,
): Promise<{ bySlug: Map<string, Row>; rows: Row[] }> {
  const index = await createAttributeIndex(ROOT_FIELDS);
  const rows = new AttributeRowsService().toRows({
    counts,
    index,
  });

  return { bySlug: new Map(rows.map((row) => [row.slug, row])), rows };
}

describe(AttributeRowsService, () => {
  let queryRootsService: QueryRootsService;

  beforeAll(async () => {
    ({ instance: queryRootsService } =
      await buildTestingModule(QueryRootsService));
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(AttributeRowsService);

    expect(instance).toBeInstanceOf(AttributeRowsService);
  });

  it("lists every root, then every attribute, then every value, one row a slug", async () => {
    expect.hasAssertions();

    const { rows } = await readRows();
    const slugs = rows.map(({ slug }) => slug);

    expect(slugs).toStrictEqual([
      "root-body",
      "root-event",
      "event-type",
      "temporality",
      "start",
      "end",
      "duration",
      "body",
      "body-type",
      "hour",
      "weekday",
      "text",
      "event-type-solar",
      "duration-day",
      "duration-hour",
      "body-sun",
      "body-moon",
      "weekday-0",
      "weekday-1",
      "weekday-2",
      "weekday-3",
      "weekday-4",
      "weekday-5",
      "weekday-6",
    ]);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("places attributes under their root and values under their attribute", async () => {
    expect.hasAssertions();

    const { bySlug, rows } = await readRows();

    expect(queryRootsService.expandRoots(["root-body"], rows)).toStrictEqual([
      "body",
      "body-type",
    ]);
    expect(queryRootsService.expandRoots(["root-event"], rows)).toStrictEqual([
      "event-type",
      "temporality",
      "start",
      "end",
      "duration",
      "hour",
      "weekday",
      "text",
    ]);
    expect(bySlug.get("root-body")).toMatchObject({
      parents: [],
      section: null,
      valueType: null,
    });
    expect(bySlug.get("body")).toMatchObject({
      parents: [{ order: 1, slug: "root-body" }],
      section: "Body",
    });
    expect(bySlug.get("body-moon")).toMatchObject({
      parents: [{ order: 2, slug: "body" }],
    });
  });

  it("shapes an attribute as the menus offer it", async () => {
    expect.hasAssertions();

    const { bySlug } = await readRows();

    expect(bySlug.get("body")).toMatchObject({
      count: null,
      isDisabled: false,
      isFilterable: true,
      isFilteringRequired: true,
      isGroupable: true,
      isGroupingDefault: true,
      isGroupingRequired: false,
      isMultivalued: true,
      isSelectable: true,
      isSelectingDefault: false,
      isSortable: true,
      isSortingDefault: false,
      operators: ["is", "all-of", "any"],
      valueType: AttributeValueType.CATEGORY,
    });
    expect(bySlug.get("event-type")?.isMultivalued).toBe(false);
    expect(bySlug.get("body-type")).toMatchObject({
      isFilterable: false,
      isGroupable: false,
      isSelectable: true,
      isSortable: true,
      operators: [],
    });
  });

  it("requires a filter on the body, starting on the luminaries and planets there are", async () => {
    expect.hasAssertions();

    const { bySlug, rows } = await readRows();

    expect(bySlug.get("body")?.defaultFilter).toStrictEqual({
      operator: "is",
      values: ["body-sun", "body-moon"],
    });
    expect(
      rows
        .filter(({ isFilteringRequired }) => isFilteringRequired)
        .map(({ slug }) => slug),
    ).toStrictEqual(["body"]);
  });

  it("requires no body where none of the default ones is stored", async () => {
    expect.hasAssertions();

    const index = await createAttributeIndex([
      {
        children: [{ id: "earth", key: "body-earth", name: "Earth" }],
        id: "body",
        name: "Body",
      },
    ]);
    const body = new AttributeRowsService()
      .toRows({ index })
      .find(({ slug }) => slug === "body");

    expect(body?.isFilteringRequired).toBe(false);
    expect(body?.defaultFilter).toBeUndefined();
  });

  it("offers start and end as dates grouped by period, shown unpicked", async () => {
    expect.hasAssertions();

    const { bySlug } = await readRows();

    expect(bySlug.get("start")).toMatchObject({
      isFilterable: false,
      isGroupable: true,
      isMultivalued: false,
      isSelectable: true,
      isSelectingDefault: true,
      isSortable: true,
      operators: [],
      parents: [{ order: 3, slug: "root-event" }],
      section: "Event",
      valueType: AttributeValueType.DATE,
    });
    expect(
      bySlug.get("start")?.groupingSteps.map(({ slug }) => slug),
    ).toStrictEqual([
      "century",
      "decade",
      "year",
      "month",
      "week",
      "day",
      "weekday",
      "hour",
    ]);
    expect(bySlug.get("end")?.groupingSteps.at(1)).toStrictEqual({
      name: "Decade",
      slug: "end-decade",
    });
  });

  it("offers the duration as minutes to compare, a column to select and sort by", async () => {
    expect.hasAssertions();

    const { bySlug } = await readRows();

    // The stored flags keep its units out of the attribute menus; a query
    // selects and sorts by the duration of each event. Grouping by it is by
    // unit, the only size it has.
    expect(bySlug.get("duration")).toMatchObject({
      groupingSteps: [],
      isFilterable: true,
      isGroupable: true,
      isMultivalued: false,
      isSelectable: true,
      isSortable: true,
      operators: [
        "is",
        "all-of",
        "any",
        "between",
        "at-least",
        "at-most",
        "greater-than",
        "less-than",
      ],
      valueType: AttributeValueType.DURATION,
    });
  });

  it("compares a field as numbers where a value's name ends in one", async () => {
    expect.hasAssertions();

    const index = await createAttributeIndex([
      {
        children: [{ id: "two", name: "Harmonic 2" }],
        id: "harmonic",
        name: "Harmonic",
      },
    ]);
    const rows = new AttributeRowsService().toRows({ index });

    expect(
      rows.find(({ slug }) => slug === "harmonic")?.operators,
    ).toStrictEqual(expect.arrayContaining(["is", "between", "at-least"]));
  });

  it("lists hour, weekday and text as filters alone, weekday with its days", async () => {
    expect.hasAssertions();

    const { bySlug } = await readRows();

    expect(
      ["hour", "weekday", "text"].map((slug) => bySlug.get(slug)),
    ).toMatchObject([
      { operators: expect.arrayContaining(["is", "between"]) as unknown },
      { isFilterable: true, isSortable: false, operators: ["is", "any"] },
      { isFilterable: true, isSortable: false, operators: ["contains"] },
    ]);
    expect(bySlug.get("weekday-0")).toMatchObject({
      name: "Sunday",
      parents: [{ order: 1, slug: "weekday" }],
    });
  });

  it("offers nothing to do with a root itself", async () => {
    expect.hasAssertions();

    const { bySlug } = await readRows();

    expect(bySlug.get("root-body")).toMatchObject({
      isFilterable: false,
      isGroupable: false,
      isSelectable: false,
      isSortable: false,
      operators: [],
    });
  });

  it("counts each value, 0 without events", async () => {
    expect.hasAssertions();

    const { bySlug } = await readRows(new Map([["sun", 3]]));

    expect(bySlug.get("body-sun")).toMatchObject({ count: 3, implies: [] });
    expect(bySlug.get("body-moon")).toMatchObject({ count: 0, implies: [] });
  });
});
