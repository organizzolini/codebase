import { describe, expect, it } from "vitest";

import { serveCalendarApi } from "../../../../../../../../testing/calendar/calendar-api";
import { toDays } from "../data-days/calendar-days.utilities";

import {
  readEvents,
  resolveQueries,
  resolveTreeInputs,
} from "./calendar-reads.utilities";

import type { CalendarSearch } from "../data-search/calendar-search.types";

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
    it("reads no catalog for a layout that is not a metric one", async () => {
      const api = serveCalendarApi();
      const { inputs, metrics } = await resolveTreeInputs(
        { layout: "table", "layout.date": "2026-03-15" },
        { anchor: ANCHOR, facets: [], filter: null, grouping: GROUPING },
      );

      expect(inputs.chosen).toBeNull();
      expect(api.requests.catalog).toBe(0);
      await expect(metrics).resolves.toBeNull();
    });

    it("waits for the catalog on a metric layout, and names the metrics it reads", async () => {
      const api = serveCalendarApi();
      const { inputs } = await resolveTreeInputs(
        { layout: "totals", "select.metrics": ["unique-names"] },
        { anchor: ANCHOR, facets: [], filter: null, grouping: GROUPING },
      );

      expect(inputs.chosen?.readMetrics).toStrictEqual(["unique-names"]);
      expect(api.requests.catalog).toBe(1);
    });

    it("rejects when the catalog could not be read", async () => {
      serveCalendarApi({ catalogError: "The catalog is down" });

      await expect(
        resolveTreeInputs(
          { layout: "charts" },
          { anchor: ANCHOR, facets: [], filter: null, grouping: GROUPING },
        ),
      ).rejects.toThrow("The catalog is down");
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

  describe("the numbers of the metrics", () => {
    it("reads those chosen over the days of the link, beside the tree's inputs", async () => {
      const api = serveCalendarApi();
      const { metrics } = await resolveTreeInputs(
        {
          layout: "totals",
          "layout.end": "2026-03-20",
          "select.metrics": ["unique-names"],
        },
        { anchor: ANCHOR, facets: [], filter: null, grouping: GROUPING },
      );
      const loaded = await metrics;

      expect(loaded?.days).toStrictEqual(["2026-03-15", "2026-03-20"]);
      expect(api.requests.metrics).toHaveLength(1);
    });
  });
});
