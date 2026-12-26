import { createElement } from "react";

import { AttributeIcon } from "../../../../../calendar-page/components/index-calendar/components/attribute-icon/attribute-icon";
import { METRIC_BRANCHES } from "../../../../../layouts/components/layout-database-metrics/layout-database-metrics.constants";
import {
  COMPARE_UNAVAILABLE_NOTE,
  DISPLAY_OPTIONS,
  FILTER_NODE_LIMIT,
  MAXIMUM_ENTRIES,
  MAXIMUM_SORTED_ATTRIBUTES,
  NAME_COLUMN,
  OFFERED_DISPLAYS,
  PAGE_SIZES,
  SORT_OPTIONS,
} from "../../../../query-string.constants";
import { defaultSort } from "../../../../query-string.utilities";
import { LAYOUT_OPTIONS } from "../../../use-layout-parameters/layout-names.constants";
import { isMetricLayout } from "../../../use-layout-parameters/layout-names.utilities";

import { toAttributeIcon } from "./calendar-attributes.utilities";

import type {
  CalendarCatalogSources,
  ViewLink,
} from "./use-calendar-catalog.types";
import type {
  AttributeCatalog,
  QueryCatalogOption,
} from "@codebase/presentation";

// 🌎 Public Functions

/** What the shared strips offer on a layout. */
export function toCalendarCatalog(
  sources: Readonly<CalendarCatalogSources>,
): AttributeCatalog {
  const { attributes, layout, standing = [], views } = sources;
  const levels: string[][] = [];

  // Each default level a list of its own.
  for (const level of standing) levels.push([level]);

  // Built side by side here, which keeps the call stacks shallow.
  const isMetric = isMetricLayout(layout);
  const sorts = [
    ...toStandingSorts(sources.sorting ?? [], { isMetric, layout }),
    ...toMetricSorts(sources, isMetric),
  ];

  return {
    attributes,
    defaultGroup: levels,
    defaultSort: defaultSort()[0],
    displays: toDisplayOptions(sources),
    // Text is filtered, never ranked.
    isRanked: false,
    layouts: LAYOUT_OPTIONS,
    limits: {
      filterNodes: FILTER_NODE_LIMIT,
      groupingFilters: MAXIMUM_ENTRIES,
      groupingLevels: 16,
      sortingAttributes: MAXIMUM_SORTED_ATTRIBUTES,
      sortingLevels: MAXIMUM_SORTED_ATTRIBUTES,
    },
    // A chart or total always measures something.
    ...(isMetric && { metrics: toMetrics(sources), requiresSelect: true }),
    pageSizes: [...PAGE_SIZES],
    sorts,
    toIcon: toAttributeIcon(attributes, sorts),
    views,
  };
}

/** Each preset view, with what picking it sets; the table draws every group one names. */
export function toViewOptions(
  offered: readonly ViewLink[],
): QueryCatalogOption[] {
  const views: QueryCatalogOption[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const { description, icon, id, name, search } of offered) {
    const { filtering, grouping, sorting } = search;

    views.push({
      icon: createElement(AttributeIcon, { name: icon }),
      name,
      note: description,
      query: {
        ...(filtering?.rules.length ? { filtering } : {}),
        ...(grouping && { grouping }),
        ...(sorting && { sorting }),
      },
      slug: id,
    });
  }

  return views;
}

// 🔏 Private Functions

/** The displays the layout offers; comparing is off while grouped by dates. */
function toDisplayOptions({
  comparable = true,
  layout,
}: Readonly<CalendarCatalogSources>): QueryCatalogOption[] {
  const offered = OFFERED_DISPLAYS[layout];
  const options: QueryCatalogOption[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const option of DISPLAY_OPTIONS) {
    if (!offered.includes(option.slug)) continue;

    options.push({
      ...option,
      ...(option.slug === "compare" && !comparable
        ? { disabled: true, note: COMPARE_UNAVAILABLE_NOTE }
        : {}),
      icon: createElement(AttributeIcon, { name: option.icon }),
    });
  }

  return options;
}

/** The metrics a metric layout can measure, under their units, whose boxes tick them; the Charts take no date. */
function toMetrics({
  layout,
  metricCatalog,
}: Readonly<CalendarCatalogSources>): QueryCatalogOption[] {
  const branches: QueryCatalogOption[] = [];

  for (const { icon, label, unit, value } of METRIC_BRANCHES) {
    const metrics: QueryCatalogOption[] = [];

    for (const metric of metricCatalog.metrics) {
      if (metric.unit !== unit) continue;
      if (layout === "charts" && unit === "INSTANT") continue;

      metrics.push({
        icon: createElement(AttributeIcon, { name: metric.icon }),
        keywords: [metric.name],
        name: metric.name,
        note: metric.note,
        slug: metric.slug,
      });
    }

    if (metrics.length === 0) continue;

    branches.push({
      children: metrics,
      defaultOpen: true,
      icon: createElement(AttributeIcon, { name: icon }),
      name: label,
      picksLeaves: true,
      slug: value,
    });
  }

  return branches;
}

/** The metrics measured, as sorts, on a metric layout. */
function toMetricSorts(
  { metricCatalog, selected = [] }: Readonly<CalendarCatalogSources>,
  isMetric: boolean,
): QueryCatalogOption[] {
  const sorts: QueryCatalogOption[] = [];

  for (const slug of isMetric ? selected : []) {
    const metric = metricCatalog.bySlug.get(slug);

    // The API reads `duration` as the attribute, which sorts for itself.
    if (metric !== undefined) {
      sorts.push({
        icon: createElement(AttributeIcon, { name: metric.icon }),
        name: metric.name,
        note: `By each group's ${metric.name.toLowerCase()}.`,
        slug,
      });
    }
  }

  return sorts;
}

/**
 * The sorts that are no attribute or metric, and those the link still uses.
 */
function toStandingSorts(
  sorting: NonNullable<CalendarCatalogSources["sorting"]>,
  {
    isMetric,
    layout,
  }: Readonly<{ isMetric: boolean; layout: CalendarCatalogSources["layout"] }>,
): QueryCatalogOption[] {
  const sorts: QueryCatalogOption[] = [];
  const sorted = new Set<string>();
  const unoffered = new Set<string>();

  for (const { field } of sorting) sorted.add(field);
  // The table's name is a column, and its metric layouts count nothing apart.
  if (layout === "table") unoffered.add(NAME_COLUMN.slug);
  if (isMetric) unoffered.add("count");

  for (const { icon, name, note, slug } of SORT_OPTIONS) {
    // A link that still sorts by one keeps it, but the table's name is a column.
    const isKept = sorted.has(slug) && slug !== NAME_COLUMN.slug;

    if (!unoffered.has(slug) || isKept) {
      sorts.push({
        icon: createElement(AttributeIcon, { name: icon }),
        name,
        note,
        slug,
      });
    }
  }

  return sorts;
}
