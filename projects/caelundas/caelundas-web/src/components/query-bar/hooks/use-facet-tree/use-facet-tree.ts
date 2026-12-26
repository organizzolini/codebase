import { createElement, useMemo } from "react";

import { NAME_SEPARATOR } from "../../../calendar-frame/events-api.constants";
import { getSelectedColumnIds } from "../../../calendar-frame/events-api.utilities";
import { AttributeIcon } from "../../../calendar-page/components/index-calendar/components/attribute-icon/attribute-icon";
import { isOfferedGroup } from "../use-group-query/event-group-layouts.utilities";
import { EVENT_TIME_LOOKS } from "../use-group-query/event-groups.constants";
import { createEventGroupFields } from "../use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";

import {
  FACET_MENUS,
  HEADING_PREFIX,
  SECTION_PREFIX,
} from "./use-facet-tree.constants";

import type { EventGroupField } from "../use-group-query/event-groups.types";
import type {
  DateEdge,
  PeriodRow,
  SectionedRow,
  UseFacetTreeProperties,
  UseFacetTreeResult,
} from "./use-facet-tree.types";
import type { QueryCatalogOption } from "@codebase/presentation";

// 🧩 Hook

/**
 * Builds the option tree of a menu: headings, then fields, then the values the menu's flag offers, by section.
 */
export function useFacetTree(
  properties: Readonly<UseFacetTreeProperties>,
): UseFacetTreeResult {
  const {
    capability,
    facets,
    isLimited = false,
    layout,
    selected,
  } = properties;

  // 🪝 Hooks
  const fields = useMemo(() => createEventGroupFields(facets), [facets]);
  const items = useMemo(() => {
    const sectioned: SectionedRow[] = [];
    const periods: PeriodRow[] = [];
    const listed = listFields(
      keepOfferedFields(fields, layout),
      capability,
      isLimited ? getSelectedColumnIds(selected) : undefined,
    );

    for (const field of listed) {
      const row = toFieldRow(
        field,
        nestBySection(
          toValueRows(field, capability),
          `${SECTION_PREFIX}${field.id}:`,
        ),
        capability,
      );

      if (row === undefined) continue;

      if (field.isDerived && field.eventField !== undefined) {
        periods.push({ eventField: field.eventField, row });
      } else {
        sectioned.push({ row, section: field.section });
      }
    }

    return attachDateRows(nestBySection(sectioned, HEADING_PREFIX), periods);
  }, [capability, fields, isLimited, layout, selected]);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { fields, items };
}

// 🔏 Private Functions

/**
 * The rows, then a Date folder holding each date's periods, in the fields' order.
 */
function attachDateRows(
  rows: readonly QueryCatalogOption[],
  periods: readonly PeriodRow[],
): QueryCatalogOption[] {
  const edges = new Map<string, DateEdge>();

  for (const { eventField, row } of periods) {
    const edge = edges.get(eventField.slug) ?? { children: [], eventField };

    edges.set(eventField.slug, edge);
    edge.children.push(row);
  }

  const dates: QueryCatalogOption[] = [];

  for (const edge of edges.values()) {
    dates.push(toDateFolder(edge));
  }

  if (dates.length === 0) {
    return [...rows];
  }

  return [
    ...rows,
    {
      children: dates,
      folder: true,
      icon: createElement(AttributeIcon, { name: "calendar" }),
      keywords: ["Date"],
      name: "Date",
      note: "Periods an event starts in or ends in.",
      slug: "date",
    },
  ];
}

/**
 * The fields the layout offers, less its unoffered date groups.
 */
function keepOfferedFields(
  fields: readonly EventGroupField[],
  layout: UseFacetTreeProperties["layout"],
): readonly EventGroupField[] {
  if (layout === undefined) {
    return fields;
  }

  const kept: EventGroupField[] = [];

  // A loop rather than `filter` keeps the call stack shallow.
  for (const field of fields) {
    if (isOfferedGroup(field.id, layout)) {
      kept.push(field);
    }
  }

  return kept;
}

/**
 * The fields the capability lists: attribute fields, among the selected ones when limited, and the Group menu's periods.
 */
function listFields(
  fields: readonly EventGroupField[],
  capability: UseFacetTreeProperties["capability"],
  selected: readonly string[] | undefined,
): EventGroupField[] {
  const flag = FACET_MENUS[capability];
  const listed: EventGroupField[] = [];

  // A loop rather than `filter` keeps the call stack shallow.
  for (const field of fields) {
    if (!field.isDerived) {
      if (selected === undefined || selected.includes(field.id)) {
        listed.push(field);
      }
    } else if (
      capability === "group" &&
      field.eventField !== undefined &&
      field.menus[flag]
    ) {
      listed.push(field);
    }
  }

  return listed;
}

/**
 * Rows under a folder for each section, where its first row falls; rows with none stay beside.
 */
function nestBySection(
  sectioned: readonly SectionedRow[],
  prefix: string,
): QueryCatalogOption[] {
  const rows: QueryCatalogOption[] = [];
  const folders = new Map<string, QueryCatalogOption[]>();

  for (const { row, section } of sectioned) {
    if (typeof section !== "string") {
      rows.push(row);
      continue;
    }

    let children = folders.get(section);

    if (children === undefined) {
      children = [];
      folders.set(section, children);
      rows.push({
        children,
        defaultOpen: true,
        folder: true,
        keywords: [section],
        name: section,
        slug: `${prefix}${section}`,
      });
    }

    children.push(row);
  }

  return rows;
}

/** A date's folder of periods, as the answer says it unless the site draws its own. */
function toDateFolder({
  children,
  eventField,
}: Readonly<DateEdge>): QueryCatalogOption {
  const { icon, name, note, slug } = {
    ...eventField,
    ...EVENT_TIME_LOOKS[eventField.slug],
  };

  return {
    children,
    folder: true,
    icon: createElement(AttributeIcon, { name: icon ?? "calendar" }),
    keywords: [name],
    name,
    ...(note !== null && { note }),
    slug: `edge:${slug}`,
  };
}

/**
 * One field's row with its values beneath it, left out when the menu offers neither.
 */
function toFieldRow(
  field: EventGroupField,
  children: QueryCatalogOption[],
  capability: UseFacetTreeProperties["capability"],
): QueryCatalogOption | undefined {
  const offered = field.menus[FACET_MENUS[capability]];

  if (!offered && children.length === 0) {
    return undefined;
  }

  return {
    ...(children.length === 0 ? {} : { children }),
    ...(offered ? {} : { folder: true }),
    ...(field.icon === undefined ? {} : { icon: field.icon }),
    keywords: [field.label, field.section].filter(
      (word) => typeof word === "string",
    ),
    name: field.menuLabel ?? field.label,
    note: field.description,
    slug: field.id,
  };
}

/**
 * The values the menu lists under a field: the Filter and Group menus', as none is a column or a sort.
 */
function toValueRows(
  field: EventGroupField,
  capability: UseFacetTreeProperties["capability"],
): SectionedRow[] {
  const rows: SectionedRow[] = [];

  if (capability !== "filter" && capability !== "group") {
    return rows;
  }

  for (const [index, value] of field.values.entries()) {
    const option = field.options[index];

    if (value[FACET_MENUS[capability]] && option !== undefined) {
      rows.push({
        row: {
          icon: option.icon,
          keywords: option.keywords,
          name: value.name,
          note: [value.note, option.description].filter(Boolean).join(" · "),
          slug: value.id,
          title: `${field.label}${NAME_SEPARATOR}${value.name}`,
        },
        section: value.section,
      });
    }
  }

  return rows;
}
