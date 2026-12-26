import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { attributeRepository } from "../../../../../testing/attributes/attribute-repository";
import {
  DATABASE_TIMEOUT_MILLISECONDS,
  insertCalendarEvent,
  refreshAttributeViews,
  startEventsApplication,
} from "../../../../../testing/events-application";

import type {
  EventsApplication,
  InsertedEvent,
} from "../../../../../testing/events-application";
import type { Attribute } from "@codebase/caelundas-db";

/** One group returned by calendarEvents. */
interface MeasuredGroup {
  levels: { label: string }[];
  values: MeasuredValue[];
}

/** One metric's value in a response. */
interface MeasuredValue {
  field: string;
  value: null | number;
}

/** The whole set and the groups of one measurement. */
interface MetricsResponse {
  groups: MeasuredGroup[];
  total: MeasuredValue[];
}

const PERCENTS = [
  "covered-percent",
  "total-time-percent",
  "progressive-covered-percent",
  "progressive-total-percent",
];

/** Ten days, 14400 minutes. */
const DAYS: [string, string] = ["2026-05-01", "2026-05-10"];

const QUERY = `
  query CalendarEvents(
    $filtering: [FilterItemInput!]
    $grouping: [[String!]!]
    $selection: [String!]
  ) {
    calendarEvents(
      filtering: $filtering
      grouping: $grouping
      selection: $selection
    ) {
      groupPage {
        nodes { levels { label } values { field value } }
      }
    }
  }
`;

/**
 * Measures the percent-of-time metrics over a seeded fixture of ten days in New York:
 * Alpha holds two overlapping progressive spans, a plain span and a
 * progressive instant; Beta one progressive span crossing the first day's start
 * and one plain span crossing its end; Gamma one progressive span, before the
 * days only.
 */
describe("events metrics percent end-to-end suite", { timeout: 60_000 }, () => {
  let application: EventsApplication;
  let kind: Attribute;
  let progressive: Attribute;

  /** Inserts an event with its attributes. */
  async function insertEvent(seed: InsertedEvent): Promise<void> {
    await insertCalendarEvent(application.database, {
      ...seed,
      timezone: "America/New_York",
    });
  }

  /** The groups of one percents read, failing on any error. */
  async function readGroups(
    variables: Record<string, unknown>,
  ): Promise<MeasuredGroup[]> {
    const body = await application.query(QUERY, {
      ...variables,
      selection: PERCENTS,
    });

    expect(body.errors).toBeUndefined();

    const { calendarEvents } = body.data as {
      calendarEvents: { groupPage: { nodes: MeasuredGroup[] } };
    };

    return calendarEvents.groupPage.nodes;
  }

  /** Reads the percents of each kind and of the whole set. */
  async function measure(days: [string, string]): Promise<MetricsResponse> {
    const filtering = [{ field: "date", operator: "BETWEEN", values: days }];
    const [groups, [whole]] = await Promise.all([
      readGroups({ filtering, grouping: [[kind.key]] }),
      readGroups({ filtering }),
    ]);

    return { groups, total: whole?.values ?? [] };
  }

  /** The values of a list, in the order of the percents, to six decimals. */
  function percents(values: MeasuredValue[]): (null | number)[] {
    return values.map(({ value }) =>
      value === null ? null : Math.round(value * 1e6) / 1e6,
    );
  }

  /** The values of the group with a label. */
  function valuesOf(groups: MeasuredGroup[], label: string): MeasuredValue[] {
    const group = groups.find(({ levels }) => levels[0]?.label === label);

    if (group === undefined) {
      throw new Error(`No group ${label}`);
    }

    return group.values;
  }

  beforeAll(async () => {
    application = await startEventsApplication();

    const repository = attributeRepository(application.database.dataSource);
    const temporality = await repository.save(
      repository.create({ name: "Temporality", slug: "temporality" }),
    );

    progressive = await repository.save(
      repository.create({
        name: "Progressive",
        parent: temporality,
        slug: "progressive",
      }),
    );
    kind = await repository.save(
      repository.create({ name: "Kind", slug: "kind" }),
    );

    const alpha = await repository.save(
      repository.create({ name: "Alpha", parent: kind, slug: "alpha" }),
    );
    const beta = await repository.save(
      repository.create({ name: "Beta", parent: kind, slug: "beta" }),
    );
    const gamma = await repository.save(
      repository.create({ name: "Gamma", parent: kind, slug: "gamma" }),
    );

    await insertEvent({
      attributes: [alpha, progressive],
      end: "2026-05-02T12:00:00.000-04:00",
      name: "Alpha One",
      start: "2026-05-02T00:00:00.000-04:00",
    });
    await insertEvent({
      attributes: [alpha, progressive],
      end: "2026-05-02T18:00:00.000-04:00",
      name: "Alpha Two",
      start: "2026-05-02T06:00:00.000-04:00",
    });
    await insertEvent({
      attributes: [alpha],
      end: "2026-05-03T06:00:00.000-04:00",
      name: "Alpha Plain",
      start: "2026-05-03T00:00:00.000-04:00",
    });
    await insertEvent({
      attributes: [alpha, progressive],
      end: "2026-05-04T00:00:00.000-04:00",
      name: "Alpha Instant",
      start: "2026-05-04T00:00:00.000-04:00",
    });
    await insertEvent({
      attributes: [beta, progressive],
      end: "2026-05-01T12:00:00.000-04:00",
      name: "Beta Entering",
      start: "2026-04-30T12:00:00.000-04:00",
    });
    await insertEvent({
      attributes: [beta],
      end: "2026-05-11T12:00:00.000-04:00",
      name: "Beta Leaving",
      start: "2026-05-10T12:00:00.000-04:00",
    });
    await insertEvent({
      attributes: [gamma, progressive],
      end: "2026-04-25T06:00:00.000-04:00",
      name: "Gamma Before",
      start: "2026-04-25T00:00:00.000-04:00",
    });
    await refreshAttributeViews(application.database);
  }, DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await application.stop();
  }, DATABASE_TIMEOUT_MILLISECONDS);

  it("counts overlaps once when covered and per event when counted, of the days' length", async () => {
    expect.hasAssertions();

    const { groups } = await measure(DAYS);

    // Alpha: 1440 minutes covered (the 1080 of the overlapping pair and 360),
    // 1800 counted; progressive 1080 covered and 1440 counted; of 14400.
    expect(percents(valuesOf(groups, "Alpha"))).toStrictEqual([
      10, 12.5, 7.5, 10,
    ]);
  });

  it("clips the events that cross the days' edges to them", async () => {
    expect.hasAssertions();

    const { groups } = await measure(DAYS);

    // Beta's two spans last a day each, and half of each lies in the days.
    expect(percents(valuesOf(groups, "Beta"))).toStrictEqual([10, 10, 5, 5]);
  });

  it("adds no time for an instant, and measures the whole set", async () => {
    expect.hasAssertions();

    const { total } = await measure(DAYS);

    expect(total.map(({ field }) => field)).toStrictEqual(PERCENTS);
    expect(percents(total)).toStrictEqual([20, 22.5, 12.5, 15]);
  });

  it("clips to the previous days when queried for the preceding period", async () => {
    expect.hasAssertions();

    const { groups, total } = await measure(["2026-04-21", "2026-04-30"]);

    // 2026-04-21 to 2026-04-30: Beta's first half-day and Gamma's six hours.
    expect(percents(total)).toStrictEqual([7.5, 7.5, 7.5, 7.5]);
    expect(percents(valuesOf(groups, "Beta"))).toStrictEqual([5, 5, 5, 5]);
    expect(percents(valuesOf(groups, "Gamma"))).toStrictEqual([
      2.5, 2.5, 2.5, 2.5,
    ]);
  });

  it("reads 0 over days without events", async () => {
    expect.hasAssertions();

    const { groups, total } = await measure(["2025-01-01", "2025-01-02"]);

    expect(groups).toStrictEqual([]);
    expect(percents(total)).toStrictEqual([0, 0, 0, 0]);
  });
});
