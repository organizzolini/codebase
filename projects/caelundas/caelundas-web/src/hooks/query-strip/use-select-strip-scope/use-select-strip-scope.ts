import { getSelectedColumnIds } from "../../../components/querying/query-bar/components/query-data/components/data-api/events-api.utilities";
import { SORT_OPTIONS } from "../../../components/querying/query-bar/components/sort-strip/sort-strip.constants";

import type { EventGroupField } from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type {
  QuerySortKey,
  QuerySortLevel,
} from "../../../components/querying/query-bar/components/sort-strip/sort-strip.types";
import type { UseSelectStripScopeResult } from "./use-select-strip-scope.types";

// 🧩 Hook

/**
 * Gives how the selected columns scope the other strips: the sorts, sort keys and tag roots that fit them.
 */
export function useSelectStripScope(): UseSelectStripScopeResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    dropHiddenSorts,
    getSelectedColumnIds,
    restrictGroupFields,
    restrictSortKeys,
  };
}

// 🔏 Private Functions

/**
 * The sorts left once columns are unselected: Tags, Event count and metrics stay, the rest only with their column; none for the default.
 */
function dropHiddenSorts(
  sorts: readonly QuerySortLevel[] | undefined,
  selected: readonly string[],
  fields: readonly EventGroupField[],
): readonly QuerySortLevel[] | undefined {
  if (sorts === undefined) {
    return undefined;
  }

  const keys = restrictSortKeys(selected);
  const roots = restrictGroupFields(fields, selected);
  const kept: QuerySortLevel[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const sort of sorts) {
    if (isSortOfColumn(sort, keys, roots)) {
      kept.push(sort);
    }
  }

  if (kept.length === sorts.length) {
    return sorts;
  }

  return kept.length === 0 ? undefined : kept;
}

/**
 * Whether a sort needs no column, or the one it orders by is among those offered.
 */
function isSortOfColumn(
  sort: QuerySortLevel,
  keys: readonly QuerySortKey[],
  roots: readonly EventGroupField[],
): boolean {
  const key = sort.sortKey;

  if (key === "METRIC") {
    return true;
  }

  if (key !== "TAG") {
    return keys.includes(key);
  }

  return roots.some(
    (root) =>
      root.id === sort.tag || root.nodes.some((node) => node.id === sort.tag),
  );
}

/**
 * The tag roots a sort may rank by: those selected, or only their selected tags.
 */
function restrictGroupFields(
  fields: readonly EventGroupField[],
  selected: readonly string[],
): EventGroupField[] {
  const kept: EventGroupField[] = [];

  for (const field of fields) {
    if (selected.includes(field.id)) {
      kept.push(field);
      continue;
    }

    const nodes = field.nodes.filter((node) => selected.includes(node.id));

    if (nodes.length > 0) {
      kept.push({ ...field, nodes });
    }
  }

  return kept;
}

/**
 * The sort keys for the selected columns: Tags and Event count, then each of Name, Start, End and Duration with its column.
 */
function restrictSortKeys(
  selected: readonly string[],
): readonly QuerySortKey[] {
  const offered: Readonly<Partial<Record<QuerySortKey, boolean>>> = {
    COUNT: true,
    DURATION: selected.includes("duration"),
    END: selected.includes("end"),
    NAME: selected.includes("name"),
    ORDER: true,
    START: selected.includes("start"),
  };
  const keys: QuerySortKey[] = [];

  for (const option of SORT_OPTIONS) {
    if (offered[option.key] === true) {
      keys.push(option.key);
    }
  }

  return keys;
}
