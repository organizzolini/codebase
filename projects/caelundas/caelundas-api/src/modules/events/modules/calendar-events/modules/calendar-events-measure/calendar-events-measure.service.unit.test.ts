import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  createEventRecord,
  OPEN_EDGES,
} from "../../../../../../../testing/event-record";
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

import type { EventRecord } from "../../../../events.types";
import type { GroupNode } from "../../../grouping/grouping.types";
import type { DaySpan } from "../../calendar-events.types";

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
      end: Number.POSITIVE_INFINITY,
      endLocalDay: "infinity",
      id: "open",
      start: Number.NEGATIVE_INFINITY,
      startLocalDay: "-infinity",
    });
    const opening = createEventRecord({
      end: Number.POSITIVE_INFINITY,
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
      end: Date.parse("2026-03-02T00:00:00.000Z"),
      endLocalDay: "2026-03-02",
      id: "e1",
      name: "Span",
      start: Date.parse("2026-03-01T00:00:00.000Z"),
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
      spans: [],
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
      spans: [],
      tags: [],
      timezone: "UTC",
    });

    expect(unbounded).toStrictEqual([
      { metric: "total-time-percent", previous: null, value: 100 },
    ]);
  });

  it("counts every open edge as one value of its column, and nothing for an unknown column", async () => {
    expect.hasAssertions();

    const service = await create();
    const values = service.measureGroup(
      groupOf([
        createEventRecord({ id: "dated" }),
        createEventRecord({ ...OPEN_EDGES, id: "one" }),
        createEventRecord({ ...OPEN_EDGES, id: "two" }),
      ]),
      {
        catalog: createSeedCatalog(),
        clipped: false,
        columns: ["start", "end", "duration", "unknown"],
        index: await createTagIndex([]),
        metrics: [],
        span: { end: 0, start: 0 },
        spans: [],
        tags: [],
        timezone: "UTC",
      },
    );

    expect(values.map(({ metric, value }) => [metric, value])).toStrictEqual([
      ["column:start", 2],
      ["column:end", 2],
      ["column:duration", 2],
      ["column:unknown", 0],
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
      end: Date.parse("2026-03-01T00:00:00.000Z"),
      id: "instant",
      start: Date.parse("2026-03-01T00:00:00.000Z"),
    });
    const spanEvent = createEventRecord({
      durationMinutes: 60,
      end: Date.parse("2026-03-01T01:00:00.000Z"),
      id: "span",
      start: Date.parse("2026-03-01T00:00:00.000Z"),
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
      spans: [],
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
      end: Date.parse("2026-03-03T20:00:00.000Z"),
      endLocalDay: "2026-03-03",
      id: "long",
      start: Date.parse("2026-03-01T20:00:00.000Z"),
      startLocalDay: "2026-03-01",
    });
    const halfDay = createEventRecord({
      durationMinutes: 720,
      end: Date.parse("2026-03-02T12:00:00.000Z"),
      endLocalDay: "2026-03-02",
      id: "half",
      start: Date.parse("2026-03-02T00:00:00.000Z"),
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

  it("counts the events that run through each span, first and last day inclusive", async () => {
    expect.hasAssertions();

    const service = await create();
    const crossing = createEventRecord({
      end: Date.parse("2026-12-12T17:00:00.000Z"),
      id: "crossing",
      start: Date.parse("2026-12-06T09:00:00.000Z"),
      startLocalDay: "2026-12-06",
    });
    const late = createEventRecord({
      end: Date.parse("2026-12-12T17:00:00.000Z"),
      id: "late",
      start: Date.parse("2026-12-07T09:00:00.000Z"),
      startLocalDay: "2026-12-07",
    });
    const night = createEventRecord({
      end: Date.parse("2026-12-10T06:00:00.000Z"),
      id: "night",
      start: Date.parse("2026-12-08T18:00:00.000Z"),
      startLocalDay: "2026-12-08",
    });
    const midnight = createEventRecord({
      end: Date.parse("2026-12-10T00:00:00.000Z"),
      id: "midnight",
      start: Date.parse("2026-12-08T18:00:00.000Z"),
      startLocalDay: "2026-12-08",
    });
    const week: DaySpan = { first: "2026-12-06", last: "2026-12-12" };
    const nights: DaySpan = { first: "2026-12-08", last: "2026-12-10" };
    const countIn = (event: EventRecord, spans: readonly DaySpan[]): number[] =>
      service.countSpans(groupOf([event]), spans);

    expect(countIn(crossing, [week])).toStrictEqual([1]);
    expect(countIn(late, [week])).toStrictEqual([0]);
    expect(countIn(night, [nights])).toStrictEqual([1]);
    expect(countIn(midnight, [nights])).toStrictEqual([0]);
    expect(
      service.countSpans(groupOf([crossing, late, night, midnight]), [
        nights,
        week,
      ]),
    ).toStrictEqual([3, 1]);
  });

  it("counts an open event through every span its real edge reaches", async () => {
    expect.hasAssertions();

    const service = await create();
    const edge = Date.parse("2026-12-09T12:00:00.000Z");
    const early: DaySpan = { first: "2026-12-06", last: "2026-12-07" };
    const late: DaySpan = { first: "2026-12-11", last: "2026-12-12" };
    const countIn = (
      edges: Pick<EventRecord, "end" | "start" | "startLocalDay">,
    ): number[] =>
      service.countSpans(
        groupOf([createEventRecord({ ...OPEN_EDGES, ...edges, id: "open" })]),
        [early, late],
      );
    const { end, start, startLocalDay } = OPEN_EDGES;

    expect(countIn(OPEN_EDGES)).toStrictEqual([1, 1]);
    expect(countIn({ end: edge, start, startLocalDay })).toStrictEqual([1, 0]);
    expect(
      countIn({ end, start: edge, startLocalDay: "2026-12-09" }),
    ).toStrictEqual([0, 1]);
  });

  it("reads no event's local day when no span is asked", async () => {
    expect.hasAssertions();

    const service = await create();
    const readLocalDay = vi.spyOn(ZonedDaysService.prototype, "readLocalDay");
    const event = createEventRecord({
      end: Date.parse("2026-12-12T17:00:00.000Z"),
      id: "unasked",
      start: Date.parse("2026-12-06T09:00:00.000Z"),
      startLocalDay: "2026-12-06",
    });
    const node = groupOf([event]);

    try {
      expect(service.countSpans(node, [])).toStrictEqual([]);
      expect(
        service.measureGroup(node, {
          catalog: createSeedCatalog(),
          clipped: false,
          columns: [],
          index: await createTagIndex([]),
          metrics: [],
          span: { end: 0, start: 0 },
          spans: [],
          tags: [],
          timezone: "UTC",
        }),
      ).toStrictEqual([]);
      expect(readLocalDay).not.toHaveBeenCalled();
    } finally {
      readLocalDay.mockRestore();
    }
  });

  it("reads each event's own zone when it ends at local midnight", async () => {
    expect.hasAssertions();

    const service = await create();
    const newYork = createEventRecord({
      end: Date.parse("2026-12-10T05:00:00.000Z"),
      id: "new-york",
      start: Date.parse("2026-12-08T23:00:00.000Z"),
      startLocalDay: "2026-12-08",
      timezone: "America/New_York",
    });

    expect(
      service.countSpans(groupOf([newYork]), [
        { first: "2026-12-08", last: "2026-12-09" },
        { first: "2026-12-08", last: "2026-12-10" },
      ]),
    ).toStrictEqual([1, 0]);
  });
});

/** A closed group holding the given events, with no days of its own. */
function groupOf(events: EventRecord[]): GroupNode {
  return {
    children: [],
    count: events.length,
    days: ["2026-12-06", "2026-12-12"],
    events,
    hasChildren: false,
    id: "/0:body",
    key: "body",
    label: "Body",
    level: 0,
    rank: "body",
  };
}
