import { SHARED_SEPARATOR } from "../../components/group-strip/group-strip.constants";
import { ALL_TAGS_FIELD } from "../../components/group-strip/hooks/use-group-query/event-groups.constants";

import { TAG_NODE_DATA } from "./use-group-strip-items.constants";

import type { FacetValueFieldsFragment } from "../../../../graphql/generated/operations";
import type { UseGroupStripItemsResult } from "./use-group-strip-items.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Reads what the rows of the Group, Sort and Filter menus hold.
 */
export function useGroupStripItems(): UseGroupStripItemsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    isOfferedRow,
    isPickedRow,
    toRowValues,
    toTaggedIds,
    toTagId,
  };
}

// 🔏 Private Functions

/**
 * Whether a row can be ticked: any but a folder, which only opens its tags.
 */
function isOfferedRow(node: Readonly<CascaderNode>): boolean {
  return TAG_NODE_DATA.safeParse(node.data).data?.folder !== true;
}

/**
 * Whether a row is a pick: a tag or derived period, not the Tags row or a folder.
 */
function isPickedRow(node: Readonly<CascaderNode>): boolean {
  return isOfferedRow(node) && node.value !== ALL_TAGS_FIELD;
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
