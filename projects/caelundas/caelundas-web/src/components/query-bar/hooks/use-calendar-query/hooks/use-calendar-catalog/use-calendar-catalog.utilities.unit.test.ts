import { describe, expect, it } from "vitest";

import {
  CATALOG,
  getMetric,
} from "../../../../../../../testing/metrics/metric-catalog";
import { EMPTY_CATALOG } from "../../../../../calendar-page/components/index-calendar/components/calendar-providers/components/metric-catalog-provider/metric-catalog-provider.constants";
import { METRIC_BRANCHES } from "../../../../../layouts/components/layout-database-metrics/layout-database-metrics.constants";

import { toGroupAttributes, toTagOptions } from "./group-catalog.utilities";
import { toCalendarCatalog } from "./use-calendar-catalog.utilities";

import type { QueryCatalog } from "@codebase/presentation";

const TAGS = [
  {
    children: [{ label: "Type", value: "type" }],
    label: "Tags",
    value: "tags",
  },
];

function toOffered(
  attributes: QueryCatalog["attributes"],
  strip: "group" | "select",
): string[] {
  return attributes
    .filter(({ strips }) => strips.includes(strip))
    .map(({ slug }) => slug);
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
    groups: toGroupAttributes(TAGS, []),
    layout: "timeline",
    metricCatalog: CATALOG,
    selectable: [],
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
      selected: ["events"],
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
      selected: ["events"],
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

  it("offers the table its columns, then the tag roots under an open Tag row", () => {
    const selectable = toTagOptions(TAGS[0]?.children ?? []);
    const { attributes, requiresSelect } = toCalendarCatalog({
      ...base,
      groups: toGroupAttributes(TAGS, selectable),
      layout: "table",
      selectable,
    });

    expect(toOffered(attributes, "select")).toStrictEqual([
      "name",
      "start",
      "end",
      "duration",
      "type",
    ]);
    expect(attributes.find(({ slug }) => slug === "type")).toMatchObject({
      parents: ["tags"],
      strips: ["group", "select"],
    });
    expect(attributes.find(({ slug }) => slug === "tags")).toMatchObject({
      defaultOpen: true,
      name: TAGS[0]?.label,
      strips: [],
    });
    expect(requiresSelect).toBeUndefined();
  });

  it("draws a selected tag Select lists only beneath its root", () => {
    const tags = [
      {
        children: [
          {
            children: [{ label: "Sun", value: "body_sun" }],
            label: "Body",
            value: "body",
          },
        ],
        label: "Tags",
        value: "tags",
      },
    ];
    const selectable = toTagOptions(tags[0]?.children ?? []);
    const { attributes } = toCalendarCatalog({
      ...base,
      groups: toGroupAttributes(tags, selectable),
      layout: "table",
      selectable,
      selected: ["name", "body_sun", "nothing"],
    });

    expect(attributes.find(({ slug }) => slug === "body")).toMatchObject({
      children: [{ slug: "body_sun" }],
    });
    expect(attributes.filter(({ slug }) => slug === "name")).toHaveLength(1);
    expect(attributes.slice(-1)).toStrictEqual([
      {
        icon: undefined,
        name: "Sun",
        slug: "body_sun",
        strips: [],
        title: "Body › Sun",
      },
    ]);
  });

  it("offers the metric layouts each metric under its unit, the Charts no date", () => {
    const totals = toCalendarCatalog({ ...base, layout: "totals" });
    const charts = toCalendarCatalog({ ...base, layout: "charts" });
    const units = totals.attributes.filter(({ picksLeaves }) => picksLeaves);

    expect(units.map((unit) => unit.name)).toStrictEqual(
      METRIC_BRANCHES.map((branch) => branch.label),
    );
    expect(toOffered(totals.attributes, "select")).toStrictEqual(
      METRIC_BRANCHES.flatMap((branch) =>
        CATALOG.metrics
          .filter((metric) => metric.unit === branch.unit)
          .map((metric) => metric.slug),
      ),
    );
    expect(units[0]).toMatchObject({ defaultOpen: true, strips: [] });
    expect(
      totals.attributes.find(({ slug }) => slug === "events"),
    ).toMatchObject({
      name: "Events",
      note: getMetric("events").note,
      parents: [units[0]?.slug],
    });
    expect(toOffered(charts.attributes, "select")).not.toContain("first-start");
    expect(charts.attributes.map(({ name }) => name)).not.toContain("Times");
    expect(totals.requiresSelect).toBe(true);
  });

  it("offers nothing to select on a calendar, nor any metric until read", () => {
    const calendar = toCalendarCatalog(base);
    const unread = toCalendarCatalog({
      ...base,
      layout: "totals",
      metricCatalog: EMPTY_CATALOG,
    });

    expect(toOffered(calendar.attributes, "select")).toStrictEqual([]);
    expect(toOffered(unread.attributes, "select")).toStrictEqual([]);
  });
});
