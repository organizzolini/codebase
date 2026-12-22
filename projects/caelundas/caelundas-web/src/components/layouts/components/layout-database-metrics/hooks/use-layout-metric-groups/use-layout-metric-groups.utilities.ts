import { getPendingContents } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/use-group-levels.utilities";

import type {
  LoadedGroup,
  MetricGroup,
} from "../../../../../calendar-frame/events-api.types";
import type { PendingContents } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/use-group-levels.types";
import type { QuerySortLevel } from "../../../../../query-bar/components/sort-strip/sort-strip.types";

// 🌎 Public Functions

/**
 * The loaded groups as the metrics tree: no values means no data, and an unloaded level means no children.
 */
export function toMetricGroups(
  groups: readonly LoadedGroup[],
  view: Readonly<{
    expanded: ReadonlySet<string>;
    failed: ReadonlySet<string>;
  }>,
): MetricGroup[] {
  const roots: MetricGroup[] = [];
  const pending = groups.map((group) => ({ group, into: roots })).toReversed();

  // A loop rather than recursion keeps the call stack flat however deep the tree goes.
  for (let item = pending.pop(); item !== undefined; item = pending.pop()) {
    const { group, into } = item;
    // Read before the unloaded children become undefined, which would hide what they wait for.
    const waiting = toPendingField(group, view);
    const children: MetricGroup[] | undefined =
      group.children === null ? undefined : [];

    into.push({
      ...(children === undefined ? {} : { children }),
      hasChildren: group.hasChildren,
      id: group.id,
      isPreview: false,
      key: group.key,
      label: group.label,
      level: group.level,
      ...waiting,
      path: null,
      ...(group.previews === undefined ? {} : { previews: group.previews }),
      rank: null,
      values: group.values ?? [],
    });

    if (children !== undefined) {
      pending.push(
        ...(group.children ?? [])
          .map((child) => ({ group: child, into: children }))
          .toReversed(),
      );
    }
  }

  return roots;
}

/**
 * The sorts the client applies: the leading metric ones; the API's order holds from the first other.
 */
export function toMetricSort(
  sort: readonly QuerySortLevel[] | undefined,
): QuerySortLevel[] {
  const levels = sort ?? [];
  const other = levels.findIndex((level) => level.sortKey !== "METRIC");

  return levels.slice(0, other === -1 ? levels.length : other);
}

// 🔏 Private Functions

/**
 * What an open group with subgroups still waits for, as a field that is absent when nothing waits.
 */
function toPendingField(
  group: Readonly<LoadedGroup>,
  view: Readonly<{
    expanded: ReadonlySet<string>;
    failed: ReadonlySet<string>;
  }>,
): { pending?: PendingContents } {
  const pending = getPendingContents(group, {
    count: group.count,
    failed: view.failed,
    isOpen: group.hasChildren && view.expanded.has(group.id),
  });

  return pending === null ? {} : { pending };
}
