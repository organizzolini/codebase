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
  // A leaves branch whose box the cap keeps from changing anything.
  const isCapped = (row: QueryMenuRow): boolean =>
    row.isDisabled !== true &&
    row.isBranch &&
    row.node.checkable === "leaves" &&
    hasBox(row.node, multiple) &&
    listLeaves(row.node).length > 0 &&
    toNextPicks(row, state) === undefined;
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
    const next = toNextPicks(row, state);

    if (next !== undefined) {
      onValueChange(next);
    }
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return { ellipsis, isBlocked, pick, reason };
}
