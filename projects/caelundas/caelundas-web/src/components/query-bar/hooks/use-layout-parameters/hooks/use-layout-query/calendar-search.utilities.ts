import { createElement } from "react";
import { ZodError } from "zod";

import { NAME_SEPARATOR } from "../../../../../calendar-frame/events-api.constants";
import { AttributeIcon } from "../../../../../calendar-page/components/index-calendar/components/attribute-icon/attribute-icon";
import { AttributeLead } from "../../../../../calendar-page/components/index-calendar/components/attribute-lead/attribute-lead";
import {
  EVENT_COUNT_FORMAT,
  EVENT_COUNT_NOUNS,
} from "../../../../query-string.constants";
import { readDisplay } from "../../../../query-string.utilities";
import {
  isMetricLayout,
  readOpeningLayout,
} from "../../layout-names.utilities";

import { calendarSearchSchema } from "./calendar-search.schemas";

import type {
  FacetFieldsFragment,
  FacetValueFieldsFragment,
} from "../../../../../calendar-frame/events-api.types";
import type {
  EventFilterOption,
  EventGroupField,
} from "../../../use-group-query/event-groups.types";
import type { CalendarSearch } from "./calendar-search.types";
import type { ReactNode } from "react";

// 🌎 Public Functions

/**
 * Lists a field's offered values as options in rank order, searchable by field and headings.
 */
export function createAttributeOptions(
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
      icon: createElement(AttributeLead, {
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
 * The fields events group by: one per attribute field in facet order, then the start's and the end's periods, derived from each event.
 */
export function createEventGroupFields(
  facets: readonly FacetFieldsFragment[],
): EventGroupField[] {
  const attributeFields: EventGroupField[] = [];
  const derivedFields: EventGroupField[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const facet of facets) {
    if (facet.isDerived) {
      derivedFields.push({
        description: describeField(facet),
        eventField: facet.eventField,
        icon: createElement(AttributeIcon, { name: facet.icon ?? "clock" }),
        id: facet.id,
        isDerived: true,
        label: facet.name,
        menuLabel: facet.periodName,
        menus: toMenus(facet),
        options: [],
        period: facet.period,
        values: [],
      });

      continue;
    }

    attributeFields.push({
      description: describeField(facet),
      ...(facet.eventField && { eventField: facet.eventField }),
      icon: createFieldIcon(facet),
      id: facet.id,
      isDefault: facet.isDefaultGroup,
      isDerived: false,
      label: facet.name,
      menus: toMenus(facet),
      options: createAttributeOptions(facet, facet.values),
      section: facet.section,
      values: facet.values,
    });
  }

  return [...attributeFields, ...derivedFields];
}

/**
 * The icon of an attribute field, drawn beside its field's name.
 */
export function createFieldIcon(facet: FacetFieldsFragment): ReactNode {
  return createElement(AttributeLead, {
    icon: facet.icon ?? undefined,
    label: facet.name,
  });
}

/**
 * What an attribute field means: its note from the attribute data, or one derived from its name for a field with none.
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
    compare: isMetric ? readDisplay(read.display).compare : undefined,
    display: undefined,
    fold: undefined,
    layout,
    open: undefined,
    page: isTable ? read.page : undefined,
    // Whole, as only the metrics table tells its columns from its metrics.
    select: isTable || isMetric ? read.select : undefined,
    size: isTable ? read.size : undefined,
  });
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
