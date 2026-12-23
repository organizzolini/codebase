import { createElement } from "react";

import { TagIcon } from "../../../../../calendar-page/components/index-calendar/components/tag-icon/tag-icon";
import { isMetricLayout } from "../../../../components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.utilities";
import { SORT_OPTIONS } from "../../../../query-string.constants";
import { defaultSort } from "../../../../query-string.utilities";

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
  const roots = toTagOptions(sources.tags[0]?.children ?? []);
  const measures = [...toKeyOptions(sources), ...toMetricOptions(sources)];
  const offered = toSortOptions(sources.layout, roots, measures);
  const carried = toCarriedOptions(offered, roots, sources);

  return {
    defaultSort: defaultSort()[0],
    displays: [],
    fields: [],
    groups: [],
    layouts: [],
    sorts: [...offered, ...carried],
    tags: [],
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

    let option = toMetricOption(field, sources) ?? findSlug(roots, field);

    for (const key of SORT_OPTIONS) {
      if (key.slug === field) option = toKeyOption(key);
    }

    if (option !== undefined) carried.push(option);
  }

  return carried;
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
  root?: string,
): QueryCatalogOption[] {
  const options: QueryCatalogOption[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const node of nodes) {
    options.push({
      ...(node.children && {
        children: toTagOptions(node.children, root ?? node.label),
      }),
      ...(Object.hasOwn(node.data ?? {}, "folder") ? { folder: true } : {}),
      icon: node.icon,
      ...(node.keywords && { keywords: node.keywords }),
      name: node.label,
      note: node.description,
      slug: node.value,
      ...(root === undefined ? {} : { title: `${root} › ${node.label}` }),
    });
  }

  return options;
}
