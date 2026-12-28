import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { createTestQueryClient } from "../../../testing/api/query-client";
import { serveCalendarApi } from "../../../testing/calendar/calendar-api/calendar-api";
import { facet, facetValue } from "../../../testing/calendar/calendar-builders";
import {
  dateRule,
  filterRule,
  periodRule,
} from "../../../testing/event-filters";
import { CATALOG } from "../../../testing/metrics/metric-catalog";
import { findFacets } from "../calendar-frame/events-api.utilities";

import { toColumnsSearch } from "./components/select-strip/select-strip.utilities";
import { createEventGroupFields } from "./hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";
import { toFilterEdit } from "./hooks/use-layout-parameters/hooks/use-layout/date-rules.utilities";
import { sortSchema } from "./query-string.constants";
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
        id: "planet",
        name: "Planet",
      }),
      facetValue({
        count: 1,
        id: "venus",
        name: "Venus",
      }),
    ],
  }),
  facet({ id: "zodiac", name: "Zodiac" }),
]);
const CONTEXT = {
  attributes: [],
  fields: FIELDS,
  metricCatalog: CATALOG,
};

function read(search: CalendarSearch, layout: LayoutName): QueryState {
  return toCalendarQuery(search, { ...CONTEXT, layout });
}

/** The link after the strips select something else over it. */
function select(
  previous: CalendarSearch,
  layout: LayoutName,
  picked: readonly string[],
): CalendarSearch {
  const selecting =
    layout === "charts" || layout === "totals"
      ? { attributes: [], metrics: picked }
      : { attributes: picked };

  return toQueryString(
    { ...read(previous, layout), selecting },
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
      [[{ attribute: "sign", field: "name", order: "ASCENDING" }]],
      [{ field: "name", order: "ASCENDING" }],
    ])("refuses %j", (value) => {
      expect(sortSchema.safeParse(value).success).toBe(false);
    });
  });

  describe(toCalendarQuery, () => {
    it("reads the sort into the state", () => {
      expect(
        toCalendarQuery(
          {
            sorting: { levels: [{ field: "name", order: "ASCENDING" }] },
          },
          { ...CONTEXT, layout: "timeline" },
        ),
      ).toStrictEqual({
        display: ["colors"],
        layout: "timeline-month",
        sorting: { levels: [{ field: "name", order: "ASCENDING" }] },
      });
    });

    it("names no sort for a link that names none", () => {
      expect(read({}, "timeline")).toStrictEqual({
        display: ["colors"],
        layout: "timeline-month",
        viewing: { view: "all-events" },
      });
    });

    it("names the timeline's row by the period its days fit", () => {
      const filtering = { rules: [periodRule("this-week")] };

      expect(read({ filtering }, "timeline").layout).toBe("timeline-week");
      expect(read({ filtering }, "table").layout).toBe("table");
    });
  });

  describe(toQueryString, () => {
    it.each([
      [{}],
      [{ sorting: { levels: [{ field: "count", order: "DESCENDING" }] } }],
      [
        {
          sorting: {
            levels: [
              { field: "group", order: "ASCENDING" },
              { field: "name", order: "ASCENDING" },
            ],
          },
        },
      ],
    ] satisfies [CalendarSearch][])(
      "writes %j back as it was read",
      (search) => {
        const query = read(search, "table");

        expect(
          toQueryString(query, {
            ...CONTEXT,
            layout: "table",
            previous: search,
          }),
        ).toStrictEqual({
          display: undefined,
          filtering: undefined,
          grouping: undefined,
          pagination: undefined,
          sorting: undefined,
          ...search,
        });
      },
    );

    it("leaves out the default sort, keeping the page", () => {
      const state = {
        ...read({}, "table"),
        sorting: { levels: defaultSort() },
      };
      const pagination = { page: 2, size: 100 as const };
      const context = {
        ...CONTEXT,
        layout: "table" as const,
        previous: { pagination },
      };

      expect(toQueryString(state, context)).toStrictEqual({
        display: undefined,
        filtering: undefined,
        grouping: undefined,
        pagination,
        sorting: undefined,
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
        previous: { pagination: { page: 2, size: 100 as const } },
      };

      expect(toQueryString(state, context).pagination).toBeUndefined();
    });
  });

  describe("a link naming this month", () => {
    const sun = filterRule("body", "IS", ["body_sun"]);
    const previous: CalendarSearch = {
      filtering: { rules: [periodRule("this-month")] },
      layout: "calendar-month",
    };
    const context = { ...CONTEXT, layout: "calendar-month", previous } as const;
    const state = {
      ...read(previous, "calendar-month"),
      filtering: { rules: toFilterEdit([sun]).rules },
    };

    afterEach(() => {
      vi.useRealTimers();
    });

    it("keeps the word as a strip or a view filters", () => {
      expect(toQueryString(state, context).filtering?.rules).toStrictEqual([
        sun,
        periodRule("this-month"),
      ]);
    });

    it("keeps the word as the event menu hands back the days it stands for", () => {
      const { dates } = toFilterEdit(previous.filtering?.rules ?? []);

      expect(
        toQueryString(state, { ...context, dates }).filtering?.rules,
      ).toStrictEqual([sun, periodRule("this-month")]);
    });

    it("keeps the word as a day inside the month shown is picked", () => {
      vi.useFakeTimers({ toFake: ["Date"] });
      vi.setSystemTime(new Date("2026-12-25T12:00:00Z"));

      expect(
        toQueryString(state, {
          ...context,
          dates: ["2026-12-10", "2026-12-10"],
        }).filtering?.rules,
      ).toStrictEqual([sun, periodRule("this-month")]);
      expect(
        toQueryString(state, {
          ...context,
          dates: ["2027-01-10", "2027-01-10"],
        }).filtering?.rules,
      ).toStrictEqual([sun, dateRule("2026-12-27", "2027-02-06")]);
    });

    it("writes fixed dates for other days, and none when they are removed", () => {
      expect(
        toQueryString(state, {
          ...context,
          dates: ["2030-03-12", "2030-03-12"],
        }).filtering?.rules,
      ).toStrictEqual([sun, dateRule("2030-02-24", "2030-04-06")]);
      expect(
        toQueryString(state, { ...context, dates: null }).filtering?.rules,
      ).toStrictEqual([sun]);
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
            id: "planet",
            name: "Planet",
          }),
        ],
      }),
      facet({
        id: "sign",
        name: "Sign",
        values: [
          facetValue({
            count: 1,
            id: "aries",
            name: "Aries",
          }),
        ],
      }),
    ]);
    const context = {
      attributes: [],
      fields: groups,
      layout: "table" as const,
      metricCatalog: CATALOG,
    };
    it("reads the levels as the link holds them", () => {
      const grouping = {
        levels: ["body", "during_month", "nothing"],
      };

      expect(toCalendarQuery({ grouping }, context).grouping).toStrictEqual(
        grouping,
      );
    });

    it("writes a link back as it was read, keeping the page", () => {
      const grouping = {
        levels: ["sign", "body", "during_month"],
      };
      const pagination = { page: 2, size: 100 as const };
      const next = toQueryString(toCalendarQuery({ grouping }, context), {
        ...context,
        previous: { grouping, pagination },
      });

      expect(next.grouping).toStrictEqual(grouping);
      expect(next.pagination).toStrictEqual(pagination);
    });

    it("writes no grouping for no level, or for the default", () => {
      for (const grouping of [{ levels: [] }, defaultGroup(groups)]) {
        const state = { display: ["colors"], grouping, layout: "table" };

        expect(
          toQueryString(state, { ...context, previous: {} }).grouping,
        ).toBeUndefined();
      }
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
        grouping: { levels: ["month"] },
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
    const BOTH = {
      attributes: ["sign", "name"],
      metrics: ["events", "total-duration"],
    };

    /** A link's selection of metrics alone. */
    function metricsOf(...metrics: string[]): CalendarSearch {
      return { selecting: { attributes: [], metrics } };
    }

    it("is read by kind, the table's columns and the Charts' metrics", () => {
      const search = { selecting: BOTH };

      expect(read(search, "table").selecting?.attributes).toStrictEqual([
        "sign",
        "name",
      ]);
      expect(read(search, "charts").selecting?.metrics).toStrictEqual([
        "events",
        "duration",
      ]);
      expect(read(search, "calendar-month").selecting).toBeUndefined();
    });

    it("keeps the duration column apart from the duration metric", () => {
      const columns = { attributes: ["duration"] };

      expect(readSelectedColumns(columns)).toStrictEqual(["duration"]);
      expect(readSelectedMetrics(columns)).toBeUndefined();

      const { selecting } = metricsOf("total-duration");

      expect(readSelectedColumns(selecting)).toBeUndefined();
      expect(readSelectedMetrics(selecting)).toStrictEqual(["duration"]);
    });

    it("stands for a layout's defaults where the link names none of its kind", () => {
      expect(
        read(metricsOf("events"), "table").selecting?.attributes,
      ).toStrictEqual(["name", "start", "end"]);
      expect(
        read({ selecting: { attributes: ["sign"] } }, "charts").selecting
          ?.metrics,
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
      const columns = select({ selecting: BOTH }, "table", [
        "sign",
        "name",
        "end",
      ]);

      expect(columns.selecting).toStrictEqual({
        attributes: ["sign", "name", "end"],
        metrics: ["events", "total-duration"],
      });

      const metrics = select(columns, "charts", ["duration", "unique-names"]);

      expect(metrics.selecting).toStrictEqual({
        attributes: ["sign", "name", "end"],
        metrics: ["total-duration", "unique-names"],
      });
    });

    it("keeps the order a table head gave through a strip's tick", () => {
      const moved = toColumnsSearch({}, ["end", "planet", "name"], CATALOG);
      const ticked = select(moved, "table", [
        "end",
        "planet",
        "name",
        "duration",
      ]);

      expect(ticked.selecting?.attributes).toStrictEqual([
        "end",
        "planet",
        "name",
        "duration",
      ]);
    });

    it("writes the columns and attributes in the strip's one order", () => {
      const previous = {
        selecting: { attributes: ["name", "planet", "end"] },
      };

      expect(
        select(previous, "table", ["planet", "end", "name"]).selecting
          ?.attributes,
      ).toStrictEqual(["planet", "end", "name"]);
      expect(
        select(previous, "table", ["name", "start", "end"]).selecting,
      ).toBeUndefined();
    });

    it("names none of a kind that is back at its default, or emptied", () => {
      expect(
        select(
          { selecting: { attributes: ["name"], metrics: ["events"] } },
          "table",
          [],
        ).selecting,
      ).toStrictEqual({ attributes: [], metrics: ["events"] });
      expect(
        select(metricsOf("events"), "charts", []).selecting,
      ).toBeUndefined();
    });

    it("drops a hidden column's sort and returns to the first page", () => {
      const levels: NonNullable<CalendarSearch["sorting"]>["levels"] = [
        { field: "name", order: "ASCENDING" },
        { field: "duration", order: "DESCENDING" },
      ];
      const previous = {
        pagination: { page: 3, size: 100 as const },
        sorting: { levels },
      };
      const next = select(previous, "table", ["name", "start"]);

      expect(next.pagination).toBeUndefined();
      expect(next.sorting?.levels).toStrictEqual(levels.slice(0, 1));
    });

    it("keeps the page through a metric change", () => {
      const pagination = { page: 2, size: 100 as const };
      const next = select({ pagination }, "charts", ["events"]);

      expect(next.pagination).toStrictEqual(pagination);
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
      it("opens on Event Subtype alone", () => {
        expect(defaultGroup(fields)).toStrictEqual({
          levels: ["event-subtype"],
        });
      });

      it("leaves out a default field the Group menu does not offer", () => {
        expect(
          defaultGroup(
            createEventGroupFields([
              facet({ id: "hidden", isGroupable: false, name: "Hidden" }),
            ]),
          ),
        ).toStrictEqual({ levels: [] });
        expect(defaultGroup([])).toStrictEqual({ levels: [] });
      });
    });

    describe(isDefaultGroup, () => {
      it("takes only the default's own levels, in order", () => {
        const grouping = defaultGroup(fields);

        expect(isDefaultGroup(grouping, defaultGroup(fields))).toBe(true);
        expect(isDefaultGroup({ levels: [] }, grouping)).toBe(false);
        expect(
          isDefaultGroup({ levels: [...grouping.levels, "body"] }, grouping),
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
