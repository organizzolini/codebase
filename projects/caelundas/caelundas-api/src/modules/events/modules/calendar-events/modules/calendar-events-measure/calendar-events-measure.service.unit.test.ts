import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { createEventRecord } from "../../../../../../../testing/event-record";
import {
  createMeasuresService,
  createSeedCatalog,
  seedMetrics,
} from "../../../../../../../testing/metrics/metric-catalog";
import {
  createTagIndex,
  TAGS_PROVIDERS,
} from "../../../../../../../testing/tags/tag-index";
import { MeasuresService } from "../../../../../metrics/modules/measures/measures.service";
import { GroupingPeriodsService } from "../../../grouping/modules/grouping-periods/grouping-periods.service";
import { SortingService } from "../../../sorting/sorting.service";

import { CalendarEventsMeasureService } from "./calendar-events-measure.service";
import { ZonedDaysService } from "./modules/zoned-days/zoned-days.service";

import type { GroupNode } from "../../../grouping/grouping.types";

const MEASURE_PROVIDERS = [
  GroupingPeriodsService,
  ...TAGS_PROVIDERS,
  { provide: MeasuresService, useValue: createMeasuresService() },
  SortingService,
  ZonedDaysService,
];

/** Builds CalendarEventsMeasureService with its real measurement dependencies. */
async function create(): Promise<CalendarEventsMeasureService> {
  const { instance } = await buildTestingModule(CalendarEventsMeasureService, {
    providers: MEASURE_PROVIDERS,
  });

  return instance;
}

describe(CalendarEventsMeasureService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      CalendarEventsMeasureService,
      {
        providers: MEASURE_PROVIDERS,
      },
    );

    expect(instance).toBeInstanceOf(CalendarEventsMeasureService);
  });

  it("resolves span from explicit dates, loaded events, or zero when empty", async () => {
    expect.hasAssertions();

    const service = await create();
    const empty = service.resolveSpan(null, [], "UTC");

    expect(empty).toStrictEqual({ clipped: false, span: { end: 0, start: 0 } });

    const bounded = service.resolveSpan(
      ["2026-03-01", "2026-03-02"],
      [],
      "UTC",
    );

    expect(bounded.clipped).toBe(true);
    expect(bounded.span.end - bounded.span.start).toBe(2 * 86_400_000);

    const inferred = service.resolveSpan(
      null,
      [
        createEventRecord({
          endLocalDay: "2026-03-05",
          id: "a",
          startLocalDay: "2026-03-03",
        }),
        createEventRecord({
          endLocalDay: "2026-03-06",
          id: "b",
          startLocalDay: "2026-03-02",
        }),
      ],
      "UTC",
    );

    expect(inferred.clipped).toBe(false);
    expect(inferred.span.end - inferred.span.start).toBe(5 * 86_400_000);
  });

  it("resolves the span of open events from the days they do have", async () => {
    expect.hasAssertions();

    const service = await create();
    const open = createEventRecord({
      end: null,
      endLocalDay: "infinity",
      id: "open",
      start: null,
      startLocalDay: "-infinity",
    });
    const opening = createEventRecord({
      end: null,
      endLocalDay: "infinity",
      id: "opening",
      startLocalDay: "2026-03-03",
    });

    expect(service.resolveSpan(null, [open], "UTC").span).toStrictEqual({
      end: 0,
      start: 0,
    });
    expect(
      service.resolveSpan(null, [open, opening], "UTC").span,
    ).toStrictEqual({
      end: Date.parse("2026-03-04T00:00:00Z"),
      start: Date.parse("2026-03-03T00:00:00Z"),
    });
  });

  it("measures group metrics with during-day clipping and appends distinct column and tag counts", async () => {
    expect.hasAssertions();

    const service = await create();
    const catalog = createSeedCatalog();
    const index = await createTagIndex([
      {
        children: [{ id: "mars", key: "body_mars", name: "Mars" }],
        id: "body",
        key: "body",
        name: "Body",
      },
    ]);
    const event = createEventRecord({
      durationMinutes: 1440,
      end: new Date("2026-03-02T00:00:00.000Z"),
      endLocalDay: "2026-03-02",
      id: "e1",
      name: "Span",
      start: new Date("2026-03-01T00:00:00.000Z"),
      startLocalDay: "2026-03-01",
      tags: [
        {
          depth: 1,
          id: "body_mars",
          name: "Mars",
          names: ["Body", "Mars"],
          path: "body_mars",
          slug: "mars",
        },
      ],
    });
    const node: GroupNode = {
      children: [],
      count: 1,
      days: ["2026-03-01", "2026-03-01"],
      events: [event],
      hasChildren: false,
      id: "/0:during_day_2026_03_01",
      key: "during_day_2026_03_01",
      label: "March 1",
      level: 0,
      rank: "during_day_2026_03_01",
    };
    const values = service.measureGroup(node, {
      catalog,
      clipped: true,
      columns: ["name", "start", "end", "duration"],
      index,
      metrics: seedMetrics(catalog, "events", "total-time-percent"),
      span: {
        end: Date.parse("2026-03-03T00:00:00.000Z"),
        start: Date.parse("2026-03-01T00:00:00.000Z"),
      },
      tags: ["body", "unknown_tag"],
      timezone: "UTC",
    });

    expect(values).toStrictEqual([
      { metric: "events", previous: null, value: 1 },
      { metric: "total-time-percent", previous: null, value: 100 },
      { metric: "column:name", previous: null, value: 1 },
      { metric: "column:start", previous: null, value: 1 },
      { metric: "column:end", previous: null, value: 1 },
      { metric: "column:duration", previous: null, value: 1 },
      { metric: "tag:body", previous: null, value: 1 },
      { metric: "tag:unknown_tag", previous: null, value: 0 },
    ]);

    const unbounded = service.measureGroup(node, {
      catalog,
      clipped: false,
      columns: [],
      index,
      metrics: seedMetrics(catalog, "total-time-percent"),
      span: { end: 0, start: 0 },
      tags: [],
      timezone: "UTC",
    });

    expect(unbounded).toStrictEqual([
      { metric: "total-time-percent", previous: null, value: 100 },
    ]);
  });

  it("orders groups by catalog metric with null values always last and supports standard sorts", async () => {
    expect.hasAssertions();

    const service = await create();
    const catalog = createSeedCatalog();
    const index = await createTagIndex([]);
    const [averageDuration] = seedMetrics(catalog, "average-duration");

    if (averageDuration === undefined) {
      throw new Error("Missing average-duration metric");
    }

    const instantEvent = createEventRecord({
      durationMinutes: 0,
      end: new Date("2026-03-01T00:00:00.000Z"),
      id: "instant",
      start: new Date("2026-03-01T00:00:00.000Z"),
    });
    const spanEvent = createEventRecord({
      durationMinutes: 60,
      end: new Date("2026-03-01T01:00:00.000Z"),
      id: "span",
      start: new Date("2026-03-01T00:00:00.000Z"),
    });
    const nodes: GroupNode[] = [
      {
        children: [],
        count: 1,
        events: [instantEvent],
        hasChildren: false,
        id: "/0:a",
        key: "a",
        label: "A",
        level: 0,
        rank: "a",
      },
      {
        children: [],
        count: 1,
        events: [spanEvent],
        hasChildren: false,
        id: "/0:b",
        key: "b",
        label: "B",
        level: 0,
        rank: "b",
      },
      {
        children: [],
        count: 1,
        events: [spanEvent],
        hasChildren: false,
        id: "/0:c",
        key: "c",
        label: "C",
        level: 0,
        rank: "c",
      },
    ];
    const ordered = service.orderGroups(nodes, {
      catalog,
      clipped: false,
      index,
      ranks: { prefixes: new Map(), ranks: new Map() },
      sort: {
        eventLevels: [{ direction: "desc", key: "name" }],
        groupLevels: [
          {
            direction: "desc",
            kind: "catalog-metric",
            metric: averageDuration,
          },
          {
            kind: "standard",
            level: { direction: "desc", key: "name" },
          },
        ],
        sortMetrics: [averageDuration],
      },
      span: { end: 0, start: 0 },
      timezone: "UTC",
    });

    expect(ordered.map((node) => node.key)).toStrictEqual(["c", "b", "a"]);

    const tiedOrdered = service.orderGroups(nodes.slice(1), {
      catalog,
      clipped: false,
      index,
      ranks: { prefixes: new Map(), ranks: new Map() },
      sort: {
        eventLevels: [],
        groupLevels: [
          {
            direction: "asc",
            kind: "catalog-metric",
            metric: averageDuration,
          },
        ],
        sortMetrics: [averageDuration],
      },
      span: { end: 0, start: 0 },
      timezone: "UTC",
    });

    expect(tiedOrdered.map((node) => node.key)).toStrictEqual(["b", "c"]);

    const standardOrdered = service.orderGroups(nodes, {
      catalog,
      clipped: false,
      index,
      ranks: { prefixes: new Map(), ranks: new Map() },
      sort: {
        eventLevels: [{ direction: "desc", key: "name" }],
        groupLevels: [
          { kind: "standard", level: { direction: "desc", key: "name" } },
        ],
        sortMetrics: [],
      },
      span: { end: 0, start: 0 },
      timezone: "UTC",
    });

    expect(standardOrdered.map((node) => node.key)).toStrictEqual([
      "c",
      "b",
      "a",
    ]);
  });

  it("counts distinct sub-paths across all paths of a multi-parent tag", async () => {
    expect.hasAssertions();

    const service = await create();
    const catalog = createSeedCatalog();
    const index = await createTagIndex([
      {
        children: [{ id: "element", key: "element", name: "Element", rank: 1 }],
        id: "body",
        key: "body",
        name: "Body",
        rank: 1,
      },
      {
        children: [{ id: "element", key: "element", name: "Element", rank: 1 }],
        id: "zodiac",
        key: "zodiac",
        name: "Zodiac",
        rank: 2,
      },
    ]);
    const firstEvent = createEventRecord({
      id: "e1",
      tags: [
        {
          depth: 2,
          id: "element_mars",
          name: "Mars",
          names: ["Body", "Element", "Mars"],
          path: "body_element_mars",
          slug: "mars",
        },
        {
          depth: 2,
          id: "element_mars",
          name: "Mars",
          names: ["Zodiac", "Element", "Mars"],
          path: "zodiac_element_mars",
          slug: "mars",
        },
      ],
    });
    const secondEvent = createEventRecord({
      id: "e2",
      tags: [
        {
          depth: 2,
          id: "element_venus",
          name: "Venus",
          names: ["Zodiac", "Element", "Venus"],
          path: "zodiac_element_venus",
          slug: "venus",
        },
      ],
    });
    const node: GroupNode = {
      children: [],
      count: 2,
      events: [firstEvent, secondEvent],
      hasChildren: false,
      id: "/0:all",
      key: "all",
      label: "All",
      level: 0,
      rank: "all",
    };
    const values = service.measureGroup(node, {
      catalog,
      clipped: false,
      columns: [],
      index,
      metrics: [],
      span: { end: 0, start: 0 },
      tags: ["element"],
      timezone: "UTC",
    });

    expect(values).toStrictEqual([
      { metric: "tag:element", previous: null, value: 2 },
    ]);
  });

  it("orders during_* groups by clipped catalog duration rather than raw event sum", async () => {
    expect.hasAssertions();

    const service = await create();
    const catalog = createSeedCatalog();
    const index = await createTagIndex([]);
    const [durationMetric] = seedMetrics(catalog, "duration");

    if (durationMetric === undefined) {
      throw new Error("Missing duration metric");
    }

    const longSpan = createEventRecord({
      durationMinutes: 2880,
      end: new Date("2026-03-03T20:00:00.000Z"),
      endLocalDay: "2026-03-03",
      id: "long",
      start: new Date("2026-03-01T20:00:00.000Z"),
      startLocalDay: "2026-03-01",
    });
    const halfDay = createEventRecord({
      durationMinutes: 720,
      end: new Date("2026-03-02T12:00:00.000Z"),
      endLocalDay: "2026-03-02",
      id: "half",
      start: new Date("2026-03-02T00:00:00.000Z"),
      startLocalDay: "2026-03-02",
    });
    const day1: GroupNode = {
      children: [],
      count: 1,
      days: ["2026-03-01", "2026-03-01"],
      events: [longSpan],
      hasChildren: false,
      id: "/0:during_day_2026_03_01",
      key: "during_day_2026_03_01",
      label: "Mar 1",
      level: 0,
      rank: "during_day_2026_03_01",
    };
    const day2: GroupNode = {
      children: [],
      count: 1,
      days: ["2026-03-02", "2026-03-02"],
      events: [halfDay],
      hasChildren: false,
      id: "/0:during_day_2026_03_02",
      key: "during_day_2026_03_02",
      label: "Mar 2",
      level: 0,
      rank: "during_day_2026_03_02",
    };
    const ordered = service.orderGroups([day1, day2], {
      catalog,
      clipped: false,
      index,
      ranks: { prefixes: new Map(), ranks: new Map() },
      sort: {
        eventLevels: [],
        groupLevels: [
          {
            direction: "desc",
            kind: "catalog-metric",
            metric: durationMetric,
          },
        ],
        sortMetrics: [durationMetric],
      },
      span: { end: 0, start: 0 },
      timezone: "UTC",
    });

    expect(ordered.map((node) => node.key)).toStrictEqual([
      "during_day_2026_03_02",
      "during_day_2026_03_01",
    ]);
  });
});
