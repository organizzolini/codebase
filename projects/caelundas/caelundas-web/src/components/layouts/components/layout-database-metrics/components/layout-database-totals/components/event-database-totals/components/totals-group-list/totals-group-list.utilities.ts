import type { MetricGroup } from "../../../../../../../../../calendar-frame/events-api.types";
import type { TotalsCardState } from "./totals-group-list.types";

// 🌎 Public Functions

/**
 * Says whether a group can open into subgroups and is open now, with the subgroups it has loaded.
 */
export function toCardState(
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

// 🔏 Private Functions
