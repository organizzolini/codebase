import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  DATABASE_TIMEOUT_MILLISECONDS,
  dateFilter,
  inMarch,
  insertCalendarEvent,
  MARCH_FILTER,
  refreshTagViews,
  seedEvents,
  seedFilterTags,
  startEventsApplication,
  tagCalendarEvent,
} from "../../../testing/events-application";
import { SEEDED_METRIC_SLUGS } from "../../../testing/metrics/metric-catalog";
import { measureGroups } from "../../../testing/metrics/metric-groups";
import { tagRepository } from "../../../testing/tags/tag-repository";

import type {
  EventsApplication,
  FilterTags,
  InsertedEvent,
} from "../../../testing/events-application";
import type {
  MeasuredGroup,
  MeasuredValue,
} from "../../../testing/metrics/metric-groups";
import type { Tag } from "@codebase/caelundas-db";

/** An input variable, as a client writes it. */
interface InputVariable {
  compareToPrevious?: boolean;
  days?: [string, string];
  filter?: unknown;
  grouping?: { depth?: number; field: string; parent?: string }[];
  metrics: string[];
  tagRoot?: string;
}

/** The `metrics` result, and the groups of the same measurement. */
interface MetricsResponse {
  groups: MeasuredGroup[];
  timezone: string;
  total: MeasuredValue[];
}

const EVERY_METRIC = SEEDED_METRIC_SLUGS;

/** Minutes of March, 31 days less the hour daylight time skips. */
const MARCH_MINUTES = 31 * 24 * 60 - 60;

/** Minutes of the 31 days before March, which hold no such hour. */
const PREVIOUS_MINUTES = 31 * 24 * 60;

/** Matches the percent of the days that some minutes make. */
function minutesPercent(minutes: number, total = MARCH_MINUTES): unknown {
  return expect.closeTo((100 / total) * minutes, 8);
}

/** The query of the whole set. */
const QUERY = `
  fragment Values on MetricValue { metric value previous }
  query Metrics($input: MetricsInput!) {
    metrics(input: $input) {
      timezone
      total { ...Values }
    }
  }
`;

/**
 * Sends the metrics query over HTTP to the events module on a Postgres
 * built by the real migration, measuring a seeded fixture.
 *
 * March holds five events: Mars Retrograde and Mars Station overlap, Moon
 * Conjunct Mars is an instant under Mars and the Moon, and Sun Enters Aries
 * and Equinox Watch carry no planet. February holds a Mars span and a Venus
 * instant, which the previous days read.
 */
describe("events metrics end-to-end suite", { timeout: 60_000 }, () => {
  let application: EventsApplication;
  let base: Record<string, Tag>;
  let filterTags: FilterTags;
  let progressive: Tag;
  let temporality: Tag;
  let venus: Tag;

  /** Inserts an event, tagged. */
  async function insertEvent(seed: InsertedEvent): Promise<void> {
    await insertCalendarEvent(application.database, seed);
  }

  /** Links tags to an event the fixture seeded, by its name. */
  async function tagEvent(name: string, tags: Tag[]): Promise<void> {
    await tagCalendarEvent(application.database, name, tags);
  }

  /** Reads the metrics of the whole set and, when grouped, of each group, failing on any error. */
  async function measure(input: InputVariable): Promise<MetricsResponse> {
    const { days, grouping = [], ...rest } = input;
    const asked = {
      ...rest,
      filter:
        days === undefined
          ? inMarch(input.filter)
          : dateFilter(days[0], days[1]),
    };
    const body = await application.query(QUERY, { input: asked });

    expect(body.errors).toBeUndefined();

    const { metrics } = body.data as {
      metrics: Omit<MetricsResponse, "groups">;
    };

    return {
      ...metrics,
      groups: await measureGroups(application, { ...asked, grouping }),
    };
  }

  /** The value of one metric among a list. */
  function read(values: MeasuredValue[], metric: string): null | number {
    return values.find((value) => value.metric === metric)?.value ?? null;
  }

  /** The previous value of one metric among a list. */
  function readPrevious(
    values: MeasuredValue[],
    metric: string,
  ): null | number {
    return values.find((value) => value.metric === metric)?.previous ?? null;
  }

  /** A seeded tag by name. */
  function tagOf(name: string): Tag {
    const tag = base[name];

    if (tag === undefined) {
      throw new Error(`The fixture seeds no tag ${name}`);
    }

    return tag;
  }

  /** The key of a seeded tag by name. */
  function keyOf(name: string): string {
    return tagOf(name).key;
  }

  /** The groups' keys and labels, in order. */
  function labels(groups: MeasuredGroup[]): string[] {
    return groups.map(({ label }) => label);
  }

  /** The group with a label. */
  function find(groups: MeasuredGroup[], label: string): MeasuredGroup {
    const group = groups.find((candidate) => candidate.label === label);

    if (group === undefined) {
      throw new Error(`No group ${label} in ${labels(groups).join(", ")}`);
    }

    return group;
  }

  beforeAll(async () => {
    application = await startEventsApplication();
    base = await seedEvents(application.database);
    filterTags = await seedFilterTags(application.database);

    const tags = tagRepository(application.database.dataSource);
    temporality = await tags.save(
      tags.create({ name: "Temporality", slug: "temporality" }),
    );

    progressive = await tags.save(
      tags.create({
        name: "Progressive",
        parent: temporality,
        slug: "progressive",
      }),
    );
    await tags.save(
      tags.create({
        name: "Perfective",
        parent: temporality,
        slug: "perfective",
      }),
    );
    venus = await tags.save(
      tags.create({ name: "Venus", parent: filterTags.planet, slug: "venus" }),
    );

    // Moon Conjunct Mars is under two planets, so it falls in two groups.
    await tagEvent("Moon Conjunct Mars", [tagOf("mars")]);
    await tagEvent("Mars Retrograde", [progressive]);
    await tagEvent("Equinox Watch", [progressive]);
    await insertEvent({
      end: "2026-03-05T06:00:00.000Z",
      name: "Mars Station",
      start: "2026-03-05T04:00:00.000Z",
      tags: [tagOf("retrograde"), progressive],
    });
    await insertEvent({
      end: "2026-02-10T02:00:00.000Z",
      name: "February Mars",
      start: "2026-02-10T00:00:00.000Z",
      tags: [tagOf("retrograde"), progressive],
    });
    await insertEvent({
      end: "2026-02-15T00:00:00.000Z",
      name: "February Venus",
      start: "2026-02-15T00:00:00.000Z",
      tags: [venus],
    });
    await refreshTagViews(application.database);
  }, DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await application.stop();
  }, DATABASE_TIMEOUT_MILLISECONDS);

  it("measures every metric over the whole set, in the order asked", async () => {
    expect.hasAssertions();

    const { timezone, total } = await measure({ metrics: EVERY_METRIC });
    const expected: Record<string, unknown> = {
      "average-duration": 110,
      "covered-duration": 270,
      "covered-percent": minutesPercent(270),
      "days-with-events": 3,
      duration: 330,
      events: 5,
      "first-start": Date.parse("2026-03-05T03:30:00.000Z"),
      "last-start": Date.parse("2026-03-20T22:00:00.000Z"),
      "longest-duration": 120,
      "median-duration": 120,
      "perfective-events": 2,
      "progressive-covered-percent": minutesPercent(270),
      "progressive-events": 3,
      "progressive-total-percent": minutesPercent(330),
      "shortest-duration": 90,
      "total-time-percent": minutesPercent(330),
      "unique-names": 5,
      "unique-tags": 14,
    };

    expect(timezone).toBe("America/New_York");
    expect(total.map(({ metric }) => metric)).toStrictEqual(EVERY_METRIC);
    expect(
      Object.fromEntries(total.map((v) => [v.metric, v.value])),
    ).toStrictEqual(expected);
    expect(total.every(({ previous }) => previous === null)).toBe(true);
  });

  it("lists the catalog of metrics and measures, from the tables", async () => {
    expect.hasAssertions();

    const body = await application.query(`
      query {
        metricCatalog {
          measures { slug name icon note unit }
          metrics { slug name icon note unit additive measures }
        }
      }
    `);

    expect(body.errors).toBeUndefined();

    const { measures, metrics } = (
      body.data as {
        metricCatalog: {
          measures: { slug: string; unit: string }[];
          metrics: {
            additive: boolean;
            icon: string;
            measures: string[];
            note: string;
            slug: string;
            unit: string;
          }[];
        };
      }
    ).metricCatalog;
    const metric = (slug: string): (typeof metrics)[number] | undefined =>
      metrics.find((candidate) => candidate.slug === slug);

    expect(metrics.map(({ slug }) => slug)).toStrictEqual(EVERY_METRIC);
    expect(measures).toHaveLength(18);
    expect(
      measures.find(({ slug }) => slug === "median-progressive-duration")?.unit,
    ).toBe("DURATION");
    expect(metric("events")).toMatchObject({
      additive: true,
      icon: "hash",
      measures: ["events"],
      unit: "COUNT",
    });
    expect(metric("duration")?.unit).toBe("DURATION");
    expect(metric("covered-percent")?.unit).toBe("NONE");
    expect(metric("first-start")?.unit).toBe("INSTANT");
    expect(metric("average-duration")).toMatchObject({
      additive: false,
      measures: ["duration", "progressive-events"],
    });
    expect(metrics.every(({ icon, note }) => icon !== "" && note !== "")).toBe(
      true,
    );
  });

  it("refuses a metric that is not in the catalog, naming the ones that are", async () => {
    expect.hasAssertions();

    const body = await application.query(QUERY, {
      input: { filter: MARCH_FILTER, metrics: ["TOTAL_DURATION_MINUTES"] },
    });

    expect(body.errors?.[0]?.message).toMatch(
      /Unknown metric "TOTAL_DURATION_MINUTES"; the metrics are events, unique-names/u,
    );
  });

  it("rejects a query for the groups, which the pages of groups carry", async () => {
    expect.hasAssertions();

    const body = await application.query(
      `query Metrics($input: MetricsInput!) {
        metrics(input: $input) { groups { id } }
      }`,
      {
        input: {
          filter: MARCH_FILTER,
          grouping: [{ field: "day" }],
          metrics: ["events"],
        },
      },
    );
    const messages = (body.errors ?? []).map(({ message }) => message);

    expect(messages.join("\n")).toMatch(/Cannot query field "groups"/u);
  });

  it("answers only the metrics asked for, each once", async () => {
    expect.hasAssertions();

    const { total } = await measure({
      metrics: ["progressive-events", "events", "progressive-events"],
    });

    expect(total.map(({ metric }) => metric)).toStrictEqual([
      "progressive-events",
      "events",
    ]);
  });

  it("reads days without events as no events", async () => {
    expect.hasAssertions();

    const { groups, total } = await measure({
      days: ["2025-01-01", "2025-01-02"],
      grouping: [{ field: `tag:${filterTags.planet.key}` }],
      metrics: EVERY_METRIC,
    });

    expect(groups).toStrictEqual([]);
    expect(read(total, "events")).toBe(0);
    expect(read(total, "duration")).toBe(0);
    expect(read(total, "median-duration")).toBeNull();
    expect(read(total, "first-start")).toBeNull();
  });

  it("groups by a tag root, counting an event in each group it falls in and the keyless events last", async () => {
    expect.hasAssertions();

    const { groups } = await measure({
      grouping: [{ field: `tag:${filterTags.planet.key}` }],
      metrics: [
        "events",
        "duration",
        "covered-duration",
        "perfective-events",
        "average-duration",
        "days-with-events",
      ],
    });
    const mars = find(groups, "Mars");
    const moon = find(groups, "Planet Moon");
    const none = find(groups, "No Planet");

    expect(labels(groups)).toStrictEqual(["Mars", "Planet Moon", "No Planet"]);
    expect(mars).toMatchObject({ key: keyOf("mars"), level: 0 });
    expect(none.key).toBeNull();
    expect(mars.values.map(({ value }) => value)).toStrictEqual([
      3, 210, 150, 1, 105, 2,
    ]);
    expect(moon.values.map(({ value }) => value)).toStrictEqual([
      1,
      0,
      0,
      1,
      null,
      1,
    ]);
    expect(none.values.map(({ value }) => value)).toStrictEqual([
      2, 120, 120, 1, 120, 1,
    ]);
  });

  it("nests the groups of each level beneath their parent", async () => {
    expect.hasAssertions();

    const { groups } = await measure({
      grouping: [{ field: `tag:${filterTags.planet.key}` }, { field: "day" }],
      metrics: ["events"],
    });
    const mars = find(groups, "Mars");

    expect(mars.children.map(({ key, level }) => [key, level])).toStrictEqual([
      ["day_2026_03_04", 1],
      ["day_2026_03_10", 1],
    ]);
    expect(
      mars.children.map(({ values }) => read(values, "events")),
    ).toStrictEqual([2, 1]);
    expect(
      find(groups, "Planet Moon").children.map(({ key }) => key),
    ).toStrictEqual(["day_2026_03_10"]);
    expect(mars.children[0]?.id).toBe(`${mars.id}/1:day_2026_03_04`);
  });

  it("adds the child tags beneath a group the grouping does not split, as previews one level deep", async () => {
    expect.hasAssertions();

    const field = `tag:${filterTags.planet.key}`;
    const { groups } = await measure({
      grouping: [{ field }],
      metrics: ["events"],
    });
    const mars = find(groups, "Mars");

    expect(mars.children).toMatchObject([
      {
        isPreview: true,
        key: keyOf("retrograde"),
        label: "Retrograde",
        level: 1,
      },
    ]);
    expect(mars.children[0]?.id).toBe(`${mars.id}/1:${mars.children[0]?.key}`);
    // A tag with no tags beneath it, and the group of no tag, have none.
    expect(find(groups, "Planet Moon").children).toStrictEqual([]);
    expect(find(groups, "No Planet").children).toStrictEqual([]);
  });

  it("splits only the group of the parent tag when a level refines the one before", async () => {
    expect.hasAssertions();

    const field = `tag:${filterTags.planet.key}`;
    const { groups } = await measure({
      grouping: [{ field }, { field, parent: keyOf("mars") }, { field: "day" }],
      metrics: ["events"],
    });
    const mars = find(groups, "Mars");
    const moon = find(groups, "Planet Moon");

    // Mars is split by its own children, with the event that has none apart.
    expect(labels(mars.children)).toStrictEqual(["Retrograde", "No Mars"]);
    expect(mars.children.map(({ level }) => level)).toStrictEqual([1, 1]);
    expect(
      mars.children.map(({ values }) => read(values, "events")),
    ).toStrictEqual([2, 1]);
    expect(
      find(mars.children, "Retrograde").children.map(({ level }) => level),
    ).toStrictEqual([2]);
    // The Moon is not split by it: its next level is the day.
    expect(moon.children.map(({ key, level }) => [key, level])).toStrictEqual([
      ["day_2026_03_10", 2],
    ]);
  });

  it("keeps only the events a filter meets, in every group", async () => {
    expect.hasAssertions();

    const { groups, total } = await measure({
      filter: {
        combinator: "AND",
        rules: [
          {
            filterOperator: "IS_ANY_OF",
            path: [`tag:${temporality.key}`],
            values: [progressive.key],
          },
        ],
      },
      grouping: [{ field: `tag:${filterTags.planet.key}` }],
      metrics: ["events", "duration"],
    });

    expect(read(total, "events")).toBe(3);
    expect(labels(groups)).toStrictEqual(["Mars", "No Planet"]);
    expect(read(find(groups, "Mars").values, "events")).toBe(2);
    expect(read(find(groups, "No Planet").values, "events")).toBe(1);
  });

  it("counts the tags beneath a root only", async () => {
    expect.hasAssertions();

    const unique = ["unique-tags"];
    const { groups, total } = await measure({
      grouping: [{ field: `tag:${filterTags.planet.key}` }],
      metrics: unique,
      tagRoot: filterTags.planet.key,
    });
    const none = await measure({ metrics: unique, tagRoot: "not-a-tag" });

    // Retrograde, the Moon and Mars, none of them the root itself.
    expect(read(total, "unique-tags")).toBe(3);
    expect(read(find(groups, "Mars").values, "unique-tags")).toBe(3);
    expect(read(find(groups, "No Planet").values, "unique-tags")).toBe(0);
    expect(read(none.total, "unique-tags")).toBe(0);
  });

  it("compares every metric to the previous days of equal length", async () => {
    expect.hasAssertions();

    const { groups, total } = await measure({
      compareToPrevious: true,
      grouping: [{ field: `tag:${filterTags.planet.key}` }],
      metrics: EVERY_METRIC,
    });

    // 2026-01-29 to 2026-02-28 holds a Mars span and a Venus instant.
    expect(
      Object.fromEntries(total.map((v) => [v.metric, v.previous])),
    ).toStrictEqual({
      "average-duration": 120,
      "covered-duration": 120,
      "covered-percent": minutesPercent(120, PREVIOUS_MINUTES),
      "days-with-events": 2,
      duration: 120,
      events: 2,
      "first-start": Date.parse("2026-02-10T00:00:00.000Z"),
      "last-start": Date.parse("2026-02-15T00:00:00.000Z"),
      "longest-duration": 120,
      "median-duration": 120,
      "perfective-events": 1,
      "progressive-covered-percent": minutesPercent(120, PREVIOUS_MINUTES),
      "progressive-events": 1,
      "progressive-total-percent": minutesPercent(120, PREVIOUS_MINUTES),
      "shortest-duration": 120,
      "total-time-percent": minutesPercent(120, PREVIOUS_MINUTES),
      "unique-names": 2,
      "unique-tags": 3,
    });

    const mars = find(groups, "Mars");
    const moon = find(groups, "Planet Moon");

    expect(readPrevious(mars.values, "events")).toBe(1);
    expect(readPrevious(mars.values, "duration")).toBe(120);
    expect(read(mars.values, "events")).toBe(3);
    // The Moon had nothing before: counts read 0 and the rest nothing.
    expect(readPrevious(moon.values, "events")).toBe(0);
    expect(readPrevious(moon.values, "median-duration")).toBeNull();
  });

  it("returns a group only the previous days had, with empty values", async () => {
    expect.hasAssertions();

    const { groups } = await measure({
      compareToPrevious: true,
      grouping: [{ field: `tag:${filterTags.planet.key}` }],
      metrics: ["events", "average-duration"],
    });
    const gone = find(groups, "Venus");

    expect(gone.key).toBe(venus.key);
    expect(gone.values).toStrictEqual([
      { metric: "events", previous: 1, value: 0 },
      { metric: "average-duration", previous: null, value: null },
    ]);
  });

  it("matches the previous days' subgroups by key", async () => {
    expect.hasAssertions();

    const { groups } = await measure({
      compareToPrevious: true,
      grouping: [{ field: `tag:${filterTags.planet.key}` }, { field: "month" }],
      metrics: ["events"],
    });
    const mars = find(groups, "Mars");

    expect(mars.children.map(({ key }) => key)).toStrictEqual([
      "month_2026_02",
      "month_2026_03",
    ]);
    expect(
      mars.children.map(({ values }) => [
        read(values, "events"),
        readPrevious(values, "events"),
      ]),
    ).toStrictEqual([
      [0, 1],
      [3, 0],
    ]);
  });

  it("measures each During period only for the time it holds, the event once whole", async () => {
    expect.hasAssertions();

    // Three days over the turn of the month, which clocks in New York at 39 hours and 33.
    await insertEvent({
      end: "2026-05-02T13:00:00.000Z",
      name: "Month Turn",
      start: "2026-04-29T13:00:00.000Z",
      tags: [],
    });
    await refreshTagViews(application.database);

    const { groups } = await measure({
      days: ["2026-04-01", "2026-05-31"],
      grouping: [{ field: "during-month" }],
      metrics: ["events", "duration", "covered-duration", "longest-duration"],
    });
    const [april, next] = groups;

    expect(groups.map(({ key }) => key)).toStrictEqual([
      "during_month_2026_04",
      "during_month_2026_05",
    ]);
    expect(april?.values.map(({ value }) => value)).toStrictEqual([
      1, 2340, 2340, 4320,
    ]);
    expect(next?.values.map(({ value }) => value)).toStrictEqual([
      1, 1980, 1980, 4320,
    ]);
  });
});
