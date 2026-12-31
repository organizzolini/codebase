import { describe, expect, it, vi } from "vitest";

import { QueryPathsService } from "@codebase/interface";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { CalendarEventsResolver } from "./calendar-events.resolver";
import { CalendarEventsReadService } from "./modules/calendar-events-read/calendar-events-read.service";

import type { CalendarEventsAnswer } from "./calendar-events.types";

describe(CalendarEventsResolver, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(CalendarEventsResolver, {
      providers: [
        QueryPathsService,
        { provide: CalendarEventsReadService, useValue: {} },
      ],
    });

    expect(instance).toBeInstanceOf(CalendarEventsResolver);
  });

  it("answers calendarEvents with what the service reads", async () => {
    expect.hasAssertions();

    const answer: CalendarEventsAnswer = {
      eventPage: {
        nodes: [],
        pageInfo: { count: 1, page: 1, size: 100 },
        totalCount: 0,
      },
      groupPage: null,
      timezone: "UTC",
    };
    const read = vi
      .fn<(input: unknown) => Promise<CalendarEventsAnswer[]>>()
      .mockResolvedValue([answer]);
    const { instance } = await buildTestingModule(CalendarEventsResolver, {
      providers: [
        QueryPathsService,
        { provide: CalendarEventsReadService, useValue: { read } },
      ],
    });
    const query = { pagination: { page: 1, size: 10 } };

    await expect(instance.calendarEvents(query)).resolves.toBe(answer);
    expect(read).toHaveBeenLastCalledWith({ queries: [query] });
    await instance.calendarEvents(query, ["events"]);
    expect(read).toHaveBeenLastCalledWith({
      metrics: ["events"],
      queries: [query],
    });
  });

  it("answers calendarEventsByPath with what the service reads of the paths", async () => {
    expect.hasAssertions();

    const answers: CalendarEventsAnswer[] = [];
    const read = vi
      .fn<(input: unknown) => Promise<CalendarEventsAnswer[]>>()
      .mockResolvedValue(answers);
    const { instance } = await buildTestingModule(CalendarEventsResolver, {
      providers: [
        QueryPathsService,
        { provide: CalendarEventsReadService, useValue: { read } },
      ],
    });
    const query = { pagination: { page: 1, size: 10 } };

    await expect(
      instance.calendarEventsByPath(query, [["a/b"], ["a/c"]], ["events"]),
    ).resolves.toBe(answers);
    expect(read).toHaveBeenLastCalledWith({
      metrics: ["events"],
      queries: [
        { ...query, path: ["a/b"] },
        { ...query, path: ["a/c"] },
      ],
    });
    await expect(instance.calendarEventsByPath(query, [])).rejects.toThrow(
      /1 to 32 paths/u,
    );
  });
});
