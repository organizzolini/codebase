import { createElement } from "react";

import { TAG_FOLDER } from "../../../components/controls/filter-tag-editor/filter-tag-editor.constants";
import { ZODIAC_DIMENSIONS } from "../../../components/events/event-query-menu/event-query-menu.constants";
import {
  EVENT_COUNT_FORMAT,
  EVENT_COUNT_NOUNS,
} from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-fields.constants";
import { TAG_FIELD_PREFIX } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.constants";
import { ALL_TAGS_FIELD } from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-group-fields.constants";
import { SHARED_SEPARATOR } from "../../../components/querying/query-bar/components/group-strip/group-strip.constants";
import { TagLead } from "../../../components/tags/tag-lead/tag-lead";

import type {
  OfferedValue,
  TagMenuFlag,
} from "../../../components/calendar/events-calendar/components/calendar-loader/calendar-records.types";
import type { EventGroupField } from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { TagItemRow } from "../../../components/querying/query-bar/components/group-strip/group-strip.types";
import type { FacetValueFieldsFragment } from "../../../graphql/generated/operations";
import type { UseGroupStripItemsResult } from "./use-group-strip-items.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Gives the leaves the Group menu strings together into its rows, and reads what its rows hold.
 */
export function useGroupStripItems(): UseGroupStripItemsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    describeTagItems,
    dropListedRows,
    isOfferedRow,
    isPickedRow,
    nestTagItems,
    nestZodiacNodes,
    pickCandidates,
    toFieldItem,
    toRowValues,
    toTaggedIds,
    toTagId,
    toTagItemRows,
  };
}

// 🔏 Private Functions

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
 * Whether a row can be ticked: any but a folder, which only opens its tags.
 */
function isOfferedRow(node: Readonly<CascaderNode>): boolean {
  return TAG_FOLDER.safeParse(node.data).data?.folder !== true;
}

/**
 * Whether a row is a pick: a tag or derived period, not the Tags row or a folder.
 */
function isPickedRow(node: Readonly<CascaderNode>): boolean {
  return isOfferedRow(node) && node.value !== ALL_TAGS_FIELD;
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
 * Nests Element, Modality and Polarity inside Zodiac after its signs; without Zodiac, unchanged.
 */
function nestZodiacNodes(nodes: readonly CascaderNode[]): CascaderNode[] {
  const kept: CascaderNode[] = [];
  const moved: CascaderNode[] = [];
  let zodiac = -1;

  for (const node of nodes) {
    if (ZODIAC_DIMENSIONS.includes(node.label)) {
      moved.push(node);
    } else {
      kept.push(node);
      zodiac = node.label === "Zodiac" ? kept.length - 1 : zodiac;
    }
  }

  const target = kept[zodiac];

  if (target === undefined || moved.length === 0) {
    return [...nodes];
  }

  kept[zodiac] = {
    ...target,
    children: [...(target.children ?? []), ...moved],
  };

  return kept;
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
 * One tag root's row: its tags beneath it, left out when the menu offers neither it nor a tag in it.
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
 * The list's values for ticked ids: every row of a tag under several parents.
 */
function toRowValues(
  ids: readonly string[],
  fields: readonly Readonly<{ values: readonly FacetValueFieldsFragment[] }>[],
): string[] {
  const values: string[] = [];
  const shared = new Set<string>();

  for (const field of fields) {
    for (const value of field.values) {
      if (ids.includes(value.id) && value.alsoUnder.length > 0) {
        shared.add(value.id);
        values.push(`${value.id}${SHARED_SEPARATOR}${value.path}`);
      }
    }
  }

  for (const id of ids) {
    if (!shared.has(id)) {
      values.push(id);
    }
  }

  return values;
}

/**
 * The tag ids a click leaves ticked, a tag under several parents being one tag.
 */
function toTaggedIds(
  next: readonly string[],
  previous: readonly string[],
): string[] {
  const before = new Set<string>();
  const changed = new Set<string>();
  const ticked = new Set<string>();

  for (const value of previous) {
    before.add(toTagId(value));

    if (!next.includes(value)) {
      changed.add(toTagId(value));
    }
  }

  for (const value of next) {
    if (!before.has(toTagId(value)) || !changed.has(toTagId(value))) {
      ticked.add(toTagId(value));
    }
  }

  return [...ticked];
}

/**
 * The tag id a row's value holds.
 */
function toTagId(value: string): string {
  return value.split(SHARED_SEPARATOR)[0] ?? value;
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
