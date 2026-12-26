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
    children: [{ id: "solar", key: "event-type_solar", name: "Solar" }],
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
      { id: "hour", key: "duration_hour", name: "Hour", rank: 2 },
      { id: "day", key: "duration_day", name: "Day", rank: 1 },
    ],
    flags: { isSelectable: false, isSortable: false },
    id: "duration",
    name: "Duration",
    rank: 4,
    section: "Event",
  },
  {
    children: [
      { id: "moon", key: "body_moon", name: "Moon", rank: 2 },
      { id: "sun", key: "body_sun", name: "Sun", rank: 1 },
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
      "root_body",
      "root_event",
      "event-type",
      "temporality",
      "start",
      "end",
      "duration",
      "body",
      "body-type",
      "event-type_solar",
      "duration_day",
      "duration_hour",
      "body_sun",
      "body_moon",
    ]);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("places attributes under their root and values under their attribute", async () => {
    expect.hasAssertions();

    const { bySlug, rows } = await readRows();

    expect(queryRootsService.expandRoots(["root_body"], rows)).toStrictEqual([
      "body",
      "body-type",
    ]);
    expect(queryRootsService.expandRoots(["root_event"], rows)).toStrictEqual([
      "event-type",
      "temporality",
      "start",
      "end",
      "duration",
    ]);
    expect(bySlug.get("root_body")).toMatchObject({
      parent: null,
      parents: null,
      section: null,
      valueType: null,
    });
    expect(bySlug.get("body")).toMatchObject({
      parent: null,
      parents: [{ order: 1, slug: "root_body" }],
      section: "Body",
    });
    expect(bySlug.get("body_moon")).toMatchObject({
      parent: "body",
      parents: [{ order: 2, slug: "body" }],
    });
  });

  it("shapes an attribute as the strips offer it", async () => {
    expect.hasAssertions();

    const { bySlug } = await readRows();

    expect(bySlug.get("body")).toMatchObject({
      count: null,
      isDisabled: false,
      isDiscrete: true,
      isFilteringRequired: false,
      isGroupingDefault: true,
      isGroupingRequired: false,
      isMultivalued: true,
      isNumeric: false,
      isSelectingDefault: false,
      isSortingDefault: false,
      operators: ["is", "any"],
      strips: ["filter", "group", "select", "sort"],
      valueType: AttributeValueType.CATEGORY,
    });
    expect(bySlug.get("event-type")?.isMultivalued).toBe(false);
    expect(bySlug.get("body-type")).toMatchObject({
      operators: [],
      strips: ["select", "sort"],
    });
  });

  it("offers start and end as dates grouped by period, shown unpicked", async () => {
    expect.hasAssertions();

    const { bySlug } = await readRows();

    expect(bySlug.get("start")).toMatchObject({
      isFilterable: false,
      isGroupable: true,
      isMultivalued: false,
      isSelectingDefault: true,
      operators: [],
      parents: [{ order: 3, slug: "root_event" }],
      section: "Event",
      strips: ["group", "select", "sort"],
      valueType: AttributeValueType.DATE,
    });
    expect(
      bySlug.get("start")?.groupingSteps?.map(({ slug }) => slug),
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
    expect(bySlug.get("end")?.groupingSteps?.at(1)).toStrictEqual({
      name: "Decade",
      slug: "end_decade",
    });
  });

  it("groups a duration by its own units", async () => {
    expect.hasAssertions();

    const { bySlug } = await readRows();

    expect(bySlug.get("duration")).toMatchObject({
      groupingSteps: [
        { name: "Day", slug: "duration_day" },
        { name: "Hour", slug: "duration_hour" },
      ],
      isMultivalued: false,
      valueType: AttributeValueType.CATEGORY,
    });
  });

  it("offers the duration as a column to select and sort by", async () => {
    expect.hasAssertions();

    const { bySlug } = await readRows();

    // The stored flags keep its units out of the attribute menus; a query
    // selects and sorts by the duration of each event.
    expect(bySlug.get("duration")).toMatchObject({
      isSelectable: true,
      isSortable: true,
      strips: ["filter", "group", "select", "sort"],
    });
  });

  it("counts each value, 0 without events", async () => {
    expect.hasAssertions();

    const { bySlug } = await readRows(new Map([["sun", 3]]));

    expect(bySlug.get("body_sun")).toMatchObject({ count: 3, implies: null });
    expect(bySlug.get("body_moon")).toMatchObject({ count: 0, implies: null });
  });
});
