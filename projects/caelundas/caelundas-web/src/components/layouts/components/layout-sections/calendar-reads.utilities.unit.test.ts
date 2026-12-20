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
        { facets: [], read: READ },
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

    it("populates previews on Charts only, containing only groupable parent tags from facets", () => {
      const value = (
        id: string,
        path: string,
        isGroupable = true,
      ): {
        alsoUnder: string[];
        count: number;
        depth: number;
        icon: null;
        id: string;
        isDefaultGroup: boolean;
        isFilterable: boolean;
        isGroupable: boolean;
        isSelectable: boolean;
        isSortable: boolean;
        name: string;
        note: null;
        path: string;
      } => ({
        alsoUnder: [],
        count: 1,
        depth: path.split(" / ").length,
        icon: null,
        id,
        isDefaultGroup: false,
        isFilterable: true,
        isGroupable,
        isSelectable: true,
        isSortable: true,
        name: id,
        note: null,
        path,
      });
      const facets = [
        {
          icon: null,
          id: "aspect",
          isDefaultGroup: true,
          isDerived: false,
          isFilterable: true,
          isGroupable: true,
          isSelectable: true,
          isSortable: true,
          name: "Aspect",
          note: null,
          values: [
            value("aspect_simple", "Simple", true),
            value("aspect_simple_major", "Simple / Major", false),
            value(
              "aspect_harmonic_conjunct",
              "Simple / Major / Conjunct",
              true,
            ),
            value("aspect_compound", "Compound", true),
            value("aspect_compound_trine", "Compound / Trine", true),
          ],
        },
        {
          icon: null,
          id: "hidden",
          isDefaultGroup: false,
          isDerived: false,
          isFilterable: true,
          isGroupable: false,
          isSelectable: true,
          isSortable: true,
          name: "Hidden",
          note: null,
          values: [value("hidden_child", "Child", true)],
        },
        {
          icon: null,
          id: "empty_root",
          isDefaultGroup: false,
          isDerived: false,
          isFilterable: true,
          isGroupable: true,
          isSelectable: true,
          isSortable: true,
          name: "Empty",
          note: null,
          values: [],
        },
        {
          icon: null,
          id: "year",
          isDefaultGroup: false,
          isDerived: true,
          isFilterable: true,
          isGroupable: true,
          isSelectable: true,
          isSortable: true,
          name: "Year",
          note: null,
          values: [value("year_2026", "2026", true)],
        },
      ];
      const context = {
        anchor: ANCHOR,
        chosen: CHOSEN,
        facets,
        filter: null,
        grouping: GROUPING,
      };

      expect(
        resolveTreeInputs({ layout: "charts" }, context).previews,
      ).toStrictEqual(["aspect", "aspect_compound"]);
      expect(
        resolveTreeInputs({ layout: "totals" }, context).previews,
      ).toBeUndefined();
      expect(
        resolveTreeInputs({ layout: "table" }, context).groupableParents,
      ).toStrictEqual(["aspect", "aspect_compound"]);
      expect(
        resolveTreeInputs(
          { layout: "table" },
          { ...context, grouping: [{ field: "year" }] },
        ).groupableParents,
      ).toBeUndefined();
    });
  });

  describe(readEvents, () => {
    const SELECTED = resolveQueries(
      { layout: "week" },
      { facets: [], read: READ },
    ).selected;

    it.each(["table", "timeline", "charts", "totals"] as const)(
      "reads no events for a grouped or metric %s",
      async (layout) => {
        const api = serveCalendarApi();
        const search: CalendarSearch = { layout };

        await expect(
          readEvents(search, SELECTED, CONTEXT),
        ).resolves.toStrictEqual({ events: [], page: null, spanning: [] });
        expect(api.requests.calendarEvents).toHaveLength(0);
      },
    );

    it("reads no events for a metric layout without a grouping either", async () => {
      const api = serveCalendarApi();

      await readEvents({ layout: "totals" }, SELECTED, {
        ...CONTEXT,
        grouping: [],
      });

      expect(api.requests.calendarEvents).toHaveLength(0);
    });

    it("reads the table's page of events when it has no grouping", async () => {
      const api = serveCalendarApi();
      const read = await readEvents({ layout: "table", limit: 2 }, SELECTED, {
        ...CONTEXT,
        grouping: [],
      });

      expect(read.page).toMatchObject({ limit: 2, page: 1 });
      expect(api.requests.calendarEvents).toHaveLength(1);
    });

    it("drops non-selected tags on an ungrouped table when tag:body is selected and colors are off", async () => {
      const api = serveCalendarApi();
      const tableQueries = resolveQueries(
        {
          layout: "table",
          "layout.colors": false,
          "layout.date": "2026-03-15",
          "select.columns": ["name", "tag:body"],
        },
        { facets: [], read: READ },
      );
      const read = await readEvents(
        { layout: "table", limit: 10 },
        tableQueries.selected,
        { ...CONTEXT, grouping: [] },
      );

      expect(api.requests.calendarEvents[0]?.selection).toStrictEqual([
        { column: "name" },
        { tag: "body" },
      ]);
      expect(read.events.length).toBeGreaterThan(0);
      expect(
        read.events.every(
          (event) =>
            event.tags.length > 0 &&
            event.tags.every((tag) => tag.path.startsWith("Body / ")),
        ),
      ).toBe(true);
    });

    it("reads every event of a week, which draws them whole", async () => {
      serveCalendarApi();

      const read = await readEvents({ layout: "week" }, SELECTED, CONTEXT);

      expect(read.events.length).toBeGreaterThan(0);
      expect(read.page).toBeNull();
    });
  });
});
