import { createElement, useMemo } from "react";

import { expandGrouping, useLoadingCatalog } from "@codebase/presentation";

import { NAME_SEPARATOR } from "../../../../../calendar-frame/events-api.constants";
import { AttributeIcon } from "../../../../../calendar-page/components/index-calendar/components/attribute-icon/attribute-icon";
import { AttributeLead } from "../../../../../calendar-page/components/index-calendar/components/attribute-lead/attribute-lead";
import { useMetricCatalog } from "../../../../../layouts/components/layout-database-metrics/hooks/use-metric-catalog/use-metric-catalog";
import { METRIC_BRANCHES } from "../../../../../layouts/components/layout-database-metrics/layout-database-metrics.constants";
import {
  COMPARE_UNAVAILABLE_NOTE,
  DEFAULT_SORT,
  DISPLAY_OPTIONS,
  FILTER_NODE_LIMIT,
  MAXIMUM_SORTED_ATTRIBUTES,
  NAME_COLUMN,
  OFFERED_DISPLAYS,
  PAGE_SIZES,
  SORT_OPTIONS,
} from "../../../../query-string.constants";
import { defaultGroup } from "../../../../query-string.utilities";
import { isComparable } from "../../../use-group-query/event-group-layouts.utilities";
import { createEventGroupFields } from "../../../use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";
import {
  isMetricLayout,
  isPagedLayout,
} from "../../../use-layout-parameters/layout-names.utilities";
import { listKnownViews } from "../../use-calendar-query.utilities";

import { toLayoutAttributes } from "./calendar-attributes.utilities";
import { LAYOUT_OPTIONS } from "./calendar-layouts.constants";
import { VIEWS } from "./calendar-views.constants";

import type {
  CalendarCatalogSources,
  UseCalendarCatalogProperties,
  UseCalendarCatalogResult,
  ViewLink,
} from "./use-calendar-catalog.types";
import type {
  Attribute,
  QueryCatalog,
  QueryCatalogOption,
} from "@codebase/presentation";
import type { ReactNode } from "react";

// 🧩 Hook

/**
 * Gives the shared strips' catalog of a layout; the table sorts only by what its columns show.
 */
export function useCalendarCatalog(
  properties: Readonly<UseCalendarCatalogProperties>,
): UseCalendarCatalogResult {
  const {
    attributes,
    isUnread = false,
    layout,
    query = {},
    valuedAttributes,
  } = properties;
  const { grouping, selecting, sorting } = query;

  // 🪝 Hooks
  const { catalog: metricCatalog } = useMetricCatalog();
  const { toLoadingCatalog } = useLoadingCatalog();
  const { standing, views } = useMemo(() => {
    const fields = createEventGroupFields(valuedAttributes);

    return {
      standing: defaultGroup(fields).facets,
      views: toViewOptions(
        isUnread ? VIEWS : listKnownViews(fields, attributes),
      ),
    };
  }, [attributes, valuedAttributes, isUnread]);
  const offered = useMemo(
    () =>
      toLayoutAttributes(attributes, {
        columns: selecting?.attributes,
        layout,
      }),
    [attributes, layout, selecting],
  );
  const catalog = useMemo(() => {
    const expanded = expandGrouping(offered, grouping);

    return toCalendarCatalog({
      attributes: offered,
      comparable: isComparable(expanded?.facets ?? []),
      layout,
      metricCatalog,
      selected: selecting?.metrics,
      sorting: sorting?.facets,
      standing,
      views,
    });
  }, [
    grouping,
    layout,
    metricCatalog,
    offered,
    selecting,
    sorting,
    standing,
    views,
  ]);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { catalog: isUnread ? toLoadingCatalog(catalog, query) : catalog };
}

// 🔏 Private Functions

/** The icon an attribute or sort stands for: its sort's, else its glyph. */
function toAttributeIcon(
  attributes: readonly Attribute[],
  sorts: readonly QueryCatalogOption[],
): (attribute: Attribute) => ReactNode {
  const known = new Map<string, Attribute>();
  const drawn = new Map<string, ReactNode>();

  for (const attribute of attributes) known.set(attribute.slug, attribute);
  for (const { icon, slug } of sorts) drawn.set(slug, icon);

  return (attribute): ReactNode => {
    if (drawn.has(attribute.slug)) return drawn.get(attribute.slug);

    const parent = known.get(attribute.parents[0]?.slug ?? "");

    return toGlyph(attribute, parent);
  };
}

/** What the shared strips offer on a layout. */
function toCalendarCatalog(
  sources: Readonly<CalendarCatalogSources>,
): QueryCatalog {
  const { attributes, layout, standing = [], views } = sources;
  // Built side by side here, which keeps the call stacks shallow.
  const isMetric = isMetricLayout(layout);
  const sorts = [
    ...toStandingSorts(sources.sorting ?? [], { isMetric, layout }),
    ...toMetricSorts(sources, isMetric),
  ];

  return {
    attributes,
    defaultGroup: standing,
    defaultSort: DEFAULT_SORT[0],
    displays: toDisplayOptions(sources),
    // Text is filtered, never ranked.
    isRanked: false,
    layouts: LAYOUT_OPTIONS,
    limits: {
      filterNodes: FILTER_NODE_LIMIT,
      groupingFacets: 16,
      sortingAttributes: MAXIMUM_SORTED_ATTRIBUTES,
      sortingFacets: MAXIMUM_SORTED_ATTRIBUTES,
    },
    // A chart or total always measures something.
    ...(isMetric && { metrics: toMetrics(sources), requiresSelect: true }),
    pageSizes: [...PAGE_SIZES],
    sorts,
    toIcon: toAttributeIcon(attributes, sorts),
    views,
  };
}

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

/** An attribute's glyph: a root's heads its attributes, a value's is its own. */
function toGlyph(
  { icon, name, slug }: Attribute,
  parent: Attribute | undefined,
): ReactNode {
  if (parent === undefined) {
    return icon ? createElement(AttributeIcon, { name: icon }) : undefined;
  }

  const isValue = parent.parents.length > 0;

  return createElement(AttributeLead, {
    icon: icon ?? undefined,
    ...(isValue && { id: slug }),
    label: isValue ? `${parent.name}${NAME_SEPARATOR}${name}` : name,
  });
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
        name: metric.name,
        note: metric.note,
        slug: metric.slug,
      });
    }

    if (metrics.length === 0) continue;

    branches.push({
      children: metrics,
      icon: createElement(AttributeIcon, { name: icon }),
      name: label,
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
  if (isPagedLayout(layout)) unoffered.add(NAME_COLUMN.slug);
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

/** Each preset view, with what picking it sets; the table draws every group one names. */
function toViewOptions(offered: readonly ViewLink[]): QueryCatalogOption[] {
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
