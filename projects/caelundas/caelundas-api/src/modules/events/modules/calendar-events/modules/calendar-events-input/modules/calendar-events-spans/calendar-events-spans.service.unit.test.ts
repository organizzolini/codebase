import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { EventFilterValuesService } from "../../../../../../../filtering/modules/event-filter-values/event-filter-values.service";

import { CalendarEventsSpansService } from "./calendar-events-spans.service";

const PROVIDERS = [EventFilterValuesService];

/** The service under test. */
async function create(): Promise<CalendarEventsSpansService> {
  const { instance } = await buildTestingModule(CalendarEventsSpansService, {
    providers: [...PROVIDERS],
  });

  return instance;
}

describe(CalendarEventsSpansService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(CalendarEventsSpansService, {
      providers: [...PROVIDERS],
    });

    expect(instance).toBeInstanceOf(CalendarEventsSpansService);
  });

  it("reads spans in the order asked", async () => {
    expect.hasAssertions();

    const service = await create();
    const spans = [
      { first: "2026-12-08", last: "2026-12-08" },
      { first: "2026-12-06", last: "2026-12-12" },
    ];

    expect(service.toDaySpans(spans)).toStrictEqual(spans);
  });

  it("rejects an impossible day, a backwards span and too many spans", async () => {
    expect.hasAssertions();

    const service = await create();
    const span = { first: "2026-12-06", last: "2026-12-06" };

    expect(() =>
      service.toDaySpans([{ first: "2026-02-30", last: "2026-03-01" }]),
    ).toThrow(/real YYYY-MM-DD/u);
    expect(() =>
      service.toDaySpans([{ first: "2026-12-12", last: "2026-12-06" }]),
    ).toThrow(/must not be after/u);
    expect(() =>
      service.toDaySpans(Array.from({ length: 65 }, () => span)),
    ).toThrow(/at most 64 spans/u);
  });
});
