import { describe, expect, it } from "vitest";

import {
  DERIVED_FACETS,
  facet,
  facetValue,
} from "../../../../../../../testing/calendar/calendar-builders";
import {
  CATALOG,
  getMetric,
} from "../../../../../../../testing/metrics/metric-catalog";
import { EMPTY_CATALOG } from "../../../../../layouts/components/layout-database-metrics/hooks/use-metric-catalog/use-metric-catalog.constants";
import { METRIC_BRANCHES } from "../../../../../layouts/components/layout-database-metrics/layout-database-metrics.constants";
import { createEventGroupFields } from "../../../use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";

import { toGroupAttributes } from "./group-catalog.utilities";
import { toCalendarCatalog } from "./use-calendar-catalog.utilities";

import type { QueryCatalog } from "@codebase/presentation";

const ATTRIBUTES = [
  {
    children: [{ name: "Type", slug: "type" }],
    name: "Kind",
    slug: "heading:Kind",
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
    fields: createEventGroupFields(DERIVED_FACETS),
    groups: toGroupAttributes(ATTRIBUTES, []),
    layout: "timeline",
    metricCatalog: CATALOG,
    selectable: [],
    sortFields: [{ name: "Type", slug: "type" }],
  } as const;

  it("defaults to the attribute order, holding each attribute field", () => {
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

  it("offers only the event columns the site reads, each by the answer's name", () => {
    const fields = createEventGroupFields(
      ["start", "age"].map((slug) =>
        facet({
          eventField: {
            icon: "ghost",
            isSelectable: true,
            isSortable: true,
            name: slug === "start" ? "Beginning" : "Age",
            note: `What ${slug} says.`,
            slug,
          },
          id: slug,
          name: slug,
        }),
      ),
    );
    const catalog = toCalendarCatalog({ ...base, fields, layout: "table" });
    const [, metrics] = catalog.sorts ?? [];

    expect(
      catalog.attributes.flatMap(({ name, note, slug, strips }) =>
        strips.includes("select") ? [[slug, name, note]] : [],
      ),
    ).toStrictEqual([
      ["name", "Name", "The event's name."],
      ["start", "Beginning", "When the event starts."],
    ]);
    expect(
      metrics?.children?.map(({ name, note }) => [name, note]),
    ).toContainEqual([
      "Beginning",
      "By when the event, or the group's first, starts.",
    ]);
    expect(metrics?.children?.map(({ name }) => name)).toStrictEqual([
      "Name",
      "Count",
      "Beginning",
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

  it("offers the metric layouts no attribute, only the name and each metric", () => {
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

  it("opens the attribute order and Metrics from the start", () => {
    const catalog = toCalendarCatalog(base);

    expect(catalog.sorts?.map((sort) => sort.defaultOpen)).toStrictEqual([
      true,
      true,
    ]);
  });

  it("offers the table its columns, then the attribute fields under their open headings", () => {
    const selectable = ATTRIBUTES[0]?.children ?? [];
    const { attributes, requiresSelect } = toCalendarCatalog({
      ...base,
      groups: toGroupAttributes(ATTRIBUTES, selectable),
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
      parents: ["heading:Kind"],
      strips: ["group", "select"],
    });
    expect(
      attributes.find(({ slug }) => slug === "heading:Kind"),
    ).toMatchObject({
      defaultOpen: true,
      name: ATTRIBUTES[0]?.name,
      strips: [],
    });
    expect(requiresSelect).toBeUndefined();
  });

  it("draws a selected value Select does not offer by its field and name", () => {
    const { attributes } = toCalendarCatalog({
      ...base,
      fields: createEventGroupFields([
        facet({
          id: "body",
          name: "Body",
          values: [facetValue({ count: 1, id: "body-sun", name: "Sun" })],
        }),
      ]),
      layout: "table",
      selected: ["name", "body-sun", "nothing"],
    });

    expect(attributes.filter(({ slug }) => slug === "name")).toHaveLength(1);
    expect(attributes.slice(-1)).toMatchObject([
      { name: "Sun", slug: "body-sun", strips: [], title: "Body / Sun" },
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
