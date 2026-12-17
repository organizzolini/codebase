import { describe, expect, it } from "vitest";

import { serveCalendarApi } from "../../../../../../../../testing/calendar/calendar-api";
import { createBusyEvents } from "../../../../../../../../testing/calendar/calendar-fixture";

import { readEveryEvent, toSpanningFilter } from "./calendar-events.utilities";

import type { EventFilterGroupInput } from "../../../../../../../graphql/generated/operations";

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
      expect(
        api.requests.eventPages.map((request) => request.page),
      ).toStrictEqual([
        { flat: true, limit: 500, page: 1 },
        { flat: true, limit: 500, page: 2 },
        { flat: true, limit: 500, page: 3 },
      ]);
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
