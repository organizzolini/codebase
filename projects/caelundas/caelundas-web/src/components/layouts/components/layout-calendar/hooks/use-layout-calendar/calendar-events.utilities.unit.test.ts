import { beforeEach, describe, expect, it, vi } from "vitest";

import { stubFetch } from "@codebase/testing";

import { createTestQueryClient } from "../../../../../../../testing/api/query-client";
import {
  readCalendarEventsOpenKeys,
  serveCalendarApi,
  toReadResponse,
} from "../../../../../../../testing/calendar/calendar-api/calendar-api";
import { createBusyEvents } from "../../../../../../../testing/calendar/calendar-fixture";

import {
  keepEdgeEvents,
  readEveryEvent,
  toSpanningFilter,
} from "./calendar-events.utilities";

import type { EventFilterGroupInput } from "../../../../../calendar-frame/events-api.types";

const WEEKS: [string, string][] = [["2026-03-01", "2026-03-07"]];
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

const client = createTestQueryClient();

describe("calendar events", () => {
  beforeEach(() => {
    client.clear();
  });

  describe(readEveryEvent, () => {
    it("reads each page of the query in turn, flat, and resolves with the events of every page", async () => {
      const api = serveCalendarApi({
        attributes: [],
        events: createBusyEvents("2026-03-12T14:00:00.000Z", 1001),
      });

      const events = await readEveryEvent(
        client,
        { days: ["2026-03-01", "2026-03-31"] },
        { size: 500 },
      );

      expect(events).toHaveLength(1001);
      expect(
        api.requests.calendarEvents.map((request) => request.pagination),
      ).toStrictEqual([
        { page: 1, size: 500 },
        { page: 2, size: 500 },
        { page: 3, size: 500 },
      ]);
    });
  });

  describe("the edges of a week or day", () => {
    // Two shown days, 12 and 13 March, in New York, which is UTC-4 then.
    const EDGES = {
      days: ["2026-03-12", "2026-03-13"],
      edgesOnly: true,
    } as const;
    const EVENTS = [
      {
        end: "2026-03-12T15:00:00.000Z",
        id: "starts-on-a-shown-day",
        start: "2026-03-12T14:00:00.000Z",
      },
      {
        // Ends at midnight after the last shown day, so its last day is the 13th.
        end: "2026-03-14T04:00:00.000Z",
        id: "ends-at-midnight-after-the-last-day",
        start: "2026-03-11T12:00:00.000Z",
      },
      {
        // Ends at midnight on the first shown day, so its last day is the 11th.
        end: "2026-03-12T04:00:00.000Z",
        id: "ends-at-midnight-on-the-first-day",
        start: "2026-03-10T12:00:00.000Z",
      },
      {
        end: "2026-03-14T14:00:00.000Z",
        id: "ends-on-the-day-after-at-ten",
        start: "2026-03-10T12:00:00.000Z",
      },
      {
        end: "2026-03-31T12:00:00.000Z",
        id: "runs-through",
        start: "2026-03-01T12:00:00.000Z",
      },
    ].map((event) => ({
      ...event,
      attributeIds: [],
      name: event.id,
      note: "",
      timezone: "America/New_York",
    }));

    it("asks the API for the starts and ends of each shown day, and of the day after the last", async () => {
      const api = serveCalendarApi({ attributes: [], events: EVENTS });

      await readEveryEvent(client, EDGES, { size: 500 });

      expect(
        readCalendarEventsOpenKeys(api.requests.calendarEvents[0]?.filtering),
      ).toStrictEqual([
        "day_2026_03_12",
        "day_2026_03_13",
        "end_day_2026_03_12",
        "end_day_2026_03_13",
        "end_day_2026_03_14",
      ]);
    });

    it("keeps the events starting on a shown day or ending on one, and drops those ending a day after it", async () => {
      serveCalendarApi({ attributes: [], events: EVENTS });

      const events = keepEdgeEvents(
        await readEveryEvent(client, EDGES, { size: 500 }),
        EDGES.days,
      );

      expect(events.map((event) => event.id)).toStrictEqual([
        "ends-at-midnight-after-the-last-day",
        "starts-on-a-shown-day",
      ]);
    });
  });

  describe("an aborted read of every event", () => {
    it("sends no further request once aborted, and rejects", async () => {
      const api = serveCalendarApi({
        attributes: [],
        eventPagesDelay: 50,
        events: createBusyEvents("2026-03-12T14:00:00.000Z", 1001),
      });
      const controller = new AbortController();
      const reading = readEveryEvent(
        client,
        { days: ["2026-03-01", "2026-03-31"] },
        { signal: controller.signal, size: 500 },
      );

      await vi.waitFor(() => {
        expect(api.requests.calendarEvents).toHaveLength(1);
      });
      controller.abort();

      await expect(reading).rejects.toMatchObject({ name: "AbortError" });

      expect(api.requests.calendarEvents).toHaveLength(1);
    });

    it("sends nothing when it is aborted before it begins", async () => {
      const api = serveCalendarApi({ attributes: [], events: [] });

      await expect(
        readEveryEvent(
          client,
          { days: ["2026-03-01", "2026-03-31"] },
          { signal: AbortSignal.abort(), size: 500 },
        ),
      ).rejects.toMatchObject({ name: "AbortError" });

      expect(api.requests.calendarEvents).toHaveLength(0);
    });

    it("throws when calendarEvents returns no eventPage", async () => {
      stubFetch(
        toReadResponse({
          eventPage: null,
          groupPage: null,
          timezone: "UTC",
          values: [],
        }),
      );

      await expect(
        readEveryEvent(
          client,
          { days: ["2026-03-01", "2026-03-31"] },
          { size: 500 },
        ),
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
      ).toStrictEqual({
        combinator: "AND",
        groups: [nested, SPANNING],
      });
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
