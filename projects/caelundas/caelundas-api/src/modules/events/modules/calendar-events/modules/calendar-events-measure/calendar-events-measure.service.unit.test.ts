import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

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
import { MeasureSqlService } from "../../../../../metrics/modules/measures/modules/measure-sql/measure-sql.service";
import { EventsService } from "../../../../events.service";
import { GroupingPeriodsService } from "../../../grouping/modules/grouping-periods/grouping-periods.service";
import { SortingService } from "../../../sorting/sorting.service";

import { CalendarEventsMeasureService } from "./calendar-events-measure.service";
import { ZonedDaysService } from "./modules/zoned-days/zoned-days.service";

import type {
  EventGroupLevel,
  GroupNode,
} from "../../../grouping/grouping.types";
import type {
  MeasureContext,
  ParsedCalendarSort,
} from "../../calendar-events.types";
import type { Provider } from "@nestjs/common";

const RANKS = { prefixes: new Map(), ranks: new Map() };
const DAY = 86_400_000;

/** The SQL runner, its rows untyped. */
type Query = (sql: string) => Promise<object[]>;

/** What a test measures: two seeded metrics over one matched relation. */
async function context(
  fields: Partial<MeasureContext> = {},
): Promise<MeasureContext> {
  const catalog = createSeedCatalog();

  return {
    catalog,
    columns: [],
    days: null,
    index: await createTagIndex([
      {
        children: [{ id: "mars", key: "body_mars", name: "Mars" }],
        id: "body",
        key: "body",
        name: "Body",
      },
    ]),
    isSpanned: false,
    matched: { narrowed: false, parameters: [], sql: "select matched" },
    metrics: seedMetrics(catalog, "events", "total-time-percent"),
    places: new Map(),
    relation: null,
    sortMetrics: [],
    spanInfo: { clipped: false, span: { end: DAY, start: 0 } },
    tags: [],
    timezone: "UTC",
    ...fields,
  };
}

/** The service over SQL answered by `query`. */
async function create(
  query = vi.fn<Query>().mockResolvedValue([]),
): Promise<CalendarEventsMeasureService> {
  const { instance } = await buildTestingModule(CalendarEventsMeasureService, {
    providers: createProviders(query),
  });

  return instance;
}

/** The service's providers, its SQL answered by `query`. */
function createProviders(query: Query): Provider[] {
  return [
    ...TAGS_PROVIDERS,
    { provide: EventsService, useValue: { query } },
    { provide: MeasuresService, useValue: createMeasuresService() },
    GroupingPeriodsService,
    MeasureSqlService,
    SortingService,
    ZonedDaysService,
  ];
}

/** One level with no picks. */
function level(field: string, ...tags: string[]): EventGroupLevel {
  return { field, tags };
}

/** A group with its key as its label, measuring nothing but `fields`. */
function node(key: string, fields: Partial<GroupNode> = {}): GroupNode {
  return {
    count: 0,
    duration: 0,
    end: 0,
    key,
    label: key,
    places: new Map(),
    rank: key,
    sortValues: new Map(),
    start: 0,
    values: [],
    ...fields,
  };
}

describe(CalendarEventsMeasureService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      CalendarEventsMeasureService,
      { providers: createProviders(vi.fn<Query>()) },
    );

    expect(instance).toBeInstanceOf(CalendarEventsMeasureService);
  });

  it("knows which levels measure their groups over their own periods", async () => {
    expect.hasAssertions();

    const service = await create();

    expect(service.isSpanned(level("during_month"))).toBe(true);
    expect(service.isSpanned(level("tag:*", "during-month"))).toBe(true);
    expect(service.isSpanned(level("tag:*", "during_day_2026_03_01"))).toBe(
      true,
    );
    expect(service.isSpanned(level("tag:*", "body_mars"))).toBe(false);
    expect(service.isSpanned(level("month", "during_month"))).toBe(false);
  });

  it("resolves a span from the filter dates, the matched days, or nothing", async () => {
    expect.hasAssertions();

    const service = await create();

    expect(service.resolveSpan(null, null, "UTC")).toStrictEqual({
      clipped: false,
      span: { end: 0, start: 0 },
    });

    const bounded = service.resolveSpan(
      ["2026-03-01", "2026-03-02"],
      ["2026-01-01", "2026-12-31"],
      "UTC",
    );

    expect(bounded.clipped).toBe(true);
    expect(bounded.span.end - bounded.span.start).toBe(2 * DAY);

    const inferred = service.resolveSpan(
      null,
      ["2026-03-02", "2026-03-06"],
      "UTC",
    );

    expect(inferred.clipped).toBe(false);
    expect(inferred.span.end - inferred.span.start).toBe(5 * DAY);
  });

  it("measures the whole set as one group, empty when no event matched", async () => {
    expect.hasAssertions();

    const query = vi.fn<Query>().mockResolvedValue([]);
    const service = await create(query);
    const measured = await service.measure(
      await context({ columns: ["name"], tags: ["body", "unknown"] }),
    );

    expect(query.mock.calls.length).toBeGreaterThan(0);
    expect([...measured.keys()]).toStrictEqual([""]);
    expect(measured.get("")).toMatchObject({
      count: 0,
      values: [
        { metric: "events", value: 0 },
        { metric: "total-time-percent", value: 0 },
        { metric: "column:name", value: 0 },
        { metric: "tag:body", value: 0 },
        { metric: "tag:unknown", value: 0 },
      ],
    });
  });

  it("merges the rows of its statements by group, placing each sort's tag", async () => {
    expect.hasAssertions();

    const base = [
      { events: 2, first_end: 20, first_start: 10, k: "a", minutes: 30 },
    ];
    const query = vi
      .fn<Query>()
      .mockResolvedValueOnce(base)
      .mockResolvedValue([]);
    const service = await create(query);
    const measured = await service.measure(
      await context({
        places: new Map([["body", [["mars", 0]] as const]]),
        relation: "select grouped",
      }),
    );

    expect([...measured.keys()]).toStrictEqual(["a"]);
    expect(measured.get("a")).toMatchObject({
      count: 2,
      duration: 30,
      end: 20,
      places: new Map(),
      start: 10,
    });
  });

  it("orders groups by catalog metric, none last, then by standard levels", async () => {
    expect.hasAssertions();

    const service = await create();
    const [metric] = seedMetrics(createSeedCatalog(), "average-duration");

    if (metric === undefined) {
      throw new Error("Missing average-duration metric");
    }

    const slug = metric.slug;
    const nodes = [
      node("a", { sortValues: new Map([[slug, null]]) }),
      node("b", { sortValues: new Map([[slug, 60]]) }),
      node("c", { sortValues: new Map([[slug, 60]]) }),
    ];
    const byName = { direction: "desc", key: "name" } as const;
    const sorted = (sort: ParsedCalendarSort): (null | string)[] =>
      service.orderGroups(nodes, sort, RANKS).map(({ key }) => key);

    expect(
      sorted({
        eventLevels: [byName],
        groupLevels: [
          { direction: "desc", kind: "catalog-metric", metric },
          { kind: "standard", level: byName },
        ],
        sortMetrics: [metric],
      }),
    ).toStrictEqual(["c", "b", "a"]);
    expect(
      sorted({
        eventLevels: [byName],
        groupLevels: [{ kind: "standard", level: byName }],
        sortMetrics: [],
      }),
    ).toStrictEqual(["c", "b", "a"]);
    expect(
      sorted({ eventLevels: [], groupLevels: [], sortMetrics: [] }),
    ).toStrictEqual(["a", "b", "c"]);
  });

  it("orders a group without a sort metric's value after those with one", async () => {
    expect.hasAssertions();

    const service = await create();
    const [metric] = seedMetrics(createSeedCatalog(), "average-duration");

    if (metric === undefined) {
      throw new Error("Missing average-duration metric");
    }

    const sorted = service.orderGroups(
      [node("a"), node("b", { sortValues: new Map([[metric.slug, 60]]) })],
      {
        eventLevels: [],
        groupLevels: [{ direction: "asc", kind: "catalog-metric", metric }],
        sortMetrics: [metric],
      },
      RANKS,
    );

    expect(sorted.map(({ key }) => key)).toStrictEqual(["b", "a"]);
  });

  it("ends each group's values with its days, counted in one more statement", async () => {
    expect.hasAssertions();

    // The group statement first, then the one day statement.
    const query = vi
      .fn<Query>()
      .mockResolvedValueOnce([{ events: 2, k: "a" }])
      .mockResolvedValueOnce([
        { day: "during_day_2026_03_10", k: "a", value: "1" },
        { day: "during_day_2026_03_02", k: "a", value: "2" },
      ]);
    const service = await create(query);
    const measured = await service.measure(
      await context({
        days: { parameters: ["day"], sql: "select days" },
        metrics: [],
        relation: "select grouped",
      }),
    );

    expect(measured.get("a")?.values).toStrictEqual([
      { metric: "day:2026-03-02", previous: null, value: 2 },
      { metric: "day:2026-03-10", previous: null, value: 1 },
    ]);
    expect(query).toHaveBeenCalledTimes(2);
    expect(query).toHaveBeenLastCalledWith(
      expect.stringContaining("select days"),
      ["day"],
    );
  });
});
