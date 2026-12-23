import { beforeEach, describe, expect, it } from "vitest";

import { createTestQueryClient } from "../../../../../testing/api/query-client";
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
const CONTEXT = { grouping: GROUPING, visible: READ };

const client = createTestQueryClient();

describe("calendar reads", () => {
  beforeEach(() => {
    client.clear();
  });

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

    it("reconciles absent filter roots, sort tags, and selected columns against loaded facets while keeping known tags", () => {
      const value = (
        id: string,
        path: string,
      ): {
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
        names: string[];
        note: null;
        parents: string[];
        path: string;
      } => ({
        count: 1,
        depth: path.split("_").length,
        icon: null,
        id,
        isDefaultGroup: false,
        isFilterable: true,
        isGroupable: true,
        isSelectable: true,
        isSortable: true,
        name: id,
        names: [id],
        note: null,
        parents: [],
        path,
      });
      const facets = [
        {
          icon: null,
          id: "sign",
          isDefaultGroup: true,
          isDerived: false,
          isFilterable: false,
          isGroupable: true,
          isSelectable: true,
          isSortable: true,
          name: "Sign",
          note: null,
          values: [
            {
              ...value("sign_transit_full", "transit_full"),
              isSortable: false,
            },
          ],
        },
        {
          icon: null,
          id: "hidden_select",
          isDefaultGroup: false,
          isDerived: false,
          isFilterable: true,
          isGroupable: true,
          isSelectable: false,
          isSortable: true,
          name: "Hidden Select",
          note: null,
          values: [value("hidden_select_leaf", "leaf")],
        },
      ];
      const search: CalendarSearch = {
        filter: {
          combinator: "and",
          id: "root",
          rules: [
            {
              id: "r1",
              operator: "is_any_of",
              path: ["tag:sign"],
              type: "rule",
              value: ["sign_transit_full"],
            },
            {
              id: "r2",
              operator: "is_none_of",
              path: ["tag:temporality"],
              type: "rule",
              value: ["temporality_perfective_boundary"],
            },
            {
              id: "r3",
              operator: "gt",
              path: ["tag:temporality"],
              type: "rule",
              value: 1,
            },
          ],
          type: "group",
        },
        layout: "table",
        "layout.colors": false,
        "layout.date": "2026-03-15",
        "select.columns": [
          "name",
          "tag:sign",
          "tag:hidden_select",
          "tag:unknown",
        ],
        sort: [
          { direction: "asc", key: "tag", tag: "tag:sign" },
          { direction: "asc", key: "tag", tag: "sign_transit_full" },
          { direction: "asc", key: "tag", tag: "tag:unknown" },
          { direction: "desc", key: "count" },
        ],
      };

      const queries = resolveQueries(search, { facets, read: READ });
      const inputs = resolveTreeInputs(search, {
        anchor: ANCHOR,
        chosen: { metrics: ["events"], readMetrics: ["events"] },
        facets,
        filter: queries.filter,
        grouping: queries.grouping,
      });

      expect(queries.filter).toStrictEqual({
        combinator: "AND",
        rules: [
          {
            filterOperator: "IS_ANY_OF",
            path: ["tag:sign"],
            values: ["sign_transit_full"],
          },
          {
            filterOperator: "IS_NONE_OF",
            path: [],
            values: ["temporality_perfective_boundary"],
          },
          {
            filterOperator: "IS_ANY_OF",
            path: [],
            values: ["temporality"],
          },
        ],
      });
      expect(queries.selected.sort).toStrictEqual([
        { sortDirection: "ASC", sortKey: "TAG", tag: "tag:sign" },
        { sortDirection: "DESC", sortKey: "COUNT" },
      ]);
      expect(queries.selected.select).toStrictEqual({
        columns: ["name"],
        tags: ["tag:sign"],
      });
      expect(inputs.sort).toStrictEqual([
        { sortDirection: "ASC", sortKey: "TAG", tag: "tag:sign" },
        { sortDirection: "DESC", sortKey: "COUNT" },
      ]);
      expect(inputs.table.columnIds).toStrictEqual(["name", "tag:sign"]);
    });

    it("drops unknown metric sorts from tree inputs when a metric catalog is chosen", () => {
      const inputs = resolveTreeInputs(
        {
          layout: "totals",
          sort: [
            { direction: "desc", key: "metric", metric: "events" },
            { direction: "asc", key: "metric", metric: "removed-metric" },
          ],
        },
        {
          anchor: ANCHOR,
          chosen: { metrics: ["events"], readMetrics: ["events"] },
          facets: [],
          filter: null,
          grouping: GROUPING,
        },
      );

      expect(inputs.sort).toStrictEqual([
        { metric: "events", sortDirection: "DESC", sortKey: "METRIC" },
      ]);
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
        names: string[];
        note: null;
        parents: string[];
        path: string;
      } => ({
        count: 1,
        depth: path.split("_").length,
        icon: null,
        id,
        isDefaultGroup: false,
        isFilterable: true,
        isGroupable,
        isSelectable: true,
        isSortable: true,
        name: id,
        names: [id],
        note: null,
        parents: [],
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
            value("aspect_simple", "simple", true),
            value("aspect_simple_major", "simple_major", false),
            value("aspect_harmonic_conjunct", "simple_major_conjunct", true),
            value("aspect_compound", "compound", true),
            value("aspect_compound_trine", "compound_trine", true),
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
          values: [value("hidden_child", "child", true)],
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
      { layout: "calendar-week" },
      { facets: [], read: READ },
    ).selected;

    it.each([
      "table",
      "calendar-month",
      "timeline",
      "charts",
      "totals",
    ] as const)(
      "reads no events for a grouped month, table, timeline or metric layout like %s",
      async (layout) => {
        const api = serveCalendarApi();
        const search: CalendarSearch = { layout };

        await expect(
          readEvents(client, search, { ...CONTEXT, selected: SELECTED }),
        ).resolves.toStrictEqual({
          events: [],
          page: null,
        });
        expect(api.requests.calendarEvents).toHaveLength(0);
      },
    );

    it("reads no events for a metric layout without a grouping either", async () => {
      const api = serveCalendarApi();

      await readEvents(
        client,
        { layout: "totals" },
        {
          ...CONTEXT,
          grouping: [],
          selected: SELECTED,
        },
      );

      expect(api.requests.calendarEvents).toHaveLength(0);
    });

    it("reads the table's page of events when it has no grouping", async () => {
      const api = serveCalendarApi();
      const read = await readEvents(
        client,
        { layout: "table", limit: 2 },
        {
          ...CONTEXT,
          grouping: [],
          selected: SELECTED,
        },
      );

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
        client,
        { layout: "table", limit: 10 },
        {
          selected: tableQueries.selected,
          ...CONTEXT,
          grouping: [],
        },
      );

      expect(api.requests.calendarEvents[0]?.selection).toStrictEqual([
        "name",
        "body",
      ]);
      expect(read.events.length).toBeGreaterThan(0);
      expect(
        read.events.every(
          (event) =>
            event.tags.length > 0 &&
            event.tags.every((tag) => tag.path.startsWith("body_")),
        ),
      ).toBe(true);
    });

    it("reads every event of a week, which draws them whole", async () => {
      serveCalendarApi();

      const read = await readEvents(
        client,
        { layout: "calendar-week" },
        { ...CONTEXT, selected: SELECTED },
      );

      expect(read.events.length).toBeGreaterThan(0);
      expect(read.page).toBeNull();
    });
  });
});
