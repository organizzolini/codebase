import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  DATABASE_TIMEOUT_MILLISECONDS,
  startEventsApplication,
} from "../../../testing/events-application";
import { SEEDED_METRIC_SLUGS } from "../../../testing/metrics/metric-catalog";

import type { EventsApplication } from "../../../testing/events-application";

/**
 * End-to-end GraphQL HTTP test for metrics against a migrated Postgres.
 */
describe("metrics catalog end-to-end suite", { timeout: 60_000 }, () => {
  let application: EventsApplication;

  beforeAll(async () => {
    application = await startEventsApplication();
  }, DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await application.stop();
  }, DATABASE_TIMEOUT_MILLISECONDS);

  it("lists the catalog of metrics and measures, from the tables", async () => {
    expect.hasAssertions();

    const body = await application.query(`
      query {
        metrics {
          measures { slug name icon note unit }
          metrics { slug name icon note unit additive measures }
        }
      }
    `);

    expect(body.errors).toBeUndefined();

    const { measures, metrics } = (
      body.data as {
        metrics: {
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
    ).metrics;
    const metric = (slug: string): (typeof metrics)[number] | undefined =>
      metrics.find((candidate) => candidate.slug === slug);

    expect(metrics.map(({ slug }) => slug)).toStrictEqual(SEEDED_METRIC_SLUGS);
    expect(measures).toHaveLength(19);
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
      measures: ["closed-progressive-events", "duration"],
    });
    expect(metrics.every(({ icon, note }) => icon !== "" && note !== "")).toBe(
      true,
    );
  });
});
