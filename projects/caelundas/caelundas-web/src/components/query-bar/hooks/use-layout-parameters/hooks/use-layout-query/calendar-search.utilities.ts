import { createElement } from "react";
import { ZodError } from "zod";

import { NAME_SEPARATOR } from "../../../../../calendar-frame/events-api.constants";
import { TagIcon } from "../../../../../calendar-page/components/index-calendar/components/tag-icon/tag-icon";
import { TagLead } from "../../../../../calendar-page/components/index-calendar/components/tag-lead/tag-lead";
import {
  EVENT_COUNT_FORMAT,
  EVENT_COUNT_NOUNS,
} from "../../../../query-string.constants";
import {
  readDisplay,
  readSelectedColumns,
  readSelectedMetrics,
} from "../../../../query-string.utilities";
import { DERIVED_GROUPS } from "../../../use-group-query/event-groups.constants";
import {
  isMetricLayout,
  readOpeningLayout,
} from "../../layout-names.utilities";

import { calendarSearchSchema } from "./calendar-search.schemas";

import type {
  FacetFieldsFragment,
  FacetValueFieldsFragment,
} from "../../../../../../graphql/generated/operations";
import type {
  EventGrouping,
  OfferedValue,
  TagMenuFlag,
} from "../../../../../calendar-frame/events-api.types";
import type {
  EventFilterOption,
  EventGroupField,
  GroupNodeOption,
} from "../../../use-group-query/event-groups.types";
import type { CalendarSearch } from "./calendar-search.types";
import type { ReactNode } from "react";

// 🌎 Public Functions

/**
 * The fields events group by: one per tag root in facet order, then the start's and the end's periods, derived from each event.
 */
export function createEventGroupFields(
  facets: readonly FacetFieldsFragment[],
): EventGroupField[] {
  const tagFields: EventGroupField[] = [];
  const derivedFields: EventGroupField[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const facet of facets) {
    if (facet.isDerived) {
      derivedFields.push({
        description: describeRoot(facet),
        ...findDerivedRoot(facet),
        id: facet.id,
        isDerived: true,
        label: facet.name,
        levels: [],
        menus: toMenus(facet),
        nodes: [],
        options: [],
        values: [],
      });

      continue;
    }

    const levels: string[][] = [];

    for (const value of facet.values) {
      const names = levels[value.depth - 1] ?? [];

      names.push(value.name);
      levels[value.depth - 1] = names;
    }

    tagFields.push({
      description: describeRoot(facet),
      icon: createRootIcon(facet),
      id: facet.id,
      isDerived: false,
      label: facet.name,
      levels: levels.map((names) => [...new Set(names)]),
      menus: toMenus(facet),
      nodes: listGroupNodes(facet.values),
      options: createTagOptions(listOfferedValues(facet.values)),
      values: facet.values,
    });
  }

  return [...tagFields, ...derivedFields];
}

/**
 * The icon of a tag root, drawn beside its field's name.
 */
export function createRootIcon(facet: FacetFieldsFragment): ReactNode {
  return createElement(TagLead, {
    icon: facet.icon ?? undefined,
    label: facet.name,
  });
}

/**
 * Lists a root's offered tags as options in tree order, each labeled as the API answers it.
 */
export function createTagOptions(
  offered: readonly OfferedValue[],
): EventFilterOption[] {
  const options: EventFilterOption[] = [];

  for (const { folder, value } of offered) {
    // Written here rather than through a function, which would be one more
    // call on every stack beneath.
    options.push({
      data: {
        depth: value.depth - 1,
        folder,
        name: value.name,
        parents: value.parents,
        ...(typeof value.note === "string" ? { note: value.note } : {}),
        path: value.path,
      },
      description: `${String(value.count)} ${EVENT_COUNT_NOUNS[EVENT_COUNT_FORMAT.select(value.count)]}`,
      icon: createElement(TagLead, {
        icon: value.icon ?? undefined,
        id: value.id,
        label: value.names.join(NAME_SEPARATOR),
      }),
      keywords: [value.name, value.names.join(NAME_SEPARATOR)],
      label: value.name,
      value: value.id,
    });
  }

  return options;
}

/**
 * The grouping a link naming none stands for: the groupable tag roots, then each depth beneath them.
 */
export function defaultGroup(fields: readonly EventGroupField[]): string[][] {
  const roots: string[] = [];
  // The groupable tags at each depth beneath a root, across every root; depth 1 first.
  const beneath: (Set<string> | undefined)[] = [];

  // Loops rather than filter callbacks keep the call stacks shallow.
  for (const field of fields) {
    if (!field.isDerived && field.menus.isGroupable) {
      roots.push(field.id);
      collectGroupableBeneath(field.values, beneath);
    }
  }

  const levels = roots.length === 0 ? [] : [roots];

  for (const tags of beneath) {
    if (tags !== undefined && tags.size > 0) levels.push([...tags]);
  }

  return levels;
}

/** Where a link is wrong and why; nothing for another failure. */
export function describeLinkError(error: unknown): string | undefined {
  // The router wraps what refused a link; the API's own failures carry no cause.
  if (!(error instanceof Error && error.cause instanceof ZodError)) {
    return undefined;
  }

  const reasons: string[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const { message, path } of error.cause.issues) {
    const [parameter] = path;

    reasons.push(
      parameter === undefined ? message : `${String(parameter)}: ${message}`,
    );
  }

  return reasons.join("\n");
}

/**
 * What a tag root means: its note from the tag data, or one derived from its name for a root with none.
 */
export function describeRoot(facet: FacetFieldsFragment): string {
  return facet.note ?? `The ${facet.name.toLowerCase()} of the event`;
}

/**
 * The route reloads for what the layout it opens on reads of the search, not for a sky or strip change, or a look.
 */
export function getCalendarReloadKey(search: Readonly<CalendarSearch>): string {
  // By key, so a link reads alike in whatever order it lists them.
  const read: CalendarSearch = Object.fromEntries(
    Object.entries(readCalendarSearch(search)).toSorted(([left], [right]) =>
      left.localeCompare(right),
    ),
  );
  const layout = readOpeningLayout(read.layout);
  // With no window to measure the link reads as the month, which reads none of these.
  const isTable = layout === "table";
  const isMetric = isMetricLayout(layout);

  return JSON.stringify({
    ...read,
    // Only colors on the table and comparing on a metric layout are read.
    colors: isTable ? readDisplay(read.display).colors : undefined,
    columns: isTable ? readSelectedColumns(read.select) : undefined,
    compare: isMetric ? readDisplay(read.display).compare : undefined,
    display: undefined,
    fold: undefined,
    layout,
    metrics: isMetric ? readSelectedMetrics(read.select) : undefined,
    open: undefined,
    page: isTable ? read.page : undefined,
    select: undefined,
    size: isTable ? read.size : undefined,
  });
}

/** Whether a grouping is the default's levels. */
export function isDefaultGroup(
  grouping: EventGrouping,
  standard: EventGrouping,
): boolean {
  return JSON.stringify(grouping) === JSON.stringify(standard);
}

/**
 * The tags a menu lists: those its flag offers, and a folder for each other with one offered beneath.
 */
export function listOfferedValues(
  values: readonly FacetValueFieldsFragment[],
  flag?: TagMenuFlag,
): OfferedValue[] {
  const listed: OfferedValue[] = [];

  // Loops rather than callbacks keep the call stacks shallow.
  for (const [index, value] of values.entries()) {
    if (flag === undefined || value[flag]) {
      listed.push({ folder: false, value });
      continue;
    }

    for (const below of values.slice(index + 1)) {
      if (below.depth <= value.depth) {
        break;
      }

      if (below[flag]) {
        listed.push({ folder: true, value });
        break;
      }
    }
  }

  return listed;
}

/**
 * The link's search less the backdrop's keys, so a sky change does not re-render the page.
 */
export function readCalendarSearch(
  search: Readonly<CalendarSearch>,
): CalendarSearch {
  return Object.fromEntries(
    Object.entries(search).filter(([key]) => !key.startsWith("skyfield")),
  );
}

/**
 * Reads every search parameter; a link it cannot read throws.
 */
export function validateCalendarSearch(
  search: Readonly<Record<string, unknown>>,
): CalendarSearch {
  return calendarSearchSchema.parse(search);
}

// 🔏 Private Functions

/**
 * Adds a root's groupable tags into the depth-indexed sets beneath it.
 */
function collectGroupableBeneath(
  values: readonly FacetValueFieldsFragment[],
  beneath: (Set<string> | undefined)[],
): void {
  for (const value of values) {
    if (!value.isGroupable) {
      continue;
    }

    const index = value.depth - 1;
    const level = beneath[index] ?? new Set<string>();

    level.add(value.id);
    beneath[index] = level;
  }
}

/**
 * The edge, period label and icon of a derived root; one with no period has no edge.
 */
function findDerivedRoot(
  facet: FacetFieldsFragment,
): Pick<EventGroupField, "edge" | "icon" | "menuLabel"> {
  // A loop rather than `find` keeps the call stack shallow.
  for (const group of DERIVED_GROUPS) {
    if (group.id === facet.id) {
      return {
        edge: group.edge,
        icon: createElement(TagIcon, { name: facet.icon ?? group.icon }),
        menuLabel: group.periodLabel,
      };
    }
  }

  return { icon: createElement(TagIcon, { name: facet.icon ?? "clock" }) };
}

/**
 * The tags with tags beneath them, from a root's tags in tree order, each with the note and icon to show.
 */
function listGroupNodes(
  values: readonly FacetValueFieldsFragment[],
): GroupNodeOption[] {
  const nodes: GroupNodeOption[] = [];
  // The last tag seen at each depth, which the next one deeper sits beneath.
  const above: string[] = [];

  for (const [index, value] of values.entries()) {
    above[value.depth] = value.id;

    if ((values[index + 1]?.depth ?? 0) > value.depth) {
      nodes.push({
        count: value.count,
        depth: value.depth,
        icon: createElement(TagLead, {
          icon: value.icon ?? undefined,
          id: value.id,
          label: value.names.join(NAME_SEPARATOR),
        }),
        id: value.id,
        name: value.name,
        names: value.names,
        ...(typeof value.note === "string" ? { note: value.note } : {}),
        parentId: above[value.depth - 1] ?? null,
        path: value.path,
      });
    }
  }

  return nodes;
}

/**
 * The menus a root's own flags offer it in.
 */
function toMenus(facet: FacetFieldsFragment): EventGroupField["menus"] {
  return {
    isFilterable: facet.isFilterable,
    isGroupable: facet.isGroupable,
    isSelectable: facet.isSelectable,
    isSortable: facet.isSortable,
  };
}
