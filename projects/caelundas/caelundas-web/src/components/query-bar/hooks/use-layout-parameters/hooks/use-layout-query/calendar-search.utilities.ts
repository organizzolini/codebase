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
import type { TagMenuFlag } from "../../../../../calendar-frame/events-api.types";
import type {
  EventFilterOption,
  EventGroupField,
} from "../../../use-group-query/event-groups.types";
import type { CalendarSearch } from "./calendar-search.types";
import type { ReactNode } from "react";

// 🌎 Public Functions

/**
 * The fields events group by: one per tag field in facet order, then the start's and the end's periods, derived from each event.
 */
export function createEventGroupFields(
  facets: readonly FacetFieldsFragment[],
): EventGroupField[] {
  const tagFields: EventGroupField[] = [];
  const derivedFields: EventGroupField[] = [];

  const tagged = new Set<string>();

  for (const facet of facets) {
    if (!facet.isDerived) {
      tagged.add(facet.id);
    }
  }

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const facet of facets) {
    if (facet.isDerived) {
      // A tag field of the same name, such as duration, stands for it.
      if (tagged.has(facet.id)) {
        continue;
      }

      derivedFields.push({
        description: describeField(facet),
        ...findDerivedField(facet),
        id: facet.id,
        isDerived: true,
        label: facet.name,
        menus: toMenus(facet),
        options: [],
        values: [],
      });

      continue;
    }

    tagFields.push({
      description: describeField(facet),
      icon: createFieldIcon(facet),
      id: facet.id,
      isDefault: facet.isDefaultGroup,
      isDerived: false,
      label: facet.name,
      menus: toMenus(facet),
      options: createTagOptions(facet, listOfferedValues(facet.values)),
      section: facet.section,
      values: facet.values,
    });
  }

  return [...tagFields, ...derivedFields];
}

/**
 * The icon of a tag field, drawn beside its field's name.
 */
export function createFieldIcon(facet: FacetFieldsFragment): ReactNode {
  return createElement(TagLead, {
    icon: facet.icon ?? undefined,
    label: facet.name,
  });
}

/**
 * Lists a field's offered values as options in rank order, searchable by field and headings.
 */
export function createTagOptions(
  facet: FacetFieldsFragment,
  offered: readonly FacetValueFieldsFragment[],
): EventFilterOption[] {
  const options: EventFilterOption[] = [];

  for (const value of offered) {
    const fullName = `${facet.name}${NAME_SEPARATOR}${value.name}`;
    const keywords = [value.name, fullName, `${facet.name} ${value.name}`];

    for (const heading of [facet.section, value.section]) {
      if (typeof heading === "string") {
        keywords.push(heading);
      }
    }

    // Written here rather than through a function, which would be one more
    // call on every stack beneath.
    options.push({
      data: {
        name: value.name,
        ...(typeof value.note === "string" ? { note: value.note } : {}),
        ...(typeof value.section === "string"
          ? { section: value.section }
          : {}),
      },
      description: `${String(value.count)} ${EVENT_COUNT_NOUNS[EVENT_COUNT_FORMAT.select(value.count)]}`,
      icon: createElement(TagLead, {
        icon: value.icon ?? undefined,
        id: value.id,
        label: fullName,
      }),
      keywords,
      label: value.name,
      value: value.id,
    });
  }

  return options;
}

/**
 * What a tag field means: its note from the tag data, or one derived from its name for a field with none.
 */
export function describeField(facet: FacetFieldsFragment): string {
  return facet.note ?? `The ${facet.name.toLowerCase()} of the event`;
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

/**
 * The values a menu lists: those its flag offers, every one when none is named.
 */
export function listOfferedValues(
  values: readonly FacetValueFieldsFragment[],
  flag?: TagMenuFlag,
): FacetValueFieldsFragment[] {
  const listed: FacetValueFieldsFragment[] = [];

  // A loop rather than a callback keeps the call stacks shallow.
  for (const value of values) {
    if (flag === undefined || value[flag]) {
      listed.push(value);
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
 * The edge, period label and icon of a derived field; one with no period has no edge.
 */
function findDerivedField(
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
 * The menus a field's own flags offer it in.
 */
function toMenus(facet: FacetFieldsFragment): EventGroupField["menus"] {
  return {
    isFilterable: facet.isFilterable,
    isGroupable: facet.isGroupable,
    isSelectable: facet.isSelectable,
    isSortable: facet.isSortable,
  };
}
