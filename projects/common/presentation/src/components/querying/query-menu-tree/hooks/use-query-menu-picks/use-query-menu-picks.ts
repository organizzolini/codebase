import {
  hasBox,
  listLeaves,
  toNextPicks,
} from "../../query-menu-tree.utilities";

import type { QueryMenuRow } from "../../query-menu-tree.types";
import type {
  UseQueryMenuPicksOptions,
  UseQueryMenuPicksResult,
} from "./use-query-menu-picks.types";

// 🧩 Hook

/**
 * Turns presses into picks, holding back those that a cap rules out.
 */
export function useQueryMenuPicks(
  rows: readonly QueryMenuRow[],
  options: Readonly<UseQueryMenuPicksOptions>,
): UseQueryMenuPicksResult {
  const { limit, multiple, onValueChange, relations, value, verb } = options;

  // 🪝 Hooks

  // 🏗 Setup
  const state = { limit, multiple, picked: value };
  const isOverLimit = (row: QueryMenuRow): boolean =>
    row.isDisabled !== true &&
    !row.isBranch &&
    row.node.input === undefined &&
    !value.includes(row.node.value) &&
    limit?.blocks([row.node.value]) === true;
  // A branch whose box the cap rules out; the row still opens and closes.
  const isCapped = (row: QueryMenuRow): boolean => {
    const { checkable, value: own } = row.node;

    if (row.isDisabled === true || !row.isBranch) {
      return false;
    }

    if (!hasBox(row.node, multiple)) {
      return false;
    }

    if (checkable === "leaves") {
      return (
        listLeaves(row.node).length > 0 && toNextPicks(row, state) === undefined
      );
    }

    return !value.includes(own) && limit?.blocks([own]) === true;
  };
  const isBlocked = (row: QueryMenuRow): boolean =>
    row.isDisabled === true || isOverLimit(row);
  const reason = rows.some((row) => isOverLimit(row) || isCapped(row))
    ? limit?.reason
    : undefined;
  const shared = relations ?? (multiple ? { onValueChange, value } : undefined);
  const ellipsis =
    verb === undefined || shared === undefined
      ? undefined
      : {
          limit,
          onValueChange: shared.onValueChange,
          picked: shared.value,
          verb,
        };

  // 💪 Handlers
  const pick = (row: QueryMenuRow): void => {
    const next = isCapped(row) ? undefined : toNextPicks(row, state);

    if (next !== undefined) {
      onValueChange(next);
    }
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return { ellipsis, isBlocked, isCapped, pick, reason };
}
