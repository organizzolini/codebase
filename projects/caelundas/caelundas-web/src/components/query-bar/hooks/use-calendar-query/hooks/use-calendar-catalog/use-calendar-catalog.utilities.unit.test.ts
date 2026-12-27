import { describe, expect, it } from "vitest";

import { SAMPLE_ROWS } from "../../../../../../../testing/calendar/calendar-builders";
import {
  CATALOG,
  getMetric,
} from "../../../../../../../testing/metrics/metric-catalog";
import { EMPTY_CATALOG } from "../../../../../layouts/components/layout-database-metrics/hooks/use-metric-catalog/use-metric-catalog.constants";
import { METRIC_BRANCHES } from "../../../../../layouts/components/layout-database-metrics/layout-database-metrics.constants";

import { toLayoutAttributes } from "./calendar-attributes.utilities";
import {
  toCalendarCatalog,
  toViewOptions,
} from "./use-calendar-catalog.utilities";

import type { CalendarCatalogSources } from "./use-calendar-catalog.types";

const BASE: Omit<CalendarCatalogSources, "attributes"> = {
  layout: "timeline",
  metricCatalog: CATALOG,
  views: [],
};

/** The catalog of the sample rows, as the layout offers them. */
const toCatalog = (
  sources: Partial<CalendarCatalogSources> = {},
): ReturnType<typeof toCalendarCatalog> => {
  const all = { ...BASE, ...sources };

  return toCalendarCatalog({
    attributes: toLayoutAttributes(SAMPLE_ROWS, { layout: all.layout }),
    ...all,
  });
};

const sorts = (sources: Partial<CalendarCatalogSources>): string[] =>
  (toCatalog(sources).sorts ?? []).map(({ slug }) => slug);

describe("the calendar's catalog", () => {
  describe(toCalendarCatalog, () => {
    it("defaults to the attribute order, ranking nothing, and caps what a sort stands for", () => {
      const catalog = toCatalog();

      expect(catalog.defaultSort).toStrictEqual({
        field: "group",
        order: "ASCENDING",
      });
      expect(catalog.isRanked).toBe(false);
      expect(catalog.limits).toMatchObject({ sortingAttributes: 8 });
      expect(catalog.requiresSelect).toBeUndefined();
      expect(catalog.metrics).toBeUndefined();
    });

    it("sorts by name and count beside the attributes, but in the table by its name column", () => {
      expect(sorts({})).toStrictEqual(["group", "name", "count"]);
      expect(sorts({ layout: "table" })).toStrictEqual(["group", "count"]);
    });

    it("sorts a metric layout by the name and each metric measured", () => {
      expect(sorts({ layout: "charts", selected: ["events"] })).toStrictEqual([
        "group",
        "name",
        "events",
      ]);
    });

    it("keeps a sort the layout does not offer, so it keeps its name", () => {
      expect(
        sorts({
          layout: "charts",
          sorting: [{ field: "count", order: "ASCENDING" }],
        }),
      ).toStrictEqual(["group", "name", "count"]);
    });

    it("offers the metric layouts each metric under its unit, the Charts no date", () => {
      const totals = toCatalog({ layout: "totals" });
      const charts = toCatalog({ layout: "charts" });
      const [counts] = totals.metrics ?? [];

      expect(totals.metrics?.map(({ name }) => name)).toStrictEqual(
        METRIC_BRANCHES.map(({ label }) => label),
      );
      expect(counts).toMatchObject({ defaultOpen: true, picksLeaves: true });
      expect(
        counts?.children?.find(({ slug }) => slug === "events"),
      ).toMatchObject({ name: "Events", note: getMetric("events").note });
      expect(charts.metrics?.map(({ name }) => name)).not.toContain("Times");
      expect(totals.requiresSelect).toBe(true);
      expect(
        toCatalog({ layout: "totals", metricCatalog: EMPTY_CATALOG }).metrics,
      ).toStrictEqual([]);
    });

    it("offers the layout's displays, comparing disabled while grouped by dates", () => {
      const compare = toCatalog({ comparable: false, layout: "charts" })
        .displays[2];

      expect(compare).toMatchObject({ disabled: true, slug: "compare" });
    });
  });

  describe(toViewOptions, () => {
    it("writes what a view holds, leaving out a filter of no rules", () => {
      const [view] = toViewOptions([
        {
          description: "All of it.",
          icon: "list",
          id: "all",
          name: "All",
          search: { filtering: { rules: [] }, grouping: { levels: ["body"] } },
        },
      ]);

      expect(view).toMatchObject({
        name: "All",
        note: "All of it.",
        query: { grouping: { levels: ["body"] } },
        slug: "all",
      });
      expect(view?.query).not.toHaveProperty("filtering");
    });
  });
});
