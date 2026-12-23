import { describe, expect, it } from "vitest";

import {
  CATALOG,
  getMetric,
} from "../../../../../../../testing/metrics/metric-catalog";
import { EMPTY_CATALOG } from "../../../../../calendar-page/components/index-calendar/components/calendar-providers/components/metric-catalog-provider/metric-catalog-provider.constants";
import { METRIC_BRANCHES } from "../../../../../layouts/components/layout-database-metrics/layout-database-metrics.constants";

import { toCalendarCatalog } from "./use-calendar-catalog.utilities";

import type { QueryCatalog } from "@codebase/presentation";

const TAGS = [
  {
    children: [{ label: "Type", value: "type" }],
    label: "Tags",
    value: "tags",
  },
];

/** The slugs beneath a branch of the Select menu. */
function toBranch(catalog: QueryCatalog, name: string): string[] | undefined {
  return catalog.selects
    ?.find((branch) => branch.name === name)
    ?.children?.map((option) => option.slug);
}

function toSlugs(catalog: QueryCatalog): unknown[] {
  return (catalog.sorts ?? []).map((sort) =>
    sort.children === undefined
      ? sort.slug
      : [sort.slug, sort.children.map((child) => child.slug)],
  );
}

describe(toCalendarCatalog, () => {
  const base = {
    fields: [],
    layout: "timeline",
    metricCatalog: CATALOG,
    selectTags: TAGS,
    tags: TAGS,
  } as const;

  it("defaults to the tag order, holding each tag root", () => {
    const catalog = toCalendarCatalog(base);

    expect(catalog.defaultSort).toStrictEqual({
      field: "group",
      order: "ASCENDING",
    });
    expect(toSlugs(catalog)).toStrictEqual([
      ["group", ["type"]],
      ["metrics", ["name", "count", "duration", "start", "end"]],
    ]);
  });

  it("offers the table only the sorts of its columns", () => {
    const catalog = toCalendarCatalog({
      ...base,
      keys: ["group", "name"],
      layout: "table",
    });

    expect(toSlugs(catalog)).toStrictEqual([
      ["group", ["type"]],
      ["metrics", ["name"]],
    ]);
  });

  it("offers the metric layouts no tag, only the name and each metric", () => {
    const catalog = toCalendarCatalog({
      ...base,
      layout: "charts",
      metrics: ["events"],
    });

    expect(toSlugs(catalog)).toStrictEqual([
      "group",
      ["metrics", ["name", "events"]],
    ]);
  });

  it("keeps a sort the layout does not offer, so it keeps its name", () => {
    const catalog = toCalendarCatalog({
      ...base,
      layout: "charts",
      metrics: ["events"],
      sorting: [
        { field: "count", order: "ASCENDING" },
        { field: "duration", order: "ASCENDING" },
        { field: "type", order: "ASCENDING" },
      ],
    });

    expect(toSlugs(catalog).slice(2)).toStrictEqual([
      "count",
      "duration",
      "type",
    ]);
  });

  it("opens the tag order and Metrics from the start", () => {
    const catalog = toCalendarCatalog(base);

    expect(catalog.sorts?.map((sort) => sort.defaultOpen)).toStrictEqual([
      true,
      true,
    ]);
  });

  it("titles each tag beneath a root with its path", () => {
    const catalog = toCalendarCatalog({
      ...base,
      tags: [
        {
          children: [
            {
              children: [
                {
                  children: [{ label: "Barycenter", value: "barycenter" }],
                  label: "Mars",
                  value: "mars",
                },
              ],
              label: "Body",
              value: "body",
            },
          ],
          label: "Tags",
          value: "tags",
        },
      ],
    });
    const root = catalog.sorts?.[0]?.children?.[0];

    expect(root?.title).toBeUndefined();
    expect(root?.children?.[0]?.title).toBe("Body › Mars");
    expect(root?.children?.[0]?.children?.[0]?.title).toBe("Body › Barycenter");
  });

  it("offers the table its columns and tags to select, and no metric", () => {
    const catalog = toCalendarCatalog({ ...base, layout: "table" });

    expect(toBranch(catalog, "Fields")).toStrictEqual([
      "name",
      "start",
      "end",
      "duration",
    ]);
    expect(toBranch(catalog, "Tags")).toStrictEqual(["type"]);
    expect(toBranch(catalog, "Metrics")).toBeUndefined();
  });

  it("offers the metric layouts each metric under its unit, the Charts no date", () => {
    const totals = toCalendarCatalog({ ...base, layout: "totals" });
    const charts = toCalendarCatalog({ ...base, layout: "charts" });
    const listed = METRIC_BRANCHES.flatMap((branch) =>
      CATALOG.metrics
        .filter((metric) => metric.unit === branch.unit)
        .map((metric) => metric.slug),
    );

    expect(toBranch(totals, "Metrics")).toStrictEqual(listed);
    expect(totals.selects?.[0]?.children?.[0]).toMatchObject({
      category: { name: "Counts" },
      name: "Events",
      note: getMetric("events").note,
    });
    expect(toBranch(charts, "Metrics")).not.toContain("first-start");
    expect(totals.selects).toHaveLength(1);
  });

  it("offers nothing to select on a calendar, nor any metric until read", () => {
    const calendar = toCalendarCatalog(base);
    const unread = toCalendarCatalog({
      ...base,
      layout: "totals",
      metricCatalog: EMPTY_CATALOG,
    });

    expect(calendar.selects).toStrictEqual([]);
    expect(unread.selects).toStrictEqual([]);
  });
});
