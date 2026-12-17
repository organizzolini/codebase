import { describe, expect, it } from "vitest";

import { serveCalendarApi } from "../../../../../../../../testing/calendar/calendar-api";
import { createBusyEvents } from "../../../../../../../../testing/calendar/calendar-fixture";

import { readEveryEvent } from "./calendar-events.utilities";

describe(readEveryEvent, () => {
  it("reads each page of the query in turn, flat, and resolves with the events of every page", async () => {
    const api = serveCalendarApi({
      events: createBusyEvents("2026-03-12T14:00:00.000Z", 1001),
      tags: [],
    });

    const events = await readEveryEvent(
      { days: ["2026-03-01", "2026-03-31"] },
      500,
    );

    expect(events).toHaveLength(1001);
    expect(
      api.requests.eventPages.map((request) => request.page),
    ).toStrictEqual([
      { flat: true, limit: 500, page: 1 },
      { flat: true, limit: 500, page: 2 },
      { flat: true, limit: 500, page: 3 },
    ]);
  });
});
