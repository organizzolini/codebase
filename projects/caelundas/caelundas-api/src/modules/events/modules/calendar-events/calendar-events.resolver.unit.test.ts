import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { CalendarEventsResolver } from "./calendar-events.resolver";
import { CalendarEventsReadService } from "./modules/calendar-events-read/calendar-events-read.service";

import type { CalendarEventsAnswer } from "./calendar-events.types";

describe(CalendarEventsResolver, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(CalendarEventsResolver, {
      providers: [{ provide: CalendarEventsReadService, useValue: {} }],
    });

    expect(instance).toBeInstanceOf(CalendarEventsResolver);
  });

  it("answers calendarEvents with what the service reads", async () => {
    expect.hasAssertions();

    const answer: CalendarEventsAnswer = {
      eventPage: {
        nodes: [],
        pageInfo: { count: 1, limit: 100, page: 1 },
        totalCount: 0,
      },
      groupPage: null,
      timezone: "UTC",
      values: [],
    };
    const read = vi
      .fn<(input: unknown) => Promise<CalendarEventsAnswer>>()
      .mockResolvedValue(answer);
    const { instance } = await buildTestingModule(CalendarEventsResolver, {
      providers: [{ provide: CalendarEventsReadService, useValue: { read } }],
    });
    const input = { pagination: { limit: 10, page: 1 } };

    await expect(instance.calendarEvents(input)).resolves.toBe(answer);
    expect(read).toHaveBeenCalledWith(input);
  });
});
