import { createElement } from "react";

import { NAME_SEPARATOR } from "../../../../../calendar-frame/events-api.constants";
import { TagIcon } from "../../../../../calendar-page/components/index-calendar/components/tag-icon/tag-icon";
import { TagLead } from "../../../../../calendar-page/components/index-calendar/components/tag-lead/tag-lead";
import { METRIC_BRANCHES } from "../../../../../layouts/components/layout-database-metrics/layout-database-metrics.constants";
import { isMetricLayout } from "../../../../components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.utilities";
import {
  COLUMN_OPTIONS,
  COMPARE_UNAVAILABLE_NOTE,
  DISPLAY_OPTIONS,
  OFFERED_DISPLAYS,
  SORT_OPTIONS,
} from "../../../../query-string.constants";
import { defaultSort } from "../../../../query-string.utilities";

import type { EventGroupField } from "../../../../components/group-strip/hooks/use-group-query/event-groups.types";
import type { LayoutName } from "../../../../components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type { CalendarCatalogSources } from "./use-calendar-catalog.types";
import type {
  CascaderNode,
  QueryCatalog,
  QueryCatalogOption,
} from "@codebase/presentation";

// 🌎 Public Functions

/** What the shared strips offer on a layout. */
export function toCalendarCatalog(
  sources: Readonly<CalendarCatalogSources>,
): QueryCatalog {
  // Built side by side here, which keeps the call stacks shallow.
  // A sort's path names its root and itself; a column's, every tag between.
  const roots = toTagOptions(sources.tags[0]?.children ?? [], (trail) => [
    ...trail.slice(0, 1),
    ...trail.slice(1).slice(-1),
  ]);
  const measures = [...toKeyOptions(sources), ...toMetricOptions(sources)];
  const offered = toSortOptions(sources.layout, roots, measures);
  const carried = toCarriedOptions(offered, roots, sources);

  return {
    defaultSort: defaultSort()[0],
    fields: [],
    groups: [],
    layouts: [],
    ...toPicks(sources),
    sorts: [...offered, ...carried],
    views: [],
  };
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
  roots: readonly QueryCatalogOption[],
  sources: Readonly<CalendarCatalogSources>,
): QueryCatalogOption[] {
  const carried: QueryCatalogOption[] = [];

  for (const { field } of sources.sorting ?? []) {
    if (findSlug(offered, field) !== undefined) continue;

    const key = SORT_OPTIONS.find((entry) => entry.slug === field);
    const option = key
      ? toKeyOption(key)
      : (toMetricOption(field, sources) ??
        findSlug(roots, field) ??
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
      icon: createElement(TagIcon, { name: option.icon }),
    });
  }

  return options;
}

/** A sort the calendar itself names. */
function toKeyOption(key: (typeof SORT_OPTIONS)[number]): QueryCatalogOption {
  return { ...key, icon: createElement(TagIcon, { name: key.icon }) };
}

/** The keys Metrics holds: those offered but the tag order; only the name on metric layouts. */
function toKeyOptions(
  sources: Readonly<CalendarCatalogSources>,
): QueryCatalogOption[] {
  const offered = isMetricLayout(sources.layout) ? ["name"] : sources.keys;
  const options: QueryCatalogOption[] = [];

  // The first key, the tag order, stands above Metrics rather than within.
  for (const key of SORT_OPTIONS.slice(1)) {
    if (offered?.includes(key.slug) === false) continue;

    options.push(toKeyOption(key));
  }

  return options;
}

/** The metrics a layout can measure, under their units; the Charts take no date. */
function toMeasured({
  layout,
  metricCatalog,
}: Readonly<CalendarCatalogSources>): QueryCatalogOption[] {
  const units: QueryCatalogOption[] = [];

  for (const { icon, label, unit, value } of METRIC_BRANCHES) {
    const children: QueryCatalogOption[] = [];

    for (const metric of metricCatalog.metrics) {
      if (metric.unit !== unit) continue;
      if (layout === "charts" && unit === "INSTANT") continue;

      children.push({
        icon: createElement(TagIcon, { name: metric.icon }),
        keywords: [metric.name],
        name: metric.name,
        note: metric.note,
        slug: metric.slug,
      });
    }

    if (children.length === 0) continue;

    // The unit's box ticks its metrics; the unit itself is no metric.
    units.push({
      children,
      defaultOpen: true,
      icon: createElement(TagIcon, { name: icon }),
      name: label,
      picksLeaves: true,
      slug: value,
    });
  }

  return units;
}

/** A sort by a metric, which orders the groups by its value. */
function toMetricOption(
  slug: string,
  { metricCatalog }: Readonly<CalendarCatalogSources>,
): QueryCatalogOption | undefined {
  const metric = metricCatalog.bySlug.get(slug);

  return (
    metric && {
      icon: createElement(TagIcon, { name: metric.icon }),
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

  for (const slug of sources.metrics ?? []) {
    const option = toMetricOption(slug, sources);

    if (option !== undefined) options.push(option);
  }

  return options;
}

/** What the layout can tick: its displays and what it selects. */
function toPicks(
  sources: Readonly<CalendarCatalogSources>,
): Pick<
  QueryCatalog,
  "describeSelect" | "displays" | "requiresSelect" | "selects"
> {
  const displays = toDisplayOptions(sources);

  if (isMetricLayout(sources.layout)) {
    // A chart or total always measures something.
    return { displays, requiresSelect: true, selects: toMeasured(sources) };
  }

  if (sources.layout !== "table") return { displays, selects: [] };

  const selects: QueryCatalogOption[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const column of COLUMN_OPTIONS) {
    selects.push({
      ...column,
      icon: createElement(TagIcon, { name: column.icon }),
      keywords: [column.name],
    });
  }

  // The Tag row, open from the start, holding each tag root.
  for (const row of sources.selectTags) {
    selects.push({
      children: toTagOptions(row.children ?? [], (trail) => trail),
      defaultOpen: true,
      folder: true,
      icon: row.icon,
      name: row.label,
      note: row.description,
      slug: row.value,
    });
  }

  return {
    describeSelect: (slug) => toUnofferedOption(slug, sources.fields),
    displays,
    selects,
  };
}

/** The options of a sort: the tag order with each tag root beneath, then Metrics. */
function toSortOptions(
  layout: LayoutName,
  roots: readonly QueryCatalogOption[],
  measures: readonly QueryCatalogOption[],
): QueryCatalogOption[] {
  const [{ icon, name, note, slug }] = SORT_OPTIONS;
  const sorts: QueryCatalogOption[] = [
    {
      // The metric layouts rank no group by a tag.
      ...(isMetricLayout(layout) || roots.length === 0
        ? {}
        : { children: roots }),
      defaultOpen: true,
      icon: createElement(TagIcon, { name: icon }),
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
      icon: createElement(TagIcon, { name: "ruler" }),
      name: "Metrics",
      note: "What each group measures.",
      slug: "metrics",
    });
  }

  return sorts;
}

/** The facet tree's rows as catalog options, those beneath a root titled. */
function toTagOptions(
  nodes: readonly CascaderNode[],
  toPath: (trail: string[]) => string[],
  above: readonly string[] = [],
): QueryCatalogOption[] {
  const options: QueryCatalogOption[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const node of nodes) {
    const trail = [...above, node.label];

    options.push({
      ...(node.children && {
        children: toTagOptions(node.children, toPath, trail),
      }),
      ...(Object.hasOwn(node.data ?? {}, "folder") ? { folder: true } : {}),
      icon: node.icon,
      ...(node.keywords && { keywords: node.keywords }),
      name: node.label,
      note: node.description,
      slug: node.value,
      ...(above.length === 0 ? {} : { title: toPath(trail).join(" › ") }),
    });
  }

  return options;
}

/** A tag no menu offers, named and drawn as any other. */
function toUnofferedOption(
  slug: string,
  fields: readonly EventGroupField[],
): QueryCatalogOption | undefined {
  for (const root of fields) {
    if (root.id === slug) {
      return { icon: root.icon, name: root.label, slug };
    }

    for (const { icon, id, name, names } of root.values) {
      if (id !== slug) continue;

      return {
        icon: createElement(TagLead, {
          icon: icon ?? undefined,
          id,
          label: names.join(NAME_SEPARATOR),
        }),
        name,
        slug,
        title: `${root.label} › ${name}`,
      };
    }
  }

  return undefined;
}
