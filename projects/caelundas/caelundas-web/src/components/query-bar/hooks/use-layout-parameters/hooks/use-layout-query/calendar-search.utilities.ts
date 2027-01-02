import { createElement } from "react";

import { NAME_SEPARATOR } from "../../../../../calendar-frame/events-api.constants";
import { AttributeLead } from "../../../../../calendar-page/components/index-calendar/components/attribute-lead/attribute-lead";
import {
  EVENT_COUNT_FORMAT,
  EVENT_COUNT_NOUNS,
} from "../../../../query-string.constants";
import { readDisplay } from "../../../../query-string.utilities";
import {
  isMetricLayout,
  isPagedLayout,
  readOpeningLayout,
} from "../../layout-names.utilities";

import { calendarSearchSchema } from "./calendar-search.schemas";

import type {
  AttributeValue,
  ValuedAttribute,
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
  valuedAttribute: ValuedAttribute,
  offered: readonly AttributeValue[],
): EventFilterOption[] {
  const options: EventFilterOption[] = [];

  for (const value of offered) {
    const fullName = `${valuedAttribute.name}${NAME_SEPARATOR}${value.name}`;
    const keywords = [
      value.name,
      fullName,
      `${valuedAttribute.name} ${value.name}`,
    ];

    for (const heading of [valuedAttribute.section, value.section]) {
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
 * The fields events group by: one per attribute in catalog order, then the start's and the end's periods, derived from each event.
 */
export function createEventGroupFields(
  valuedAttributes: readonly ValuedAttribute[],
): EventGroupField[] {
  const attributeFields: EventGroupField[] = [];
  const derivedFields: EventGroupField[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const valuedAttribute of valuedAttributes) {
    if (valuedAttribute.isDerived) {
      derivedFields.push({
        description: describeField(valuedAttribute),
        eventField: valuedAttribute.eventField,
        icon: createFieldIcon(valuedAttribute),
        id: valuedAttribute.id,
        isDerived: true,
        label: valuedAttribute.name,
        menuLabel: valuedAttribute.periodName,
        menus: toMenus(valuedAttribute),
        options: [],
        period: valuedAttribute.period,
        values: [],
      });

      continue;
    }

    attributeFields.push({
      description: describeField(valuedAttribute),
      ...(valuedAttribute.eventField && {
        eventField: valuedAttribute.eventField,
      }),
      icon: createFieldIcon(valuedAttribute),
      id: valuedAttribute.id,
      isDefault: valuedAttribute.isDefaultGroup,
      isDerived: false,
      label: valuedAttribute.name,
      menus: toMenus(valuedAttribute),
      options: createAttributeOptions(valuedAttribute, valuedAttribute.values),
      section: valuedAttribute.section,
      values: valuedAttribute.values,
    });
  }

  return [...attributeFields, ...derivedFields];
}

/**
 * The icon of an attribute field, drawn beside its field's name.
 */
export function createFieldIcon(valuedAttribute: ValuedAttribute): ReactNode {
  return createElement(AttributeLead, {
    icon: valuedAttribute.icon ?? undefined,
    label: valuedAttribute.name,
  });
}

/**
 * What an attribute field means: its note from the attribute data, or one derived from its name for a field with none.
 */
export function describeField(valuedAttribute: ValuedAttribute): string {
  return (
    valuedAttribute.note ??
    `The ${valuedAttribute.name.toLowerCase()} of the event`
  );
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
  const isPaged = isPagedLayout(layout);
  const isMetric = isMetricLayout(layout);

  return JSON.stringify({
    ...read,
    // Only colors on the table and comparing on a metric layout are read.
    colors: isPaged ? readDisplay(read.display).colors : undefined,
    compare: isMetric ? readDisplay(read.display).compare : undefined,
    display: undefined,
    layout,
    notifications: undefined,
    open: undefined,
    pagination: isPaged ? read.pagination : undefined,
    // Whole, as only the metrics table tells its columns from its metrics.
    selecting: isPaged || isMetric ? read.selecting : undefined,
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
function toMenus(valuedAttribute: ValuedAttribute): EventGroupField["menus"] {
  return {
    isFilterable: valuedAttribute.isFilterable,
    isGroupable: valuedAttribute.isGroupable,
    isSelectable: valuedAttribute.isSelectable,
    isSortable: valuedAttribute.isSortable,
  };
}
