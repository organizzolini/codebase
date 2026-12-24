import { createElement, useMemo } from "react";

import { getSelectedColumnIds } from "../../../calendar-frame/events-api.utilities";
import { TagIcon } from "../../../calendar-page/components/index-calendar/components/tag-icon/tag-icon";
import { TAG_FIELD_PREFIX } from "../../components/filter-strip/hooks/use-filter-query/event-filters.constants";
import { isOfferedGroup } from "../../components/group-strip/hooks/use-group-query/event-group-layouts.utilities";
import {
  DERIVED_EDGES,
  DERIVED_GROUPS,
} from "../../components/group-strip/hooks/use-group-query/event-groups.constants";
import { createEventGroupFields } from "../../components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";
import { useGroupStripItems } from "../use-group-strip-items/use-group-strip-items";

import { FACET_MENUS } from "./use-facet-tree.constants";

import type { TagMenuFlag } from "../../../calendar-frame/events-api.types";
import type { EventFilterOption } from "../../components/filter-strip/hooks/use-filter-query/event-filters.types";
import type { EventGroupField } from "../../components/group-strip/hooks/use-group-query/event-groups.types";
import type { SectionedNode } from "../use-group-strip-items/use-group-strip-items.types";
import type {
  UseFacetTreeProperties,
  UseFacetTreeResult,
} from "./use-facet-tree.types";
import type { CascaderNode } from "@codebase/presentation";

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
  const { nestBySection } = useGroupStripItems();
  const fields = useMemo(() => createEventGroupFields(facets), [facets]);
  /** Each listed field under its heading, with its values in Group. */
  const items = useMemo(() => {
    const flag = FACET_MENUS[capability];
    const tagged: SectionedNode[] = [];
    const periods = new Map<string, CascaderNode>();
    const listed = listFields(
      keepOfferedFields(fields, layout),
      capability,
      isLimited ? getSelectedColumnIds(selected) : undefined,
    );

    for (const field of listed) {
      const item = toFieldItem(
        field,
        nestBySection(
          toValueEntries(field, capability),
          `section:${field.id}:`,
        ),
        flag,
      );

      if (item === undefined) {
        continue;
      }

      if (capability === "group" && field.id.startsWith(TAG_FIELD_PREFIX)) {
        item.value = field.id.slice(TAG_FIELD_PREFIX.length);
      }

      if (field.edge === undefined) {
        tagged.push({ node: item, section: field.section });
      } else {
        periods.set(field.id, item);
      }
    }

    return attachDateRows(nestBySection(tagged, "heading:"), periods);
  }, [capability, fields, isLimited, layout, nestBySection, selected]);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { fields, items };
}

// 🔏 Private Functions

/**
 * A Date folder of the During, Start and End rows that have periods, each period in picker order.
 */
function attachDateRows(
  rows: readonly CascaderNode[],
  periods: ReadonlyMap<string, CascaderNode>,
): CascaderNode[] {
  const dates: CascaderNode[] = [];

  // Walking the catalog, not the facets, fixes the order whatever the API sends.
  for (const edge of ["during", "start", "end"] as const) {
    const children: CascaderNode[] = [];

    for (const group of DERIVED_GROUPS) {
      const node = periods.get(group.id);

      if (group.edge === edge && node !== undefined) {
        children.push(node);
      }
    }

    if (children.length > 0) {
      const { description, icon, label, value } = DERIVED_EDGES[edge];

      dates.push({
        children,
        data: { folder: true },
        description,
        icon: createElement(TagIcon, { name: icon }),
        keywords: [label],
        label,
        value,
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
      data: { folder: true },
      description: "Periods an event covers, starts in or ends in.",
      icon: createElement(TagIcon, { name: "calendar" }),
      keywords: ["Date"],
      label: "Date",
      value: "date",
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
    if (field.id.startsWith(TAG_FIELD_PREFIX)) {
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
 * One field's row with its values beneath it, left out when the menu offers neither.
 */
function toFieldItem(
  field: EventGroupField,
  children: readonly CascaderNode[],
  flag: TagMenuFlag,
): CascaderNode | undefined {
  const offered = field.menus[flag];

  if (
    field.id.startsWith(TAG_FIELD_PREFIX) &&
    !offered &&
    children.length === 0
  ) {
    return undefined;
  }

  return {
    ...(children.length === 0 ? {} : { children: [...children] }),
    ...(offered ? {} : { data: { folder: true } }),
    description: field.description,
    ...(field.icon === undefined ? {} : { icon: field.icon }),
    keywords: [field.label, field.section].filter(
      (word) => typeof word === "string",
    ),
    label: field.menuLabel ?? field.label,
    value: field.id,
  };
}

/**
 * The values the menu lists under a field: only the Group menu's, as none is a column or a sort.
 */
function toValueEntries(
  field: EventGroupField,
  capability: UseFacetTreeProperties["capability"],
): SectionedNode[] {
  const entries: SectionedNode[] = [];

  if (capability !== "group") {
    return entries;
  }

  for (const [index, value] of field.values.entries()) {
    const option = field.options[index];

    if (value[FACET_MENUS[capability]] && option !== undefined) {
      entries.push({
        node: toValueItem(option, value.note),
        section: value.section,
      });
    }
  }

  return entries;
}

/**
 * One value's row: its note and event count beneath its name, its icon and what search finds it by.
 */
function toValueItem(
  option: EventFilterOption,
  note: null | string | undefined,
): CascaderNode {
  return {
    description: [note, option.description].filter(Boolean).join(" · "),
    ...(option.icon === undefined ? {} : { icon: option.icon }),
    ...(option.keywords === undefined ? {} : { keywords: option.keywords }),
    label: option.label,
    value: option.value,
  };
}
