import type { SortLevelInput } from "../../../../../../graphql/generated/operations";
import type {
  EventGrouping,
  TagMenuFlag,
} from "../../../../../calendar-frame/events-api.types";
import type { QueryParameters } from "../../../../components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.types";
import type { EventGroupField } from "../../../use-group-query/event-groups.types";
import type { UseUnofferedTagsResult } from "./use-unoffered-tags.types";

// 🧩 Hook

/**
 * Gives the link without the tags a menu leaves out: its columns, grouping and sorts, and what the link changes to drop them.
 */
export function useUnofferedTags(): UseUnofferedTagsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    cleanColumns,
    cleanGrouping,
    cleanSorts,
    dropUnofferedTags,
  };
}

// 🔏 Private Functions

/**
 * The columns without the unoffered ones, none for the defaults; the same list when none was left out.
 */
function cleanColumns(
  columns: readonly string[] | undefined,
  unoffered: ReadonlySet<string>,
): readonly string[] | undefined {
  const kept: string[] = [];

  for (const column of columns ?? []) {
    if (!unoffered.has(column)) {
      kept.push(column);
    }
  }

  if (columns === undefined || isSame(kept, columns)) {
    return columns;
  }

  return kept.length === 0 ? undefined : kept;
}

/**
 * The grouping without the unoffered tags, emptied levels going; the same list when none was left out.
 */
function cleanGrouping(
  grouping: EventGrouping | undefined,
  unoffered: ReadonlySet<string>,
): EventGrouping | undefined {
  const kept: (readonly string[])[] = [];

  for (const level of grouping ?? []) {
    const next = keepPicks(level, unoffered);

    if (next.length > 0) {
      kept.push(next);
    }
  }

  if (grouping === undefined || isSame(kept, grouping)) {
    return grouping;
  }

  return kept.length === 0 ? undefined : kept;
}

/**
 * The sorts without those by an unoffered tag, none when all went; the same list when none was left out.
 */
function cleanSorts(
  sorts: readonly SortLevelInput[] | undefined,
  unoffered: ReadonlySet<string>,
): readonly SortLevelInput[] | undefined {
  const kept: SortLevelInput[] = [];

  for (const sort of sorts ?? []) {
    if (!isUnofferedSort(sort, unoffered)) {
      kept.push(sort);
    }
  }

  if (sorts === undefined || isSame(kept, sorts)) {
    return sorts;
  }

  return kept.length === 0 ? undefined : kept;
}

/**
 * What the link changes to drop the tags a menu leaves out; nothing when none is named.
 */
function dropUnofferedTags(
  search: Readonly<QueryParameters>,
  fields: readonly EventGroupField[],
): Partial<QueryParameters> | undefined {
  const clean = {
    group: cleanGrouping(search.group, listUnoffered(fields, "isGroupable")),
    select: cleanColumns(search.select, listUnoffered(fields, "isSelectable")),
    sort: cleanSorts(search.sort, listUnoffered(fields, "isSortable")),
  };
  const change: Partial<QueryParameters> = {};

  for (const key of ["select", "group", "sort"] as const) {
    if (clean[key] !== search[key]) {
      Object.assign(change, { [key]: clean[key] });
    }
  }

  return Object.keys(change).length === 0 ? undefined : change;
}

/**
 * Whether two lists hold the same items in the same places.
 */
function isSame(left: readonly unknown[], right: readonly unknown[]): boolean {
  if (left.length !== right.length) {
    return false;
  }

  for (const [index, item] of left.entries()) {
    if (item !== right[index]) {
      return false;
    }
  }

  return true;
}

/**
 * Whether a sort is by a tag the Sort menu leaves out.
 */
function isUnofferedSort(
  sort: SortLevelInput,
  unoffered: ReadonlySet<string>,
): boolean {
  return unoffered.has(sort.field);
}

/**
 * The picks without the unoffered ones; the same list when none was left out.
 */
function keepPicks<Pick extends null | number | string>(
  picks: readonly Pick[],
  unoffered: ReadonlySet<string>,
): readonly Pick[] {
  const kept: Pick[] = [];

  for (const pick of picks) {
    if (typeof pick !== "string" || !unoffered.has(pick)) {
      kept.push(pick);
    }
  }

  return kept.length === picks.length ? picks : kept;
}

/**
 * The ids of the tags a menu leaves out, roots included.
 */
function listUnoffered(
  fields: readonly EventGroupField[],
  flag: TagMenuFlag,
): Set<string> {
  const unoffered = new Set<string>();

  for (const field of fields) {
    // A derived root is no tag, and its id, such as duration, may name a column.
    if (field.isDerived) {
      continue;
    }

    if (!field.menus[flag]) {
      unoffered.add(field.id);
    }

    for (const value of field.values) {
      if (!value[flag]) {
        unoffered.add(value.id);
      }
    }
  }

  return unoffered;
}
