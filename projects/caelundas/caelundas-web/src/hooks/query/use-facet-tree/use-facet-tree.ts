import { createElement, useMemo } from "react";

import { ZODIAC_DIMENSIONS } from "../../../components/events/event-menu/event-menu.constants";
import {
  EVENT_COUNT_FORMAT,
  EVENT_COUNT_NOUNS,
} from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-fields.constants";
import { TAG_FIELD_PREFIX } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.constants";
import { ALL_TAGS_FIELD } from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-group-fields.constants";
import { isOfferedGroup } from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-group-layouts.utilities";
import {
  DERIVED_EDGES,
  DERIVED_GROUPS,
} from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.constants";
import {
  SHARED_SEPARATOR,
  TAG_PARENT,
} from "../../../components/querying/query-bar/components/group-strip/group-strip.constants";
import { getSelectedColumnIds } from "../../../components/querying/query-bar/components/query-data/components/data-api/events-api.utilities";
import {
  createEventGroupFields,
  listOfferedValues,
} from "../../../components/querying/query-bar/components/query-data/components/data-search/calendar-search.utilities";
import { TagIcon } from "../../../components/tags/tag-icon/tag-icon";
import { TagLead } from "../../../components/tags/tag-lead/tag-lead";

import { FACET_MENUS } from "./use-facet-tree.constants";

import type { EventGroupField } from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { TagItemRow } from "../../../components/querying/query-bar/components/group-strip/group-strip.types";
import type {
  OfferedValue,
  TagMenuFlag,
} from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { FacetValueFieldsFragment } from "../../../graphql/generated/operations";
import type {
  UseFacetTreeProperties,
  UseFacetTreeResult,
} from "./use-facet-tree.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Builds the option tree of a menu from the facets, listing the roots and tags the generated flag of its capability offers.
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
    const rows = buildTree(
      listFields(
        keepOfferedFields(fields, layout),
        capability,
        isLimited ? getSelectedColumnIds(selected) : undefined,
      ),
      capability,
    );

    // The Sort and Select lists hold only the Tag row; they offer no derived period.
    return capability === "group"
      ? rows
      : rows.filter((row) => row.value === ALL_TAGS_FIELD);
  }, [capability, fields, isLimited, layout, selected]);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { fields, items };
}

// 🔏 Private Functions

/**
 * The Tag row, then a Date folder of the During, Start and End rows that have periods, each period in picker order.
 */
function attachDateRows(
  roots: readonly CascaderNode[],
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

  const rows: CascaderNode[] =
    roots.length === 0
      ? []
      : [
          {
            ...TAG_PARENT,
            children: [...roots],
            icon: createElement(TagIcon, { name: "tags" }),
          },
        ];

  if (dates.length > 0) {
    rows.push({
      children: dates,
      data: { folder: true },
      description: "Periods an event covers, starts in or ends in.",
      icon: createElement(TagIcon, { name: "calendar" }),
      keywords: ["Date"],
      label: "Date",
      value: "date",
    });
  }

  return rows;
}

/**
 * The tree: each field the capability lists as a row, tags beneath each root.
 */
function buildTree(
  fields: readonly EventGroupField[],
  capability: UseFacetTreeProperties["capability"],
): CascaderNode[] {
  const { flag, leaves } = FACET_MENUS[capability];
  const roots: CascaderNode[] = [];
  const periods = new Map<string, CascaderNode>();

  // Loops rather than callbacks keep the call stacks shallow; every callee is a leaf.
  for (const field of fields) {
    const offered = listOfferedValues(
      pickCandidates(field.values, leaves),
      flag,
    );
    const children = nestTagItems(
      dropListedRows(
        toTagItemRows(offered, describeTagItems(offered), leaves),
        leaves,
      ),
    );
    const item = toFieldItem(field, children, flag);

    if (item !== undefined) {
      if (flag === "isGroupable" && field.id.startsWith(TAG_FIELD_PREFIX)) {
        item.value = field.id.slice(TAG_FIELD_PREFIX.length);
      }

      if (field.edge === undefined) {
        roots.push(item);
      } else {
        periods.set(field.id, item);
      }
    }
  }

  return attachDateRows(roots, periods);
}

/**
 * What each offered tag says beneath its name: its note, event count and other parents.
 */
function describeTagItems(offered: readonly OfferedValue[]): string[] {
  const descriptions: string[] = [];

  for (const { value } of offered) {
    const parents: string[] = [];

    for (const path of value.alsoUnder) {
      parents.push(path.split(" / ").at(-1) ?? path);
    }

    descriptions.push(
      [
        ...(typeof value.note === "string" ? [value.note] : []),
        `${String(value.count)} ${EVENT_COUNT_NOUNS[EVENT_COUNT_FORMAT.select(value.count)]}`,
        ...(parents.length === 0 ? [] : [`also ${parents.join(", ")}`]),
      ].join(" · "),
    );
  }

  return descriptions;
}

/**
 * Drops a repeated tag and the rows beneath it when a menu lists each tag once.
 */
function dropListedRows(
  rows: readonly TagItemRow[],
  leaves: boolean,
): TagItemRow[] {
  const kept: TagItemRow[] = [];
  const listed = new Set<string>();
  let skipBelow: number | undefined;

  for (const row of rows) {
    if (skipBelow !== undefined && row.depth > skipBelow) {
      continue;
    }

    skipBelow = !leaves && listed.has(row.id) ? row.depth : undefined;

    if (skipBelow === undefined) {
      listed.add(row.id);
      kept.push(row);
    }
  }

  return kept;
}

/**
 * Whether the selected columns name the root or a tag of it that has tags beneath; every root when none are given.
 */
function isSelected(
  field: EventGroupField,
  selected: readonly string[] | undefined,
): boolean {
  if (selected === undefined || selected.includes(field.id)) {
    return true;
  }

  for (const node of field.nodes) {
    if (selected.includes(node.id)) {
      return true;
    }
  }

  return false;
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
 * The fields the capability lists: a derived one where its flag is on, a tag root with tags beneath unless the Group menu.
 */
function listFields(
  fields: readonly EventGroupField[],
  capability: UseFacetTreeProperties["capability"],
  selected: readonly string[] | undefined,
): EventGroupField[] {
  const { flag } = FACET_MENUS[capability];
  const listed: EventGroupField[] = [];

  // A loop rather than `filter` keeps the call stack shallow.
  for (const field of fields) {
    if (field.id.startsWith(TAG_FIELD_PREFIX)) {
      if (
        capability === "group" ||
        (field.levels.length > 0 && isSelected(field, selected))
      ) {
        listed.push(field);
      }
    } else if (field.edge !== undefined && field.menus[flag]) {
      listed.push(field);
    }
  }

  return listed;
}

/**
 * Nests rows depth first under each parent, a Sign root's Element, Modality and Polarity inside its Zodiac.
 */
function nestTagItems(rows: readonly TagItemRow[]): CascaderNode[] {
  const roots: CascaderNode[] = [];
  // The last row seen at each depth, which the next one deeper joins.
  const parents: CascaderNode[] = [];

  // Element, Modality and Polarity, listed beside Zodiac, sit one step deeper: inside it, after its signs.
  let shift = 0;
  let zodiac = false;

  for (const row of rows) {
    if (row.depth === 1) {
      shift = zodiac && ZODIAC_DIMENSIONS.includes(row.node.label) ? 1 : 0;
      zodiac ||= row.node.label === "Zodiac";
    }

    const depth = row.depth + shift;
    const parent = parents[depth - 1];

    if (parent === undefined) {
      roots.push(row.node);
    } else {
      parent.children = [...(parent.children ?? []), row.node];
    }

    parents[depth] = row.node;
    parents.length = depth + 1;
  }

  return roots;
}

/**
 * The tags a menu may list: every one, or only those with tags beneath them.
 */
function pickCandidates(
  values: readonly FacetValueFieldsFragment[],
  leaves: boolean,
): FacetValueFieldsFragment[] {
  const candidates: FacetValueFieldsFragment[] = [];

  for (const [index, value] of values.entries()) {
    if (leaves || (values[index + 1]?.depth ?? 0) > value.depth) {
      candidates.push(value);
    }
  }

  return candidates;
}

/**
 * One field's row: its tags beneath it, left out when the menu offers neither a tag root nor a tag in it.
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
    keywords: [field.label],
    label: field.menuLabel ?? field.label,
    value: field.id,
  };
}

/**
 * Each offered tag as a row at its depth, a shared tag's value holding its path.
 */
function toTagItemRows(
  offered: readonly OfferedValue[],
  descriptions: readonly string[],
  shared: boolean,
): TagItemRow[] {
  const rows: TagItemRow[] = [];

  for (const [index, { folder, value }] of offered.entries()) {
    const isShared = shared && value.alsoUnder.length > 0;

    rows.push({
      depth: value.depth,
      id: value.id,
      node: {
        ...(folder ? { data: { folder: true } } : {}),
        description: descriptions[index] ?? "",
        icon: createElement(TagLead, {
          icon: value.icon ?? undefined,
          id: value.id,
          label: value.name,
        }),
        keywords: [value.name, value.path],
        label: value.name,
        value: isShared
          ? `${value.id}${SHARED_SEPARATOR}${value.path}`
          : value.id,
      },
    });
  }

  return rows;
}
