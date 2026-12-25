import { createElement, useMemo } from "react";

import { NAME_SEPARATOR } from "../../../calendar-frame/events-api.constants";
import { getSelectedColumnIds } from "../../../calendar-frame/events-api.utilities";
import { TagIcon } from "../../../calendar-page/components/index-calendar/components/tag-icon/tag-icon";
import { isOfferedGroup } from "../use-group-query/event-group-layouts.utilities";
import {
  DERIVED_EDGES,
  DERIVED_GROUPS,
} from "../use-group-query/event-groups.constants";
import { createEventGroupFields } from "../use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";

import {
  FACET_MENUS,
  HEADING_PREFIX,
  SECTION_PREFIX,
} from "./use-facet-tree.constants";

import type { EventGroupField } from "../use-group-query/event-groups.types";
import type {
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
    const tagged: SectionedRow[] = [];
    const periods = new Map<string, QueryCatalogOption>();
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

      if (field.edge === undefined) {
        tagged.push({ row, section: field.section });
      } else {
        periods.set(field.id, row);
      }
    }

    return attachDateRows(nestBySection(tagged, HEADING_PREFIX), periods);
  }, [capability, fields, isLimited, layout, selected]);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { fields, items };
}

// 🔏 Private Functions

/**
 * The rows, then a Date folder of the During, Start and End rows that have periods, each period in picker order.
 */
function attachDateRows(
  rows: readonly QueryCatalogOption[],
  periods: ReadonlyMap<string, QueryCatalogOption>,
): QueryCatalogOption[] {
  const dates: QueryCatalogOption[] = [];

  // Walking the catalog, not the facets, fixes the order whatever the API sends.
  for (const edge of ["during", "start", "end"] as const) {
    const children: QueryCatalogOption[] = [];

    for (const group of DERIVED_GROUPS) {
      const row = periods.get(group.id);

      if (group.edge === edge && row !== undefined) {
        children.push(row);
      }
    }

    if (children.length > 0) {
      const { description, icon, label, value } = DERIVED_EDGES[edge];

      dates.push({
        children,
        folder: true,
        icon: createElement(TagIcon, { name: icon }),
        keywords: [label],
        name: label,
        note: description,
        slug: value,
      });
    }
  }

  if (dates.length === 0) {
    return [...rows];
  }

  return [
    ...rows,
    {
      children: dates,
      folder: true,
      icon: createElement(TagIcon, { name: "calendar" }),
      keywords: ["Date"],
      name: "Date",
      note: "Periods an event covers, starts in or ends in.",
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
 * The fields the capability lists: tag fields, among the selected ones when limited, and the Group menu's periods.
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
      field.edge !== undefined &&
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
