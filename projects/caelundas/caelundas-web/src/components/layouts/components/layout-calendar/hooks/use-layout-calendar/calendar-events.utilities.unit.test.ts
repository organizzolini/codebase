import { beforeEach, describe, expect, it, vi } from "vitest";

import { stubFetch } from "@codebase/testing";

import { createTestQueryClient } from "../../../../../../../testing/api/query-client";
import {
  readCalendarEventsDays,
  serveCalendarApi,
  toReadResponse,
} from "../../../../../../../testing/calendar/calendar-api/calendar-api";
import { createBusyEvents } from "../../../../../../../testing/calendar/calendar-fixture";
import { createEventRecord } from "../../../../../../../testing/calendar/calendar-records";

import {
  keepShownEvents,
  readEveryEvent,
  toSpanningFilter,
  weekEventsOptions,
} from "./calendar-events.utilities";

import type { CalendarEventRecord } from "../../../../../calendar-frame/events-api.types";
import type { QueryFilterNode } from "@codebase/presentation";

const WEEKS: [string, string][] = [["2026-03-01", "2026-03-07"]];
const SPANNING: QueryFilterNode = {
  or: [
    {
      and: ["2026-03-01", "2026-03-07"].map((day) => ({
        condition: {
          field: "date",
          operator: "BETWEEN",
          values: [day, day],
        },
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
    it("reads the first page, then the rest side by side, flat, and resolves with the events of every page", async () => {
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

      const [first, ...rest] = api.requests.calendarEvents.map(
        (request) => request.pagination,
      );

      expect(first).toStrictEqual({ page: 1, size: 500 });
      // Sent together, so either can arrive before the other.
      expect(new Set(rest)).toStrictEqual(
        new Set([
          { page: 2, size: 500 },
          { page: 3, size: 500 },
        ]),
      );
    });
  });

  describe(keepShownEvents, () => {
    it("keeps the events on any of the days, each by the days its own zone gives it", () => {
      const event = (
        id: string,
        start: string,
        end: string,
      ): CalendarEventRecord =>
        createEventRecord({
          end: new Date(end),
          id,
          start: new Date(start),
          timezone: "America/New_York",
        });

      const kept = keepShownEvents(
        [
          // New York is UTC-4 in mid March, so this ends at midnight.
          event("before", "2026-03-10T12:00:00Z", "2026-03-12T04:00:00Z"),
          event("through", "2026-03-01T12:00:00Z", "2026-03-31T12:00:00Z"),
          event("on", "2026-03-12T14:00:00Z", "2026-03-12T15:00:00Z"),
          event("after", "2026-03-14T04:00:00Z", "2026-03-14T12:00:00Z"),
        ],
        ["2026-03-12", "2026-03-13"],
      );

      expect(kept.map(({ id }) => id)).toStrictEqual(["through", "on"]);
    });
  });

  describe(weekEventsOptions, () => {
    it("reads the week's seven days once, however often it is asked for", async () => {
      const api = serveCalendarApi({
        attributes: [],
        events: createBusyEvents("2026-03-12T14:00:00.000Z", 2),
      });
      const week = { filter: undefined, sunday: "2026-03-08" };

      const events = await client.query(weekEventsOptions(client, week));

      await client.query(weekEventsOptions(client, week));

      expect(events).toHaveLength(2);
      expect(
        readCalendarEventsDays(api.requests.calendarEvents[0]?.filtering),
      ).toStrictEqual(["2026-03-08", "2026-03-14"]);
      expect(api.requests.calendarEvents).toHaveLength(1);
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
      expect(toSpanningFilter(WEEKS)).toStrictEqual(SPANNING);
    });

    it("writes a span of one day as one rule", () => {
      const spanning = toSpanningFilter([["2026-03-04", "2026-03-04"]]);

      expect(JSON.stringify(spanning).match(/BETWEEN/gu)).toHaveLength(1);
    });
  });
});
