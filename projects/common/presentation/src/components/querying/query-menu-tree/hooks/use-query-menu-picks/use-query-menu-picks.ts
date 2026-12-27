import type {
  QueryMenuEllipsis,
  QueryMenuRow,
} from "../../query-menu-tree.types";
import type {
  UseQueryMenuPicksOptions,
  UseQueryMenuPicksResult,
} from "./use-query-menu-picks.types";
import { useMenuValues } from "../use-menu-values/use-menu-values";

// 🧩 Hook

/**
 * Turns presses into picks, holding back those that a cap rules out.
 */
export function useQueryMenuPicks(
  rows: readonly QueryMenuRow[],
  options: Readonly<UseQueryMenuPicksOptions>,
): UseQueryMenuPicksResult {
  const { limit, multiple, onValueChange, value } = options;

  // 🪝 Hooks
  const { hasBox, listLeaves, listValues, toggleAll, toggleValue } =
    useMenuValues();

  // 🏗 Setup
  // Worked out once for the rows drawn: leaves past a cap, and branches whose
  // box the cap rules out, which still open and close.
  const overLimit = new Set<string>();
  const capped = new Set<string>();

  for (const row of rows) {
    const { isBranch, isDisabled, key, node } = row;
    const canPick = isBranch
      ? hasBox(node, multiple)
      : node.input === undefined;

    if (isDisabled === true || !canPick || limit === undefined) {
      continue;
    }

    const stands =
      isBranch && node.checkable === "leaves"
        ? listValues(listLeaves(node))
        : [node.value];
    const missing = stands.filter((entry) => !value.includes(entry));

    if (missing.length > 0 && limit.blocks(missing)) {
      (isBranch ? capped : overLimit).add(key);
    }
  }

  const reason =
    overLimit.size > 0 || capped.size > 0 ? limit?.reason : undefined;
  // 💪 Handlers
  const pick = (row: QueryMenuRow): void => {
    if (capped.has(row.key)) {
      return;
    }

    const { node } = row;
    let next: string[] | undefined;

    if (row.isBranch && node.checkable === "leaves") {
      next = toggleAll(value, listValues(listLeaves(node)), limit);
    } else {
      next = multiple ? toggleValue(value, node.value) : [node.value];
    }

    if (next !== undefined) {
      onValueChange(next);
    }
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    ellipsis: toEllipsis(options),
    isBlocked: (row) => row.isDisabled === true || overLimit.has(row.key),
    isCapped: (row) => capped.has(row.key),
    pick,
    reason,
  };
}

// 🔏 Private Functions

/** What ellipsis menus share: the tree's own picks, or the ones it is given. */
function toEllipsis({
  limit,
  multiple,
  onValueChange,
  relations,
  value,
  verb,
}: Readonly<UseQueryMenuPicksOptions>): QueryMenuEllipsis | undefined {
  const shared = relations ?? (multiple ? { onValueChange, value } : undefined);

  return verb === undefined || shared === undefined
    ? undefined
    : {
        limit,
        onValueChange: shared.onValueChange,
        picked: shared.value,
        verb,
      };
}
