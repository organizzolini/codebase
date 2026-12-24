import { createElement } from "react";

import { NAME_SEPARATOR } from "../../../../../../../../../calendar-frame/events-api.constants";
import { TagIcon } from "../../../../../../../../../calendar-page/components/index-calendar/components/tag-icon/tag-icon";
import { TagLead } from "../../../../../../../../../calendar-page/components/index-calendar/components/tag-lead/tag-lead";
import {
  EVENT_COUNT_FORMAT,
  EVENT_COUNT_NOUNS,
} from "../../../../../../../filter-strip/hooks/use-filter-query/event-filter-fields.constants";
import { TAG_FIELD_PREFIX } from "../../../../../../../filter-strip/hooks/use-filter-query/event-filters.constants";
import { DERIVED_GROUPS } from "../../../../../../../group-strip/hooks/use-group-query/event-groups.constants";
import {
  isMetricLayout,
  readOpeningLayout,
} from "../../layout-names.utilities";

import {
  calendarSearchSchema,
  pageSearchSchema,
} from "./calendar-search.schemas";

import type {
  FacetFieldsFragment,
  FacetValueFieldsFragment,
} from "../../../../../../../../../../graphql/generated/operations";
import type {
  EventGroupLevelInput,
  TagMenuFlag,
} from "../../../../../../../../../calendar-frame/events-api.types";
import type { EventFilterOption } from "../../../../../../../filter-strip/hooks/use-filter-query/event-filters.types";
import type { EventGroupField } from "../../../../../../../group-strip/hooks/use-group-query/event-groups.types";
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
      id: `${TAG_FIELD_PREFIX}${facet.id}`,
      isDefault: facet.isDefaultGroup,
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

/**
 * The route reloads for what the layout it opens on reads of the search, not for a sky or strip change, or a look.
 */
export function getCalendarReloadKey(
  search: Readonly<Record<string, unknown>>,
): string {
  const read = readCalendarSearch(search);
  const layout = readOpeningLayout(read.layout);
  // With no window to measure the link reads as the month, which reads none of these.
  const isTable = layout === "table";
  const isMetric = isMetricLayout(layout);

  return JSON.stringify({
    ...read,
    fold: undefined,
    layout,
    "layout.ad": undefined,
    "layout.colors": isTable ? read["layout.colors"] : undefined,
    "layout.compare": isMetric ? read["layout.compare"] : undefined,
    "layout.scale": layout === "timeline" ? read["layout.scale"] : undefined,
    "layout.symbols": undefined,
    limit: isTable ? read.limit : undefined,
    open: undefined,
    page: isTable ? read.page : undefined,
    "select.columns": isTable ? read["select.columns"] : undefined,
    "select.metrics": isMetric ? read["select.metrics"] : undefined,
  });
}

/**
 * The grouping every view starts with when the link names none: the default fields.
 */
export function getDefaultGrouping(
  fields: readonly EventGroupField[],
): readonly EventGroupLevelInput[] {
  const grouping: EventGroupLevelInput[] = [];

  // A loop rather than filter callbacks keeps the call stacks shallow.
  for (const field of fields) {
    if (field.isDefault === true && field.menus.isGroupable) {
      grouping.push({ field: field.id });
    }
  }

  return grouping;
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
 * Reads the calendar's own search parameters, leaving out the backdrop's, so a sky change does not re-render the page.
 */
export function readCalendarSearch(
  search: Readonly<Record<string, unknown>>,
): CalendarSearch {
  return pageSearchSchema.parse(search);
}

/**
 * Keeps the levels that make sense: one per field the data has, holding only its own values.
 */
export function resolveEventGrouping(
  grouping: readonly EventGroupLevelInput[],
  fields: readonly EventGroupField[],
): EventGroupLevelInput[] {
  const resolved: EventGroupLevelInput[] = [];
  const used = new Set<string>();

  for (const level of grouping) {
    // A loop rather than `find` keeps the call stack shallow.
    for (const field of fields) {
      if (field.id !== level.field || used.has(field.id)) {
        continue;
      }

      const next = namesWholeField(level, field)
        ? { field: field.id }
        : resolvePicks(level.tags ?? [], field);

      if (next !== undefined) {
        resolved.push(next);
        used.add(field.id);
      }
    }
  }

  return resolved;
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
 * Whether a level means its whole field: it picks nothing, or the field itself.
 */
function namesWholeField(
  { tags }: EventGroupLevelInput,
  { id }: EventGroupField,
): boolean {
  return (
    !id.startsWith(TAG_FIELD_PREFIX) ||
    !tags?.length ||
    tags.includes(id.slice(TAG_FIELD_PREFIX.length))
  );
}

/**
 * A level's picks among the field's own values, each once; the whole field when they are every one.
 */
function resolvePicks(
  tags: readonly string[],
  field: EventGroupField,
): EventGroupLevelInput | undefined {
  const known = new Set<string>();
  const kept: string[] = [];

  // Loops rather than callbacks keep the call stack shallow.
  for (const { id } of field.values) {
    known.add(id);
  }

  for (const tag of new Set(tags)) {
    if (known.has(tag)) {
      kept.push(tag);
    }
  }

  if (kept.length === 0) {
    return undefined;
  }

  return kept.length === known.size
    ? { field: field.id }
    : { field: field.id, tags: kept };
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
