import { beforeEach, describe, expect, it } from "vitest";

import { createTestQueryClient } from "../../../../../testing/api/query-client";
import { serveCalendarApi } from "../../../../../testing/calendar/calendar-api/calendar-api";
import { attributeValue } from "../../../../../testing/calendar/calendar-builders";
import {
  dateRule,
  excludingRule,
  filterRule,
} from "../../../../../testing/event-filters";
import { CATALOG } from "../../../../../testing/metrics/metric-catalog";
import { toDays } from "../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";

import {
  readEvents,
  resolveQueries,
  resolveTreeInputs,
} from "./calendar-reads.utilities";

import type { CalendarSearch } from "../../../query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.types";

const ANCHOR = new Date("2026-03-15T12:00:00.000Z");
const READ = {
  end: new Date("2026-04-01T00:00:00.000Z"),
  start: new Date("2026-03-01T00:00:00.000Z"),
};
const GROUPING = { facets: ["attributes"] };
const CONTEXT = { grouping: GROUPING, visible: READ };

const client = createTestQueryClient();

describe("calendar reads", () => {
  beforeEach(() => {
    client.clear();
  });

  describe(resolveQueries, () => {
    it("reads the filter in both forms, the grouping, and the events' days", () => {
      const queries = resolveQueries(
        { filtering: { rules: [dateRule("2026-03-15")] }, layout: "table" },
        { catalog: CATALOG, read: READ, valuedAttributes: [] },
      );

      expect(queries.effectiveFilter).toStrictEqual([]);
      expect(queries.filter).toBeNull();
      expect(queries.selected.days).toStrictEqual(toDays(READ));
    });

    it("sends every sort, column and filter rule as written, for the API to judge", () => {
      const value = (id: string): ReturnType<typeof attributeValue> =>
        attributeValue({
          count: 1,
          id,
          isSelectable: true,
          isSortable: true,
          name: id,
        });
      const valuedAttributes = [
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
          section: null,
          values: [
            {
              ...value("sign-aries"),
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
          section: null,
          values: [value("hidden_select_leaf")],
        },
      ];
      const search: CalendarSearch = {
        display: [],
        filtering: {
          rules: [
            filterRule("sign", "IS", ["sign-portion-whole-sign"]),
            excludingRule("temporality", "IS", ["temporality-boundary"]),
            filterRule("temporality", "GREATER_THAN", [1]),
            dateRule("2026-03-15"),
          ],
        },
        grouping: { facets: ["sign"] },
        layout: "table",
        selecting: {
          attributes: [
            "name",
            "sign",
            "hidden_select",
            "unknown",
            "event-type",
          ],
        },
        sorting: {
          facets: [
            { field: "sign", order: "ASCENDING" },
            { field: "sign-portion-whole-sign", order: "ASCENDING" },
            { field: "unknown", order: "ASCENDING" },
            { field: "count", order: "DESCENDING" },
            { field: "event-type", order: "ASCENDING" },
          ],
        },
      };

      const queries = resolveQueries(search, {
        catalog: CATALOG,
        read: READ,
        valuedAttributes,
      });
      const inputs = resolveTreeInputs(search, {
        anchor: ANCHOR,
        catalog: CATALOG,
        chosen: { metrics: ["events"], readMetrics: ["events"] },
        filter: queries.filter,
        grouping: queries.grouping,
        valuedAttributes,
      });

      expect(queries.filter).toStrictEqual({
        and: [
          {
            condition: {
              field: "sign",
              operator: "IS",
              values: ["sign-portion-whole-sign"],
            },
          },
          {
            not: {
              condition: {
                field: "temporality",
                operator: "IS",
                values: ["temporality-boundary"],
              },
            },
          },
          {
            condition: {
              field: "temporality",
              operator: "GREATER_THAN",
              values: ["1"],
            },
          },
        ],
      });
      expect(queries.selected.sort).toStrictEqual(search.sorting?.facets);
      expect(queries.selected.select).toStrictEqual({
        attributes: ["sign", "hidden_select", "unknown", "event-type"],
        columns: ["name"],
      });
      expect(inputs.sort).toStrictEqual(search.sorting?.facets);
      expect(inputs.table.columnIds).toStrictEqual(
        search.selecting?.attributes,
      );
      expect(queries.grouping).toStrictEqual(search.grouping);
    });

    it("leaves a metric sort out of the events and groups read, which the client orders by", () => {
      const sort: NonNullable<CalendarSearch["sorting"]>["facets"] = [
        { field: "events", order: "DESCENDING" },
        { field: "unknown_attribute", order: "ASCENDING" },
      ];

      const queries = resolveQueries(
        { layout: "totals", sorting: { facets: sort } },
        { catalog: CATALOG, read: READ, valuedAttributes: [] },
      );
      const inputs = resolveTreeInputs(
        { layout: "totals", sorting: { facets: sort } },
        {
          anchor: ANCHOR,
          catalog: CATALOG,
          chosen: { metrics: ["events"], readMetrics: ["events"] },
          filter: null,
          grouping: GROUPING,
          valuedAttributes: [],
        },
      );

      expect(queries.selected.sort).toStrictEqual([sort[1]]);
      expect(inputs.sort).toStrictEqual([sort[1]]);
    });
  });

  describe(resolveTreeInputs, () => {
    const CHOSEN = { metrics: ["unique-names"], readMetrics: ["unique-names"] };

    it("carries the metrics chosen, and none for a layout that has none", () => {
      const context = {
        anchor: ANCHOR,
        catalog: CATALOG,
        filter: null,
        grouping: GROUPING,
        valuedAttributes: [],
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
        {
          filtering: { rules: [dateRule("2026-03-15", "2026-03-20")] },
          layout: "totals",
        },
        {
          anchor: ANCHOR,
          catalog: CATALOG,
          chosen: CHOSEN,
          filter: null,
          grouping: GROUPING,
          valuedAttributes: [],
        },
      );

      expect(inputs.days).toStrictEqual(["2026-03-15", "2026-03-20"]);
    });
  });

  describe(readEvents, () => {
    const SELECTED = resolveQueries(
      { layout: "calendar-week" },
      { catalog: CATALOG, read: READ, valuedAttributes: [] },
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
          grouping: { facets: [] },
          selected: SELECTED,
        },
      );

      expect(api.requests.calendarEvents).toHaveLength(0);
    });

    it("reads the table's page of events when it has no grouping", async () => {
      const api = serveCalendarApi();
      const read = await readEvents(
        client,
        { layout: "table", pagination: { page: 1, size: 2 } },
        {
          ...CONTEXT,
          grouping: { facets: [] },
          selected: SELECTED,
        },
      );

      expect(read.page).toMatchObject({ page: 1, size: 2 });
      expect(api.requests.calendarEvents).toHaveLength(1);
    });

    it("drops non-selected attributes on an ungrouped table when body is selected and colors are off", async () => {
      const api = serveCalendarApi();
      const tableQueries = resolveQueries(
        {
          display: [],
          filtering: { rules: [dateRule("2026-03-15")] },
          layout: "table",
          selecting: { attributes: ["name", "body"] },
        },
        { catalog: CATALOG, read: READ, valuedAttributes: [] },
      );
      const read = await readEvents(
        client,
        { layout: "table", pagination: { page: 1, size: 10 } },
        {
          selected: tableQueries.selected,
          ...CONTEXT,
          grouping: { facets: [] },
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
            event.attributes.length > 0 &&
            event.attributes.every((attribute) =>
              attribute.path.startsWith("body_"),
            ),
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
