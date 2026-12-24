import { beforeAll, describe, expect, it } from "vitest";

import { createTestQueryClient } from "../../../testing/api/query-client";
import { serveCalendarApi } from "../../../testing/calendar/calendar-api/calendar-api";
import { facet, facetValue } from "../../../testing/calendar/calendar-builders";
import { CATALOG } from "../../../testing/metrics/metric-catalog";
import { findFacets } from "../calendar-frame/events-api.utilities";

import { toColumnsSearch } from "./components/select-strip/select-strip.utilities";
import { createEventGroupFields } from "./hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";
import { METRIC_SORT_PATTERN, sortSchema } from "./query-string.constants";
import {
  defaultDisplay,
  defaultGroup,
  defaultPage,
  defaultSelect,
  defaultSort,
  isDefaultGroup,
  readDisplay,
  readSelectedColumns,
  readSelectedMetrics,
  toCalendarQuery,
  toQueryString,
} from "./query-string.utilities";

import type { EventGroupField } from "./hooks/use-group-query/event-groups.types";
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
  return toCalendarQuery(search, { ...CONTEXT, layout });
}

/** The link after the strips select something else over it. */
function select(
  previous: CalendarSearch,
  layout: LayoutName,
  attributes: readonly string[],
): CalendarSearch {
  return toQueryString(
    { ...read(previous, layout), selecting: { attributes } },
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
        ),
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
      const query = read(search, "table");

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

      expect(toQueryString(state, context)).toStrictEqual({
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

      expect(toQueryString(state, context).page).toBeUndefined();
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
    ): QueryState["grouping"] => toCalendarQuery({ group }, context).grouping;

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
        toQueryString(state, { ...context, previous: {} }).group,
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
        { ...read(previous, layout), display },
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

  describe("default grouping", () => {
    let fields: EventGroupField[] = [];

    beforeAll(async () => {
      serveCalendarApi();
      fields = createEventGroupFields(
        await findFacets(createTestQueryClient()),
      );
    });

    describe(defaultGroup, () => {
      it("opens on the tag roots, then each depth of tags beneath them", () => {
        const grouping = defaultGroup(fields);
        const roots = fields
          .filter((field) => !field.isDerived)
          .map((field) => field.id);

        expect(roots.length).toBeGreaterThan(1);
        expect(grouping).toHaveLength(4);
        expect(grouping[0]).toStrictEqual(roots);
        expect(grouping[2]).toStrictEqual([
          "aspect_simple_major",
          "planetary_direction_retrograde",
        ]);
      });

      it("is no grouping when the data has no tag root", () => {
        expect(defaultGroup([])).toStrictEqual([]);
      });

      it("excludes non-groupable roots and values, deduplicates multi-parent tags, and omits empty depths", () => {
        const customFields = createEventGroupFields([
          facet({
            id: "hidden",
            isGroupable: false,
            name: "Hidden",
            values: [
              facetValue({
                count: 1,
                depth: 1,
                id: "hidden_child",
                name: "Hidden Child",
                names: ["Hidden Child"],
                path: "hidden-child",
              }),
            ],
          }),
          facet({
            id: "body",
            name: "Body",
            values: [
              facetValue({
                count: 2,
                depth: 1,
                id: "body_skip",
                isGroupable: false,
                name: "Skip",
                names: ["Skip"],
                path: "skip",
              }),
              facetValue({
                count: 2,
                depth: 2,
                id: "body_venus",
                name: "Venus",
                names: ["Planet", "Venus"],
                parents: ["Benefic"],
                path: "planet_venus",
              }),
              facetValue({
                count: 2,
                depth: 2,
                id: "body_venus",
                name: "Venus",
                names: ["Benefic", "Venus"],
                parents: ["Planet"],
                path: "benefic_venus",
              }),
              facetValue({
                count: 1,
                depth: 2,
                id: "body_mars",
                isGroupable: false,
                name: "Mars",
                names: ["Planet", "Mars"],
                path: "planet_mars",
              }),
            ],
          }),
        ]);

        expect(defaultGroup(customFields)).toStrictEqual([
          ["body"],
          ["body_venus"],
        ]);

        expect(
          defaultGroup(
            createEventGroupFields([
              facet({ id: "hidden", isGroupable: false, name: "Hidden" }),
            ]),
          ),
        ).toStrictEqual([]);
      });
    });

    describe(isDefaultGroup, () => {
      it("takes only the default's own levels, in order", () => {
        const grouping = defaultGroup(fields);

        expect(isDefaultGroup(grouping, defaultGroup(fields))).toBe(true);
        expect(isDefaultGroup(grouping.slice(0, 1), defaultGroup(fields))).toBe(
          false,
        );
        expect(
          isDefaultGroup(grouping.toReversed(), defaultGroup(fields)),
        ).toBe(false);
      });
    });
  });

  describe(defaultPage, () => {
    it("is the first page of a hundred rows", () => {
      expect(defaultPage()).toStrictEqual({ page: 1, size: 100 });
    });
  });
});
