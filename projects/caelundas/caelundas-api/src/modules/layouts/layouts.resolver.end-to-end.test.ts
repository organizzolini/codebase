import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  DATABASE_TIMEOUT_MILLISECONDS,
  startEventsApplication,
} from "../../../testing/events-application";

import type { EventsApplication } from "../../../testing/events-application";

/**
 * Sends the layout query over HTTP, reading the length of a timeline column
 * at each scale and none for another layout.
 */
describe("layouts end-to-end suite", { timeout: 60_000 }, () => {
  let application: EventsApplication;

  /** The column length of one layout at a scale, as a query answers it. */
  async function columnOf(
    layout: string,
    scale?: string,
  ): Promise<null | number> {
    const body = await application.query(
      `query Layout($layout: Layout!, $scale: TimelineScale) {
        layout(layout: $layout, scale: $scale) { columnMinutes }
      }`,
      { layout, scale: scale ?? null },
    );

    expect(body.errors).toBeUndefined();

    return (body.data as { layout: { columnMinutes: null | number } }).layout
      .columnMinutes;
  }

  beforeAll(async () => {
    application = await startEventsApplication();
  }, DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await application.stop();
  }, DATABASE_TIMEOUT_MILLISECONDS);

  it("answers a timeline's column length at each scale", async () => {
    expect.hasAssertions();

    await expect(columnOf("TIMELINE", "DAY")).resolves.toBe(15);
    await expect(columnOf("TIMELINE", "WEEK")).resolves.toBe(1440);
    await expect(columnOf("TIMELINE", "MONTH")).resolves.toBe(1440);
    await expect(columnOf("TIMELINE", "QUARTER")).resolves.toBe(10_080);
    await expect(columnOf("TIMELINE", "YEAR")).resolves.toBeCloseTo(
      43_829.1,
      1,
    );
  });

  it("opens a timeline on a month when it names no scale", async () => {
    expect.hasAssertions();

    await expect(columnOf("TIMELINE")).resolves.toBe(1440);
  });

  it("answers no column length for a layout other than the timeline", async () => {
    expect.hasAssertions();

    await expect(columnOf("WEEK")).resolves.toBeNull();
  });

  it("refuses a layout the calendar does not offer", async () => {
    expect.hasAssertions();

    const body = await application.query(
      `query { layout(layout: FORTNIGHT) { columnMinutes } }`,
    );

    expect(body.errors?.at(0)?.message).toContain("FORTNIGHT");
  });
});
