import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  DATABASE_TIMEOUT_MILLISECONDS,
  insertCalendarEvent,
  refreshTagViews,
  seedEvents,
  startEventsApplication,
} from "../../../../../testing/events-application";

import type { EventsApplication } from "../../../../../testing/events-application";

/** One group of a response. */
interface GroupResponse {
  id: string;
  key: null | string;
  label: string;
  values: ValueResponse[];
}

/** The `metrics` result of a response. */
interface MetricsResponse {
  groups: GroupResponse[];
  total: ValueResponse[];
}

/** One metric's value in a response. */
interface ValueResponse {
  metric: string;
  previous: null | number;
  value: null | number;
}

/** The metrics the stored measures answer, so the facts measure them. */
const STORED = [
  "events",
  "perfective-events",
  "progressive-events",
  "duration",
  "first-start",
  "last-start",
];

/** A metric no stored measure answers, which sends a query to the events. */
const EVENTS_ONLY = "unique-names";

const QUERY = `
  fragment Values on MetricValue { metric value previous }
  query Metrics($input: MetricsInput!) {
    metrics(input: $input) {
      total { ...Values }
      groups { id key label values { ...Values } }
    }
  }
`;

/** The date rule of the days from the first to the last. */
function dates(first: string, last: string): unknown {
  return {
    combinator: "AND",
    groups: [],
    rules: [
      { filterOperator: "BETWEEN", path: ["date"], values: [first, last] },
    ],
  };
}

/**
 * Measures the stored measures from the facts and again from the events, over
 * a fixture whose February event reaches into March, and compares the two.
 */
describe("metrics facts end-to-end suite", { timeout: 60_000 }, () => {
  let application: EventsApplication;

  /** Reads the metrics, failing on any error. */
  async function measure(input: {
    compareToPrevious?: boolean;
    first: string;
    grouping?: { field: string }[];
    last: string;
    metrics: string[];
  }): Promise<MetricsResponse> {
    const { first, last, ...rest } = input;
    const body = await application.query(QUERY, {
      input: { filter: dates(first, last), ...rest },
    });

    expect(body.errors).toBeUndefined();

    return (body.data as { metrics: MetricsResponse }).metrics;
  }

  /** The stored metrics from the facts and from the events, restricted to the stored ones. */
  async function both(
    input: Omit<Parameters<typeof measure>[0], "metrics">,
  ): Promise<{ events: MetricsResponse; facts: MetricsResponse }> {
    const facts = await measure({ ...input, metrics: STORED });
    const events = await measure({
      ...input,
      metrics: [...STORED, EVENTS_ONLY],
    });

    return {
      events: {
        groups: events.groups.map((group) => ({
          ...group,
          values: group.values.filter(({ metric }) => metric !== EVENTS_ONLY),
        })),
        total: events.total.filter(({ metric }) => metric !== EVENTS_ONLY),
      },
      facts,
    };
  }

  beforeAll(async () => {
    application = await startEventsApplication();
    await seedEvents(application.database);
    await insertCalendarEvent(application.database, {
      end: "2026-03-02T15:00:00.000Z",
      name: "Venus Crosses Over",
      start: "2026-02-27T15:00:00.000Z",
      tags: [],
      timezone: "America/New_York",
    });
    await insertCalendarEvent(application.database, {
      end: "2026-05-09T09:00:00.000Z",
      name: "Later Instant",
      start: "2026-05-09T09:00:00.000Z",
      tags: [],
      timezone: "America/New_York",
    });
    await refreshTagViews(application.database);
  }, DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await application.stop();
  });

  it("measures the whole set from the facts as from the events", async () => {
    expect.hasAssertions();

    const { events, facts } = await both({
      first: "2026-03-01",
      last: "2026-03-31",
    });

    expect(facts.total).toStrictEqual(events.total);
  });

  it("counts an event that starts before the range and reaches into it", async () => {
    expect.hasAssertions();

    const { events, facts } = await both({
      first: "2026-03-01",
      last: "2026-03-01",
    });

    expect(facts.total).toStrictEqual(events.total);
    expect(
      facts.total.find(({ metric }) => metric === "events")?.value,
    ).toBeGreaterThanOrEqual(1);
  });

  it.each(["day", "week", "month", "year"])(
    "groups by %s from the facts as from the events",
    async (field) => {
      expect.hasAssertions();

      const { events, facts } = await both({
        first: "2026-03-01",
        grouping: [{ field }],
        last: "2026-05-31",
      });

      expect(facts.total).toStrictEqual(events.total);
      expect(
        facts.groups.map(({ id, key, values }) => ({ id, key, values })),
      ).toStrictEqual(
        events.groups.map(({ id, key, values }) => ({ id, key, values })),
      );
    },
  );

  it("measures an empty range as the events do", async () => {
    expect.hasAssertions();

    const { events, facts } = await both({
      first: "2030-01-01",
      grouping: [{ field: "month" }],
      last: "2030-01-31",
    });

    expect(facts).toStrictEqual(events);
  });

  it("sets the previous period of a comparison as the events do", async () => {
    expect.hasAssertions();

    const { events, facts } = await both({
      compareToPrevious: true,
      first: "2026-03-01",
      grouping: [{ field: "month" }],
      last: "2026-03-31",
    });

    expect(facts.total).toStrictEqual(events.total);
    expect(
      facts.groups.map(({ key, values }) => ({ key, values })),
    ).toStrictEqual(events.groups.map(({ key, values }) => ({ key, values })));
  });
});
