import { describe, expect, it } from "vitest";

import { serveCalendarApi } from "../../../../../testing/calendar/calendar-api/calendar-api";
import { toDays } from "../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";

import {
  readEvents,
  resolveQueries,
  resolveTreeInputs,
} from "./calendar-reads.utilities";

import type { CalendarSearch } from "../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.types";

const ANCHOR = new Date("2026-03-15T12:00:00.000Z");
const READ = {
  end: new Date("2026-04-01T00:00:00.000Z"),
  start: new Date("2026-03-01T00:00:00.000Z"),
};
const GROUPING = [{ field: "tag:*" }];
const CONTEXT = { anchor: ANCHOR, grouping: GROUPING, visible: READ };

describe("calendar reads", () => {
  describe(resolveQueries, () => {
    it("reads the filter in both forms, the grouping, and the events' days", () => {
      const queries = resolveQueries(
        { layout: "table", "layout.date": "2026-03-15" },
        { defaultFilter: undefined, facets: [], read: READ },
      );

      expect(queries.effectiveFilter).toBeUndefined();
      expect(queries.filter).toBeNull();
      expect(queries.selected.days).toStrictEqual(toDays(READ));
    });
  });

  describe(resolveTreeInputs, () => {
    const CHOSEN = { metrics: ["unique-names"], readMetrics: ["unique-names"] };

    it("carries the metrics chosen, and none for a layout that has none", () => {
      const context = {
        anchor: ANCHOR,
        facets: [],
        filter: null,
        grouping: GROUPING,
      };

      expect(
        resolveTreeInputs({ layout: "totals" }, { ...context, chosen: CHOSEN })
          .chosen,
      ).toBe(CHOSEN);
      expect(
        resolveTreeInputs({ layout: "table" }, { ...context, chosen: null })
          .chosen,
      ).toBeNull();
    });

    it("reads the days from the anchor through the last day the link names", () => {
      const inputs = resolveTreeInputs(
        { layout: "totals", "layout.end": "2026-03-20" },
        {
          anchor: ANCHOR,
          chosen: CHOSEN,
          facets: [],
          filter: null,
          grouping: GROUPING,
        },
      );

      expect(inputs.days).toStrictEqual(["2026-03-15", "2026-03-20"]);
    });
  });

  describe(readEvents, () => {
    const SELECTED = resolveQueries(
      { layout: "week" },
      { defaultFilter: undefined, facets: [], read: READ },
    ).selected;

    it.each(["table", "timeline", "charts", "totals"] as const)(
      "reads no events for a grouped or metric %s",
      async (layout) => {
        const api = serveCalendarApi();
        const search: CalendarSearch = { layout };

        await expect(
          readEvents(search, SELECTED, CONTEXT),
        ).resolves.toStrictEqual({ events: [], page: null, spanning: [] });
        expect(api.requests.eventPages).toHaveLength(0);
      },
    );

    it("reads no events for a metric layout without a grouping either", async () => {
      const api = serveCalendarApi();

      await readEvents({ layout: "totals" }, SELECTED, {
        ...CONTEXT,
        grouping: [],
      });

      expect(api.requests.eventPages).toHaveLength(0);
    });

    it("reads the table's page of events when it has no grouping", async () => {
      const api = serveCalendarApi();
      const read = await readEvents({ layout: "table", limit: 2 }, SELECTED, {
        ...CONTEXT,
        grouping: [],
      });

      expect(read.page).toMatchObject({ limit: 2, page: 1 });
      expect(api.requests.eventPages).toHaveLength(1);
    });

    it("reads every event of a week, which draws them whole", async () => {
      serveCalendarApi();

      const read = await readEvents({ layout: "week" }, SELECTED, CONTEXT);

      expect(read.events.length).toBeGreaterThan(0);
      expect(read.page).toBeNull();
    });
  });
});
