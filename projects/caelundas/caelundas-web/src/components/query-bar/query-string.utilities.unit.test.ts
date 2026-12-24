import { describe, expect, it } from "vitest";

import { facet, facetValue } from "../../../testing/calendar/calendar-builders";
import { CATALOG } from "../../../testing/metrics/metric-catalog";

import { createEventGroupFields } from "./hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";
import { METRIC_SORT_PATTERN, sortSchema } from "./query-string.constants";
import {
  defaultPage,
  defaultDisplay,
  defaultSelect,
  defaultSort,
  readDisplay,
  readSelectedColumns,
  readSelectedMetrics,
  restrictSortKeys,
  toCalendarQuery,
  toColumnsSearch,
  toQueryString,
} from "./query-string.utilities";

import type { CalendarSearch } from "./hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.types";
import type { LayoutName } from "./hooks/use-layout-parameters/layout-names.types";
import type { QueryState } from "@codebase/presentation";

const FIELDS = createEventGroupFields([
  facet({
    id: "body",
    name: "Body",
    values: [
      facetValue({
        count: 1,
        depth: 1,
        id: "planet",
        name: "Planet",
        path: "planet",
      }),
      facetValue({
        count: 1,
        depth: 2,
        id: "venus",
        name: "Venus",
        path: "planet_venus",
      }),
    ],
  }),
  facet({ id: "zodiac", name: "Zodiac" }),
]);
const CONTEXT = { fields: FIELDS, metricCatalog: CATALOG };

function read(search: CalendarSearch, layout: LayoutName): QueryState {
  return toCalendarQuery(search, { ...CONTEXT, layout }).state;
}

/** The link after the strips select something else over it. */
function select(
  previous: CalendarSearch,
  layout: LayoutName,
  attributes: readonly string[],
): CalendarSearch {
  return toQueryString(
    { state: { ...read(previous, layout), selecting: { attributes } } },
    { ...CONTEXT, layout, previous },
  );
}

describe("query string", () => {
  describe("sort schema", () => {
    it("reads levels spelled as the API takes them", () => {
      const levels = [{ field: "sign", order: "DESCENDING" }];

      expect(sortSchema.parse(levels)).toStrictEqual(levels);
    });

    it.each([
      [[{ direction: "asc", key: "name" }]],
      [[{ field: "name", order: "asc" }]],
      [[{ field: "", order: "ASCENDING" }]],
      [[{ field: "name", order: "ASCENDING", tag: "sign" }]],
      [{ field: "name", order: "ASCENDING" }],
    ])("refuses %j", (value) => {
      expect(sortSchema.safeParse(value).success).toBe(false);
    });
  });

  describe(toCalendarQuery, () => {
    it("reads the sort and the folded strips into the state", () => {
      expect(
        toCalendarQuery(
          {
            fold: ["sort" as const],
            sort: [{ field: "name", order: "ASCENDING" }],
          },
          { ...CONTEXT, layout: "timeline" },
        ).state,
      ).toStrictEqual({
        display: ["colors"],
        folded: ["sort"],
        layout: "timeline",
        sorting: { levels: [{ field: "name", order: "ASCENDING" }] },
      });
    });

    it("names no sort for a link that names none", () => {
      expect(read({}, "timeline")).toStrictEqual({
        display: ["colors"],
        layout: "timeline",
        viewing: { view: "all-events" },
      });
    });
  });

  describe(toQueryString, () => {
    it.each([
      [{}],
      [{ sort: [{ field: "count", order: "DESCENDING" as const }] }],
      [
        {
          fold: ["select" as const, "sort" as const],
          sort: [
            { field: "group", order: "ASCENDING" as const },
            { field: "name", order: "ASCENDING" as const },
          ],
        },
      ],
    ])("writes %j back as it was read", (search) => {
      const query = { state: read(search, "table") };

      expect(
        toQueryString(query, {
          ...CONTEXT,
          layout: "table",
          previous: search,
        }),
      ).toStrictEqual({
        display: undefined,
        filter: undefined,
        fold: undefined,
        group: undefined,
        page: undefined,
        sort: undefined,
        ...search,
      });
    });

    it("leaves out the default sort, keeping the page", () => {
      const state = {
        ...read({}, "table"),
        sorting: { levels: defaultSort() },
      };
      const context = {
        ...CONTEXT,
        layout: "table" as const,
        previous: { page: 2 },
      };

      expect(toQueryString({ state }, context)).toStrictEqual({
        display: undefined,
        filter: undefined,
        fold: undefined,
        group: undefined,
        page: 2,
        sort: undefined,
      });
    });

    it("returns to the first page when the sort changes", () => {
      const state = {
        display: ["colors"],
        layout: "table",
        sorting: { levels: [{ field: "name", order: "ASCENDING" as const }] },
      };

      const context = {
        ...CONTEXT,
        layout: "table" as const,
        previous: { page: 2 },
      };

      expect(toQueryString({ state }, context).page).toBeUndefined();
    });
  });

  describe("grouping", () => {
    const groups = createEventGroupFields([
      facet({
        id: "body",
        name: "Body",
        values: [
          facetValue({
            count: 1,
            depth: 1,
            id: "planet",
            name: "Planet",
            path: "planet",
          }),
        ],
      }),
      facet({
        id: "sign",
        name: "Sign",
        values: [
          facetValue({
            count: 1,
            depth: 1,
            id: "planet",
            name: "Planet",
            path: "planet",
          }),
        ],
      }),
    ]);
    const context = {
      fields: groups,
      layout: "table" as const,
      metricCatalog: CATALOG,
    };
    const lists = (
      group: NonNullable<CalendarSearch["group"]>,
    ): QueryState["grouping"] =>
      toCalendarQuery({ group }, context).state.grouping;

    it("reads a tag's key under the first root holding it, and the rest as written", () => {
      expect(
        lists([["planet", "body"], ["during_month"], ["nothing"]]),
      ).toStrictEqual({
        lists: [["body/planet", "body"], ["during_month"], ["nothing"]],
      });
    });

    it("writes each reference back as its key, once in a level", () => {
      const state = {
        display: ["colors"],
        grouping: {
          lists: [["body/planet", "sign/planet"], ["sign/planet"]],
        },
        layout: "table",
      };

      expect(
        toQueryString({ state }, { ...context, previous: {} }).group,
      ).toStrictEqual([["planet"], ["planet"]]);
    });

    it("writes a link back as it was read", () => {
      const group = [["sign", "planet"], ["during_month"]];
      const next = toQueryString(toCalendarQuery({ group }, context), {
        ...context,
        previous: { group, page: 2 },
      });

      expect(next.group).toStrictEqual(group);
      expect(next.page).toBe(2);
    });
  });

  describe("display", () => {
    /** The link's display after the strip hands over one. */
    function write(
      previous: CalendarSearch,
      layout: LayoutName,
      display: readonly string[],
    ): CalendarSearch["display"] {
      return toQueryString(
        { state: { ...read(previous, layout), display } },
        { ...CONTEXT, layout, previous },
      ).display;
    }

    it("stands for colors where the link names none", () => {
      expect(defaultDisplay()).toStrictEqual(["colors"]);
      expect(read({}, "table").display).toStrictEqual(["colors"]);
      expect(read({ display: [] }, "table").display).toStrictEqual([]);
    });

    it.each([
      ["colors", "table"],
      ["compare", "charts"],
      ["emojis", "skyfield"],
      ["all-day-contracted", "calendar-month"],
      ["all-day-expanded", "calendar-week"],
    ] as const)("writes %s back as it was read", (slug, layout) => {
      const previous: CalendarSearch = { display: [slug] };
      const shown = read(previous, layout).display;

      expect(shown).toStrictEqual([slug]);
      expect(write({ display: [] }, layout, [slug])).toStrictEqual(
        slug === "colors" ? undefined : [slug],
      );
    });

    it("writes colors off as the list without it, all off as an empty one", () => {
      expect(write({}, "table", [])).toStrictEqual([]);
      expect(
        write({ display: ["colors", "emojis"] }, "table", ["emojis"]),
      ).toStrictEqual(["emojis"]);
    });

    it("offers a layout only its own, keeping what another reads", () => {
      const previous: CalendarSearch = {
        display: ["colors", "compare", "all-day-expanded"],
      };

      expect(read(previous, "table").display).toStrictEqual(["colors"]);
      expect(read(previous, "skyfield").display).toStrictEqual([]);
      expect(write(previous, "skyfield", ["emojis"])).toStrictEqual([
        "colors",
        "compare",
        "all-day-expanded",
        "emojis",
      ]);
    });

    it("clears one all-day state for the other", () => {
      const previous: CalendarSearch = {
        display: ["colors", "all-day-contracted"],
      };

      expect(
        write(previous, "calendar-week", [
          "colors",
          "all-day-contracted",
          "all-day-expanded",
        ]),
      ).toStrictEqual(["colors", "all-day-expanded"]);
    });

    it("ticks no comparison while grouped by dates, the link keeping it", () => {
      const previous: CalendarSearch = {
        display: ["colors", "compare"],
        group: [["month"]],
      };

      expect(read(previous, "charts").display).toStrictEqual(["colors"]);
      expect(write(previous, "charts", ["colors", "emojis"])).toStrictEqual([
        "compare",
        "colors",
        "emojis",
      ]);
    });

    it("reads what the page draws", () => {
      expect(readDisplay()).toStrictEqual({
        allDayMode: undefined,
        colors: true,
        compare: false,
        symbols: "glyphs",
      });
      expect(
        readDisplay(["emojis", "compare", "all-day-expanded"]),
      ).toStrictEqual({
        allDayMode: "expanded",
        colors: false,
        compare: true,
        symbols: "emojis",
      });
    });
  });

  describe("selection", () => {
    const BOTH = ["sign", "name", "events", "total-duration"];

    it("is read by kind from one list, the table's and the Charts' own", () => {
      expect(
        read({ select: BOTH }, "table").selecting?.attributes,
      ).toStrictEqual(["sign", "name"]);
      expect(
        read({ select: BOTH }, "charts").selecting?.attributes,
      ).toStrictEqual(["events", "duration"]);
      expect(
        read({ select: BOTH }, "calendar-month").selecting,
      ).toBeUndefined();
    });

    it("splits the duration column from the duration metric", () => {
      expect(readSelectedColumns(["duration"])).toStrictEqual(["duration"]);
      expect(readSelectedMetrics(["duration"])).toBeUndefined();
      expect(readSelectedMetrics(["total-duration"])).toStrictEqual([
        "duration",
      ]);
    });

    it("stands for a layout's defaults where the list names none of its kind", () => {
      expect(
        read({ select: ["events"] }, "table").selecting?.attributes,
      ).toStrictEqual(["name", "start", "end"]);
      expect(
        read({ select: ["sign"] }, "charts").selecting?.attributes,
      ).toStrictEqual(CATALOG.defaults.charts);
      expect(defaultSelect("table", CATALOG)).toStrictEqual([
        "name",
        "start",
        "end",
      ]);
      expect(defaultSelect("totals", CATALOG)).toStrictEqual(
        CATALOG.defaults.totals,
      );
    });

    it("keeps the metrics through a column change, and the columns through a metric one", () => {
      const columns = select({ select: BOTH }, "table", [
        "sign",
        "name",
        "end",
      ]);

      expect(columns.select).toStrictEqual([
        "sign",
        "name",
        "end",
        "events",
        "total-duration",
      ]);

      const metrics = select(columns, "charts", ["duration", "unique-names"]);

      expect(metrics.select).toStrictEqual([
        "sign",
        "name",
        "end",
        "total-duration",
        "unique-names",
      ]);
    });

    it("keeps the order a table head gave through a strip's tick", () => {
      const moved = toColumnsSearch({}, ["end", "planet", "name"], FIELDS);
      const ticked = select(moved, "table", [
        "end",
        "planet",
        "name",
        "duration",
      ]);

      expect(ticked.select).toStrictEqual([
        "end",
        "planet",
        "name",
        "duration",
      ]);
    });

    it("writes the columns and tags in the strip's one order", () => {
      const previous = { select: ["name", "planet", "end"] };

      expect(
        select(previous, "table", ["planet", "end", "name"]).select,
      ).toStrictEqual(["planet", "end", "name"]);
      expect(
        select(previous, "table", ["name", "start", "end"]).select,
      ).toBeUndefined();
    });

    it("names none of a kind that is back at its default, or emptied", () => {
      expect(
        select({ select: ["name", "events"] }, "table", []).select,
      ).toStrictEqual(["events"]);
      expect(
        select({ select: ["events"] }, "charts", []).select,
      ).toBeUndefined();
    });

    it("drops a hidden column's sort and returns to the first page", () => {
      const sort: NonNullable<CalendarSearch["sort"]> = [
        { field: "name", order: "ASCENDING" },
        { field: "duration", order: "DESCENDING" },
      ];
      const next = select({ page: 3, sort }, "table", ["name", "start"]);

      expect(next.page).toBeUndefined();
      expect(next.sort).toStrictEqual(sort.slice(0, 1));
    });

    it("keeps the page through a metric change", () => {
      const next = select({ page: 2 }, "charts", ["events"]);

      expect(next.page).toBe(2);
    });
  });

  describe("sorts of hidden columns", () => {
    const sortsLeft = (
      fields: readonly string[],
      columns: readonly string[],
    ): string[] | undefined =>
      toColumnsSearch(
        {
          sort: fields.map((field) => ({
            field,
            order: "ASCENDING" as const,
          })),
        },
        columns,
        FIELDS,
      ).sort?.map((level) => level.field);

    it("takes the sorts of an unselected column away, whichever it is", () => {
      const sorts = ["name", "duration", "start"];

      expect(sortsLeft(sorts, ["name"])).toStrictEqual(["name"]);
      expect(sortsLeft(sorts, ["duration"])).toStrictEqual(["duration"]);
      expect(sortsLeft(["start"], ["name"])).toBeUndefined();
    });

    it("keeps Tags, Event count and metrics, which depend on no column", () => {
      const sorts = ["group", "count", "progressive-events"];

      expect(sortsLeft(sorts, ["name"])).toStrictEqual(sorts);
    });

    it("takes a tag sort away with its root's column, and keeps it with the root or the tag", () => {
      const sorts = ["body", "planet"];

      expect(sortsLeft(sorts, ["name"])).toBeUndefined();
      expect(sortsLeft(sorts, ["body"])).toStrictEqual(sorts);
      expect(sortsLeft(sorts, ["planet"])).toStrictEqual(sorts);
      expect(sortsLeft(sorts, ["zodiac"])).toBeUndefined();
    });

    it("offers Tags and Event count always, the rest with their column", () => {
      expect(restrictSortKeys([])).toStrictEqual(["group", "count"]);
      expect(restrictSortKeys(["duration", "start"])).toStrictEqual([
        "group",
        "count",
        "duration",
        "start",
      ]);
    });
  });

  describe("metric sort pattern", () => {
    it("takes a metric's slug, and no tag key or other sort", () => {
      for (const field of ["events", "first-start", "unique-names"]) {
        expect(METRIC_SORT_PATTERN.test(field)).toBe(true);
      }

      for (const field of ["group", "duration", "sign_zodiac_aries"]) {
        expect(METRIC_SORT_PATTERN.test(field)).toBe(false);
      }
    });
  });
});

describe(defaultPage, () => {
  it("is the first page of a hundred rows", () => {
    expect(defaultPage()).toStrictEqual({ page: 1, size: 100 });
  });
});
