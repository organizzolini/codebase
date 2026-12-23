import { describe, expect, it } from "vitest";

import { CATALOG } from "../../../../../../../testing/metrics/metric-catalog";

import { toCalendarCatalog } from "./use-calendar-catalog.utilities";

import type { QueryCatalog } from "@codebase/presentation";

const TAGS = [
  {
    children: [{ label: "Type", value: "type" }],
    label: "Tags",
    value: "tags",
  },
];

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
});
