import { createElement } from "react";

import { NAME_SEPARATOR } from "../../../../../calendar-frame/events-api.constants";
import { AttributeIcon } from "../../../../../calendar-page/components/index-calendar/components/attribute-icon/attribute-icon";
import { AttributeLead } from "../../../../../calendar-page/components/index-calendar/components/attribute-lead/attribute-lead";
import { METRIC_BRANCHES } from "../../../../../layouts/components/layout-database-metrics/layout-database-metrics.constants";
import {
  listEventFieldOptions,
  listSortOptions,
} from "../../../../components/select-strip/select-strip.utilities";
import {
  COLUMN_LOOKS,
  COMPARE_UNAVAILABLE_NOTE,
  DISPLAY_OPTIONS,
  FILTER_NODE_LIMIT,
  NAME_COLUMN,
  OFFERED_DISPLAYS,
  PAGE_SIZES,
  SORT_OPTIONS,
} from "../../../../query-string.constants";
import { defaultSort } from "../../../../query-string.utilities";
import { isMetricLayout } from "../../../use-layout-parameters/layout-names.utilities";
import { toGroupLists, toQueryRules } from "../../use-calendar-query.utilities";

import type { EventFieldOption } from "../../../../components/select-strip/select-strip.types";
import type { EventGroupField } from "../../../use-group-query/event-groups.types";
import type { LayoutName } from "../../../use-layout-parameters/layout-names.types";
import type {
  CalendarCatalogSources,
  ViewLink,
} from "./use-calendar-catalog.types";
import type {
  QueryAttribute,
  QueryCatalog,
  QueryCatalogOption,
} from "@codebase/presentation";

// 🌎 Public Functions

/** What the shared strips offer on a layout. */
export function toCalendarCatalog(
  sources: Readonly<CalendarCatalogSources>,
): QueryCatalog {
  // Built side by side here, which keeps the call stacks shallow.
  const keys = listSortOptions(sources.fields);
  const measures = [
    ...toKeyOptions(sources, keys),
    ...toMetricOptions(sources),
  ];
  const offered = toSortOptions(sources.layout, sources.sortFields, measures);
  const carried = toCarriedOptions(offered, keys, sources);
  const picks = toPicks(sources);
  // Only the table selects values, which its menu lists beneath their headings.
  const values =
    sources.layout === "table"
      ? toSelectedAttributes(picks.attributes, sources)
      : [];

  return {
    defaultSort: defaultSort()[0],
    layouts: [],
    limits: { filterNodes: FILTER_NODE_LIMIT, groupingLevels: 16 },
    pageSizes: [...PAGE_SIZES],
    ...picks,
    attributes: [...picks.attributes, ...values],
    sorts: [...offered, ...carried],
    views: [],
  };
}

/** Each preset view, with what picking it sets; the table draws every group one names. */
export function toViewOptions(
  offered: readonly ViewLink[],
  fields: readonly EventGroupField[],
): QueryCatalogOption[] {
  const views: QueryCatalogOption[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const { description, icon, id, name, search } of offered) {
    const { filter, group, sort } = search;

    views.push({
      icon: createElement(AttributeIcon, { name: icon }),
      name,
      note: description,
      query: {
        ...(filter?.length
          ? { filtering: { rules: toQueryRules(filter) } }
          : {}),
        ...(group && { grouping: { lists: toGroupLists(group, fields) } }),
        ...(sort && { sorting: { levels: [...sort] } }),
      },
      slug: id,
    });
  }

  return views;
}

// 🔏 Private Functions

/** The option with a slug, at any depth. */
function findSlug(
  options: readonly QueryCatalogOption[],
  slug: string,
): QueryCatalogOption | undefined {
  const pending = [...options];

  // The loop also reaches what it appends.
  for (const option of pending) {
    if (option.slug === slug) return option;

    pending.push(...(option.children ?? []));
  }

  return undefined;
}

/** A sort carried from another layout keeps its name, and can be cleared. */
function toCarriedOptions(
  offered: readonly QueryCatalogOption[],
  keys: readonly EventFieldOption[],
  sources: Readonly<CalendarCatalogSources>,
): QueryCatalogOption[] {
  const carried: QueryCatalogOption[] = [];

  for (const { field } of sources.sorting ?? []) {
    if (findSlug(offered, field) !== undefined) continue;

    const key = keys.find((entry) => entry.slug === field);
    const option = key
      ? toKeyOption(key)
      : (toMetricOption(field, sources) ??
        findSlug(sources.sortFields, field) ??
        toUnofferedOption(field, sources.fields));

    if (option !== undefined) carried.push(option);
  }

  return carried;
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

/** A sort the calendar itself names. */
function toKeyOption(key: EventFieldOption): QueryCatalogOption {
  return { ...key, icon: createElement(AttributeIcon, { name: key.icon }) };
}

/** The keys Metrics holds: those offered but the attribute order; only the name on metric layouts. */
function toKeyOptions(
  sources: Readonly<CalendarCatalogSources>,
  keys: readonly EventFieldOption[],
): QueryCatalogOption[] {
  const offered = isMetricLayout(sources.layout) ? ["name"] : sources.keys;
  const options: QueryCatalogOption[] = [];

  // The first key, the attribute order, stands above Metrics rather than within.
  for (const key of keys.slice(1)) {
    if (offered?.includes(key.slug) === false) continue;

    options.push(toKeyOption(key));
  }

  return options;
}

/** The metrics a layout can measure, under their units; the Charts take no date. */
function toMeasured({
  layout,
  metricCatalog,
}: Readonly<CalendarCatalogSources>): QueryAttribute[] {
  const attributes: QueryAttribute[] = [];

  for (const { icon, label, unit, value } of METRIC_BRANCHES) {
    const metrics: QueryAttribute[] = [];

    for (const metric of metricCatalog.metrics) {
      if (metric.unit !== unit) continue;
      if (layout === "charts" && unit === "INSTANT") continue;

      metrics.push({
        icon: createElement(AttributeIcon, { name: metric.icon }),
        keywords: [metric.name],
        name: metric.name,
        note: metric.note,
        parents: [value],
        slug: metric.slug,
        strips: ["select"],
      });
    }

    if (metrics.length === 0) continue;

    // The unit's box ticks its metrics; the unit itself is no metric.
    const branch: QueryAttribute = {
      defaultOpen: true,
      icon: createElement(AttributeIcon, { name: icon }),
      name: label,
      picksLeaves: true,
      slug: value,
      strips: [],
    };

    attributes.push(branch, ...metrics);
  }

  return attributes;
}

/** A sort by a metric, which orders the groups by its value. */
function toMetricOption(
  slug: string,
  { metricCatalog }: Readonly<CalendarCatalogSources>,
): QueryCatalogOption | undefined {
  const metric = metricCatalog.bySlug.get(slug);

  return (
    metric && {
      icon: createElement(AttributeIcon, { name: metric.icon }),
      name: metric.name,
      note: `By each group's ${metric.name.toLowerCase()}.`,
      slug,
    }
  );
}

/** Each metric measured, as a sort Metrics holds after the keys. */
function toMetricOptions(
  sources: Readonly<CalendarCatalogSources>,
): QueryCatalogOption[] {
  const options: QueryCatalogOption[] = [];

  const measured = isMetricLayout(sources.layout) ? sources.selected : [];

  for (const slug of measured ?? []) {
    const option = toMetricOption(slug, sources);

    if (option !== undefined) options.push(option);
  }

  return options;
}

/** What the layout can tick: its displays, and what it selects and groups by. */
function toPicks(
  sources: Readonly<CalendarCatalogSources>,
): Pick<QueryCatalog, "attributes" | "displays" | "requiresSelect"> {
  const displays = toDisplayOptions(sources);

  if (isMetricLayout(sources.layout)) {
    const attributes = [...sources.groups, ...toMeasured(sources)];

    // A chart or total always measures something.
    return { attributes, displays, requiresSelect: true };
  }

  if (sources.layout !== "table") {
    return { attributes: sources.groups, displays };
  }

  const columns: QueryAttribute[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const column of [
    NAME_COLUMN,
    ...listEventFieldOptions(sources.fields, COLUMN_LOOKS, "isSelectable"),
  ]) {
    columns.push({
      ...column,
      icon: createElement(AttributeIcon, { name: column.icon }),
      keywords: [column.name],
      strips: ["select"],
    });
  }

  return { attributes: [...columns, ...sources.groups], displays };
}

/**
 * The selected attributes, offered nowhere as columns: each names and draws its facet.
 */
function toSelectedAttributes(
  columns: readonly QueryAttribute[],
  { fields, selectable, selected = [] }: Readonly<CalendarCatalogSources>,
): QueryAttribute[] {
  const known = new Set<string>();
  const values: QueryAttribute[] = [];

  // Loops rather than callbacks keep the call stacks shallow.
  for (const { slug } of columns) known.add(slug);

  for (const slug of selected) {
    if (known.has(slug)) continue;

    const option =
      findSlug(selectable, slug) ?? toUnofferedOption(slug, fields);

    if (option === undefined) continue;

    const { icon, name, title } = option;

    values.push({ icon, name, slug, strips: [], ...(title && { title }) });
  }

  return values;
}

/** The options of a sort: the attribute order with each attribute field beneath, then Metrics. */
function toSortOptions(
  layout: LayoutName,
  fields: readonly QueryCatalogOption[],
  measures: readonly QueryCatalogOption[],
): QueryCatalogOption[] {
  const [{ icon, name, note, slug }] = SORT_OPTIONS;
  const sorts: QueryCatalogOption[] = [
    {
      // The metric layouts rank no group by an attribute.
      ...(isMetricLayout(layout) || fields.length === 0
        ? {}
        : { children: fields }),
      defaultOpen: true,
      icon: createElement(AttributeIcon, { name: icon }),
      name,
      note,
      slug,
    },
  ];

  if (measures.length > 0) {
    sorts.push({
      children: measures,
      defaultOpen: true,
      folder: true,
      icon: createElement(AttributeIcon, { name: "ruler" }),
      name: "Metrics",
      note: "What each group measures.",
      slug: "metrics",
    });
  }

  return sorts;
}

/** An attribute no menu offers, named and drawn as any other. */
function toUnofferedOption(
  slug: string,
  fields: readonly EventGroupField[],
): QueryCatalogOption | undefined {
  for (const field of fields) {
    if (field.id === slug) {
      return { icon: field.icon, name: field.label, slug };
    }

    for (const { icon, id, name } of field.values) {
      if (id !== slug) continue;

      return {
        icon: createElement(AttributeLead, {
          icon: icon ?? undefined,
          id,
          label: `${field.label}${NAME_SEPARATOR}${name}`,
        }),
        name,
        slug,
        title: `${field.label}${NAME_SEPARATOR}${name}`,
      };
    }
  }

  return undefined;
}
