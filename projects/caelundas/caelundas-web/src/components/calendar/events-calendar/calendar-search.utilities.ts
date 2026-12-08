import { createElement } from "react";

import {
  EVENT_COUNT_FORMAT,
  EVENT_COUNT_NOUNS,
} from "../../querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-fields.constants";
import { TagLead } from "../../tags/tag-lead/tag-lead";

import {
  calendarSearchSchema,
  pageSearchSchema,
} from "./calendar-search.schemas";

import type {
  FacetFieldsFragment,
  FacetValueFieldsFragment,
} from "../../../graphql/generated/operations";
import type { EventFilterOption } from "../../querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { CalendarSearch } from "./calendar-search.types";
import type {
  OfferedValue,
  TagMenuFlag,
} from "./components/calendar-loader/calendar-records.types";
import type { ReactNode } from "react";

// 🌎 Public Functions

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
 * Lists a root's offered tags as options in tree order, labeled by name, or by path where two tags share a name.
 */
export function createTagOptions(
  facet: FacetFieldsFragment,
  offered: readonly OfferedValue[],
): EventFilterOption[] {
  const options: EventFilterOption[] = [];
  // The tag first seen under each name: another tag with that name, not the same tag listed under a second parent, makes the name ambiguous.
  const seen = new Map<string, string>();
  const shared = new Set<string>();

  for (const value of facet.values) {
    const first = seen.get(value.name) ?? value.id;

    if (first !== value.id) {
      shared.add(value.name);
    }

    seen.set(value.name, first);
  }

  for (const { folder, value } of offered) {
    // Written here rather than through a function, which would be one more
    // call on every stack beneath.
    options.push({
      data: {
        alsoUnder: value.alsoUnder,
        depth: value.depth - 1,
        folder,
        name: value.name,
        ...(typeof value.note === "string" ? { note: value.note } : {}),
      },
      description: `${String(value.count)} ${EVENT_COUNT_NOUNS[EVENT_COUNT_FORMAT.select(value.count)]}`,
      icon: createElement(TagLead, {
        icon: value.icon ?? undefined,
        id: value.id,
        label: value.name,
      }),
      keywords: [value.name, value.path],
      label: shared.has(value.name) ? value.path : value.name,
      value: value.id,
    });
  }

  return options;
}

/**
 * What a tag root means: its note from the tag data, or one derived from its name for a root with none.
 */
export function describeRoot(facet: FacetFieldsFragment): string {
  return facet.note ?? `The ${facet.name.toLowerCase()} of the event`;
}

/**
 * The route reloads for a calendar's search change, not a sky, metrics or folded-strips one, which the layouts and strips read themselves.
 */
export function getCalendarReloadKey(
  search: Readonly<Record<string, unknown>>,
): string {
  return JSON.stringify({
    ...readCalendarSearch(search),
    fold: undefined,
    "layout.ad": undefined,
    "layout.compare": undefined,
    "select.metrics": undefined,
  });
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
 * Reads the calendar's own search parameters, leaving out the backdrop's, so a sky change does not re-render the page.
 */
export function readCalendarSearch(
  search: Readonly<Record<string, unknown>>,
): CalendarSearch {
  return pageSearchSchema.parse(search);
}

/**
 * Reads every search parameter, one schema; a bad value falls back to its default.
 */
export function validateCalendarSearch(
  search: Readonly<Record<string, unknown>>,
): CalendarSearch {
  return calendarSearchSchema.parse(search);
}

// 🔏 Private Functions
