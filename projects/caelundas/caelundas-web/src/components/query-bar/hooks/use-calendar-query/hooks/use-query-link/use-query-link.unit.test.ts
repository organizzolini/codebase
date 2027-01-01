import { renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { readDates, readRules } from "@codebase/presentation";

import {
  attributeRow,
  attributeValue,
  valuedAttribute,
} from "../../../../../../../testing/calendar/calendar-builders";
import {
  dateRule,
  filterRule,
  periodRule,
} from "../../../../../../../testing/event-filters";
import { CATALOG } from "../../../../../../../testing/metrics/metric-catalog";
import { DEFAULT_SORT } from "../../../../query-string.constants";
import {
  defaultDisplay,
  defaultGroup,
} from "../../../../query-string.utilities";
import { calendarSearchSchema } from "../../../use-layout-parameters/hooks/use-layout-query/calendar-search.schemas";
import { createEventGroupFields } from "../../../use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";
import { listKnownViews } from "../../use-calendar-query.utilities";
import { VIEWS } from "../use-calendar-catalog/calendar-views.constants";

import { useQueryLink } from "./use-query-link";

import type { CalendarSearch } from "../../../use-layout-parameters/hooks/use-layout-query/calendar-search.types";
import type { LayoutName } from "../../../use-layout-parameters/layout-names.types";
import type { ViewSearch } from "../use-calendar-catalog/use-calendar-catalog.types";
import type { QueryFilterRule, QueryState } from "@codebase/presentation";

const FIELDS = createEventGroupFields([
  valuedAttribute({
    id: "body",
    name: "Body",
    values: [
      attributeValue({
        count: 1,
        id: "planet",
        name: "Planet",
      }),
      attributeValue({
        count: 1,
        id: "venus",
        name: "Venus",
      }),
    ],
  }),
  valuedAttribute({ id: "zodiac", name: "Zodiac" }),
]);
const CONTEXT = {
  attributes: [],
  fields: FIELDS,
  metricCatalog: CATALOG,
  views: listKnownViews(FIELDS, []),
};

const { toCalendarQuery, toColumnsSearch, toQueryString } = renderHook(() =>
  useQueryLink(),
).result.current;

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

/** Every attribute a preset view names, so each is offered as written. */
const VIEW_FIELDS = createEventGroupFields(
  VIEWS.flatMap(({ search }) => [
    ...(search.filtering?.rules ?? []).flatMap(({ field, values }) => [
      field,
      ...values.map(String),
    ]),
    ...(search.grouping?.facets ?? []),
    ...(search.sorting?.facets ?? []).map(({ field }) => field),
  ]).map((id) => valuedAttribute({ id, name: id })),
);

/** The view the strips say a link shows. */
function viewOf(search: Readonly<ViewSearch>): string | undefined {
  return toCalendarQuery(search, {
    ...CONTEXT,
    fields: VIEW_FIELDS,
    layout: "table",
    views: listKnownViews(VIEW_FIELDS, []),
  }).viewing?.view;
}

describe(useQueryLink, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useQueryLink());

    expect(result.current).toStrictEqual({
      toCalendarQuery: expect.any(Function),
      toColumnsSearch: expect.any(Function),
      toQueryString: expect.any(Function),
    });
  });

  it("keeps its functions across a rerender", () => {
    const { rerender, result } = renderHook(() => useQueryLink());
    const first = result.current;

    rerender();

    expect(result.current.toCalendarQuery).toBe(first.toCalendarQuery);
    expect(result.current.toColumnsSearch).toBe(first.toColumnsSearch);
    expect(result.current.toQueryString).toBe(first.toQueryString);
  });

  it("keeps a required filter, however the rules are changed", () => {
    const previous = {
      filtering: {
        rules: [
          dateRule("2026-03-01"),
          filterRule("body", "IS", ["body-venus"]),
        ],
      },
    };
    const write = (rules: QueryFilterRule[]): unknown =>
      toQueryString(
        { ...read(previous, "table"), filtering: { rules } },
        {
          ...CONTEXT,
          attributes: [
            attributeRow({
              defaultFilter: { operator: "IS", values: ["body-sun"] },
              isFilteringRequired: true,
              name: "Body",
              slug: "body",
            }),
          ],
          layout: "table",
          previous,
        },
      ).filtering;
    const mars = filterRule("body", "IS", ["body-mars"]);

    expect(write([])).toStrictEqual({
      rules: [filterRule("body", "IS", ["body-sun"]), dateRule("2026-03-01")],
    });
    expect(write([mars])).toStrictEqual({
      rules: [mars, dateRule("2026-03-01")],
    });
  });

  describe("viewing", () => {
    it.each(VIEWS)("reads the $id view back from its own link", (view) => {
      const read = calendarSearchSchema.parse(
        structuredClone({ ...view.search }),
      );

      expect(viewOf(read)).toBe(view.id);
    });

    it("takes an empty sort for none", () => {
      expect(viewOf({ sorting: { facets: [] } })).toBe("all-events");
    });

    it("takes an alternative for no view's rules", () => {
      const [signs] = VIEWS;
      const rules = signs?.search.filtering?.rules ?? [];

      expect(
        viewOf({
          ...signs?.search,
          filtering: {
            rules: rules.map((rule) => ({ ...rule, either: "or-1" })),
          },
        }),
      ).toBeUndefined();
    });

    it("takes one facet named like two for no view's grouping", () => {
      const view = VIEWS.find(
        ({ search }) => (search.grouping?.facets.length ?? 0) > 1,
      );
      const joined = view?.search.grouping?.facets.join(",") ?? "";

      expect(viewOf({ ...view?.search })).toBe(view?.id);
      expect(
        viewOf({ ...view?.search, grouping: { facets: [joined] } }),
      ).toBeUndefined();
    });
  });

  describe(toCalendarQuery, () => {
    it("reads the sort into the state", () => {
      expect(
        toCalendarQuery(
          {
            sorting: { facets: [{ field: "name", order: "ASCENDING" }] },
          },
          { ...CONTEXT, layout: "timeline" },
        ),
      ).toStrictEqual({
        display: ["colors"],
        layout: "timeline",
        sorting: { facets: [{ field: "name", order: "ASCENDING" }] },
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
      [{ sorting: { facets: [{ field: "count", order: "DESCENDING" }] } }],
      [
        {
          sorting: {
            facets: [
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
        sorting: { facets: DEFAULT_SORT },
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
        sorting: { facets: [{ field: "name", order: "ASCENDING" as const }] },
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
      filtering: { rules: readRules([sun]) },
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
      const dates = readDates(previous.filtering?.rules) ?? null;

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
      valuedAttribute({
        id: "body",
        name: "Body",
        values: [
          attributeValue({
            count: 1,
            id: "planet",
            name: "Planet",
          }),
        ],
      }),
      valuedAttribute({
        id: "sign",
        name: "Sign",
        values: [
          attributeValue({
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
      views: listKnownViews(groups, []),
    };
    it("reads the facets as the link holds them", () => {
      const grouping = {
        facets: ["body", "during_month", "nothing"],
      };

      expect(toCalendarQuery({ grouping }, context).grouping).toStrictEqual(
        grouping,
      );
    });

    it("writes a link back as it was read, keeping the page", () => {
      const grouping = {
        facets: ["sign", "body", "during_month"],
      };
      const pagination = { page: 2, size: 100 as const };
      const next = toQueryString(toCalendarQuery({ grouping }, context), {
        ...context,
        previous: { grouping, pagination },
      });

      expect(next.grouping).toStrictEqual(grouping);
      expect(next.pagination).toStrictEqual(pagination);
    });

    it("writes no grouping for no facet, or for the default", () => {
      for (const grouping of [{ facets: [] }, defaultGroup(groups)]) {
        const state = { display: ["colors"], grouping, layout: "table" };

        expect(
          toQueryString(state, { ...context, previous: {} }).grouping,
        ).toBeUndefined();
      }
    });

    it.each([
      ["calendar-week", { facets: [] }],
      ["calendar-day", { facets: [] }],
      ["calendar-month", undefined],
    ] as const)(
      "writes, as the last facet of a %s is taken off, the grouping %j",
      (layout, written) => {
        const previous = { grouping: { facets: ["body"] }, layout };

        expect(
          toQueryString(
            { display: ["colors"], layout },
            {
              ...context,
              layout,
              previous,
            },
          ).grouping,
        ).toStrictEqual(written);
      },
    );

    it("writes the default grouping of a week for a view that names none", () => {
      const view = {
        description: "",
        icon: "list",
        id: "all",
        name: "All",
        search: {},
      };

      expect(
        toQueryString(
          {
            display: ["colors"],
            layout: "calendar-week",
            viewing: { view: view.id },
          },
          {
            ...context,
            layout: "calendar-week",
            previous: { grouping: { facets: ["body"] } },
            views: [view],
          },
        ).grouping,
      ).toBeUndefined();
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
      ["icons", "calendar-month"],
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
        display: ["colors", "compare", "icons"],
      };

      expect(read(previous, "table").display).toStrictEqual(["colors"]);
      expect(read(previous, "skyfield").display).toStrictEqual([]);
      expect(write(previous, "skyfield", ["emojis"])).toStrictEqual([
        "colors",
        "compare",
        "icons",
        "emojis",
      ]);
    });

    it("ticks no comparison while grouped by dates, the link keeping it", () => {
      const previous: CalendarSearch = {
        display: ["colors", "compare"],
        grouping: { facets: ["month"] },
      };

      expect(read(previous, "charts").display).toStrictEqual(["colors"]);
      expect(write(previous, "charts", ["colors", "emojis"])).toStrictEqual([
        "compare",
        "colors",
        "emojis",
      ]);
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

    it("stands for a layout's defaults where the link names none of its kind", () => {
      expect(
        read(metricsOf("events"), "table").selecting?.attributes,
      ).toStrictEqual(["name", "start", "end"]);
      expect(
        read({ selecting: { attributes: ["sign"] } }, "charts").selecting
          ?.metrics,
      ).toStrictEqual(CATALOG.defaults.charts);
      // What is back at a layout's defaults names nothing.
      expect(
        select({ selecting: { attributes: ["sign"] } }, "table", [
          "name",
          "start",
          "end",
        ]).selecting,
      ).toBeUndefined();
      expect(
        select(metricsOf("events"), "totals", CATALOG.defaults.totals)
          .selecting,
      ).toBeUndefined();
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
      const facets: NonNullable<CalendarSearch["sorting"]>["facets"] = [
        { field: "name", order: "ASCENDING" },
        { field: "duration", order: "DESCENDING" },
      ];
      const previous = {
        pagination: { page: 3, size: 100 as const },
        sorting: { facets },
      };
      const next = select(previous, "table", ["name", "start"]);

      expect(next.pagination).toBeUndefined();
      expect(next.sorting?.facets).toStrictEqual(facets.slice(0, 1));
    });

    it("keeps the page through a metric change", () => {
      const pagination = { page: 2, size: 100 as const };
      const next = select({ pagination }, "charts", ["events"]);

      expect(next.pagination).toStrictEqual(pagination);
    });
  });

  describe("sorts of hidden columns", () => {
    const sortsLeft = (
      fields: readonly string[],
      columns: readonly string[],
    ): string[] | undefined =>
      toColumnsSearch(
        {
          sorting: {
            facets: fields.map((field) => ({
              field,
              order: "ASCENDING" as const,
            })),
          },
        },
        columns,
        CATALOG,
      ).sorting?.facets.map((facet) => facet.field);

    it("takes the sorts of an unselected column away, whichever it is", () => {
      const sorts = ["name", "duration", "start"];

      expect(sortsLeft(sorts, ["name"])).toStrictEqual(["name"]);
      expect(sortsLeft(sorts, ["duration"])).toStrictEqual(["duration"]);
      expect(sortsLeft(["start"], ["name"])).toBeUndefined();
    });

    it("keeps Attributes, Event count and metrics, which depend on no column", () => {
      const sorts = ["group", "count", "progressive-events"];

      expect(sortsLeft(sorts, ["name"])).toStrictEqual(sorts);
    });

    it("takes an attribute field's sort away with its column", () => {
      expect(sortsLeft(["body"], ["name"])).toBeUndefined();
      expect(sortsLeft(["kind"], ["name"])).toBeUndefined();
      expect(sortsLeft(["body", "sign"], ["body"])).toStrictEqual(["body"]);
    });

    it("offers Attributes and Event count always, the rest with their column", () => {
      const sorts = ["group", "count", "duration", "start"];

      expect(sortsLeft(sorts, ["name"])).toStrictEqual(["group", "count"]);
      expect(sortsLeft(sorts, ["duration", "start"])).toStrictEqual(sorts);
    });
  });

  it("keeps the filter as it was for no edit, and drops removed days", () => {
    const sun = filterRule("body", "IS", ["body_sun"]);
    const previous = {
      filtering: { rules: [sun, dateRule("2026-03-04", "2026-03-20")] },
    };
    const state = { ...read(previous, "table"), filtering: { rules: [sun] } };
    const context = { ...CONTEXT, layout: "table" as const, previous };

    expect(toQueryString(state, context).filtering).toBe(previous.filtering);
    expect(
      toQueryString(state, { ...context, dates: null }).filtering,
    ).toStrictEqual({
      rules: [sun],
    });
  });
});
