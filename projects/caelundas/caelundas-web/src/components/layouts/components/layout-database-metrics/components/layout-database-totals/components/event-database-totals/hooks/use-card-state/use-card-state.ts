import type { MetricGroup } from "../../../../../../../../../calendar-frame/events-api.types";
import type { TotalsCardState } from "../../components/totals-group-list/totals-group-list.types";
import type { UseCardStateResult } from "./use-card-state.types";

// 🧩 Hook

/**
 * Says whether a totals card opens, is open, and what it holds.
 */
export function useCardState(): UseCardStateResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { toCardState };
}

// 🔏 Private Functions

/**
 * Says whether a group can open into subgroups and is open now, with the subgroups it has loaded.
 */
function toCardState(
  group: Readonly<MetricGroup>,
  expanded: ReadonlySet<string>,
): TotalsCardState {
  const children = group.children ?? [];
  const isExpandable = group.hasChildren ?? children.length > 0;

  return {
    children,
    isExpandable,
    open: isExpandable && expanded.has(group.id),
  };
}
