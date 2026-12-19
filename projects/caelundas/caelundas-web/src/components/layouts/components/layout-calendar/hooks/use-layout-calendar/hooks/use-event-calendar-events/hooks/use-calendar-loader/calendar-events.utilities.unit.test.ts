import { describe, expect, it, vi } from "vitest";

import { stubFetch } from "@codebase/testing";

import { serveCalendarApi } from "../../../../../../../../../../../testing/calendar/calendar-api/calendar-api";
import { createBusyEvents } from "../../../../../../../../../../../testing/calendar/calendar-fixture";

import { readEveryEvent, toSpanningFilter } from "./calendar-events.utilities";

import type { EventFilterGroupInput } from "../../../../../../../../../../graphql/generated/operations";

const WEEKS = [["2026-03-01", "2026-03-04", "2026-03-07"]];
const SPANNING: EventFilterGroupInput = {
  combinator: "OR",
  groups: [
    {
      combinator: "AND",
      rules: ["2026-03-01", "2026-03-07"].map((day) => ({
        filterOperator: "BETWEEN",
        path: ["date"],
        values: [day, day],
      })),
    },
  ],
};

describe("calendar events", () => {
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
      expect(api.requests.eventPages).toHaveLength(0);
      expect(
        api.requests.calendarEvents.map((request) => request.pagination),
      ).toStrictEqual([
        { limit: 500, page: 1 },
        { limit: 500, page: 2 },
        { limit: 500, page: 3 },
      ]);
    });
  });

  describe("an aborted read of every event", () => {
    it("sends no further request once aborted, and rejects", async () => {
      const api = serveCalendarApi({
        eventPagesDelay: 50,
        events: createBusyEvents("2026-03-12T14:00:00.000Z", 1001),
        tags: [],
      });
      const controller = new AbortController();
      const reading = readEveryEvent(
        { days: ["2026-03-01", "2026-03-31"] },
        500,
        controller.signal,
      );

      await vi.waitFor(() => {
        expect(api.requests.calendarEvents).toHaveLength(1);
      });
      controller.abort();

      await expect(reading).rejects.toMatchObject({ name: "AbortError" });

      expect(api.requests.calendarEvents).toHaveLength(1);
    });

    it("sends nothing when it is aborted before it begins", async () => {
      const api = serveCalendarApi({ events: [], tags: [] });

      await expect(
        readEveryEvent(
          { days: ["2026-03-01", "2026-03-31"] },
          500,
          AbortSignal.abort(),
        ),
      ).rejects.toMatchObject({ name: "AbortError" });

      expect(api.requests.calendarEvents).toHaveLength(0);
    });

    it("throws when calendarEvents returns no eventPage", async () => {
      stubFetch(
        Response.json({
          data: {
            c0: {
              eventPage: null,
              groupPage: null,
              timezone: "UTC",
              values: [],
            },
          },
        }),
      );

      await expect(
        readEveryEvent({ days: ["2026-03-01", "2026-03-31"] }, 500),
      ).rejects.toThrow("Missing eventPage in calendarEvents response.");
    });
  });

  describe(toSpanningFilter, () => {
    it("asks for events that overlap both ends of a week", () => {
      expect(toSpanningFilter(null, WEEKS)).toStrictEqual({
        combinator: "AND",
        groups: [SPANNING],
      });
    });

    it("adds the weeks to a filter every event must meet", () => {
      const nested: EventFilterGroupInput = { combinator: "OR", rules: [] };

      expect(
        toSpanningFilter({ combinator: "AND", groups: [nested] }, WEEKS),
      ).toStrictEqual({ combinator: "AND", groups: [nested, SPANNING] });
      expect(toSpanningFilter({ combinator: "AND" }, WEEKS)).toStrictEqual({
        combinator: "AND",
        groups: [SPANNING],
      });
    });

    it("nests a filter that any event may meet beside the weeks", () => {
      const either: EventFilterGroupInput = { combinator: "OR", rules: [] };

      expect(toSpanningFilter(either, WEEKS)).toStrictEqual({
        combinator: "AND",
        groups: [either, SPANNING],
      });
    });
  });
});
