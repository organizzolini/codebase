import { useMemo } from "react";

import { useKeptGroups } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-kept-groups/use-kept-groups";
import { usePendingContents } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-pending-contents/use-pending-contents";
import { useMetricCatalog } from "../use-metric-catalog/use-metric-catalog";
import { isMetricName } from "../use-metric-catalog/use-metric-catalog.utilities";
import { useMetricTree } from "../use-metric-tree/use-metric-tree";

import { useMetricExpansion } from "./hooks/use-metric-expansion/use-metric-expansion";
import { useMetricGroupRows } from "./hooks/use-metric-group-rows/use-metric-group-rows";

import type { SortingFacetInput } from "../../../../../../graphql/generated/operations";
import type {
  LoadedGroup,
  MetricGroup,
  PendingContents,
} from "../../../../../calendar-frame/events-api.types";
import type { UseGroupFacetsResult } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/use-group-facets.types";
import type { UsePendingContentsResult } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-pending-contents/use-pending-contents.types";
import type { MetricCatalog } from "../../layout-database-metrics.types";
import type {
  UseLayoutMetricGroupsOptions,
  UseLayoutMetricGroupsResult,
} from "./use-layout-metric-groups.types";

// 🧩 Hook

/**
 * Gives the groups read as a sorted metrics tree, which are open, and those shown now; the last read stays meanwhile.
 */
export function useLayoutMetricGroups(
  facets: UseGroupFacetsResult,
  options: Readonly<UseLayoutMetricGroupsOptions>,
): UseLayoutMetricGroupsResult {
  const { open: shared, sort } = options;

  // 🪝 Hooks
  const { catalog } = useMetricCatalog();
  const { getPendingContents } = usePendingContents();
  const { groups: loaded } = useKeptGroups(facets.groups);
  const { flattenMetricGroups, sortMetricGroups } = useMetricTree();
  const { failed } = facets;
  const { expanded } = shared.state;
  // Groups kept while a new tree is read show no placeholders: what waits is known only from the answer itself.
  const answered = facets.groups !== null;
  // Every group the API returns, empty ones too: none is ever left out.
  const groups = useMemo(
    () =>
      sortMetricGroups(
        toMetricGroups(loaded ?? [], {
          expanded: answered ? expanded : new Set<string>(),
          failed,
          getPendingContents,
        }),
        toMetricSort(catalog, sort),
      ),
    [
      answered,
      catalog,
      expanded,
      failed,
      getPendingContents,
      loaded,
      sort,
      sortMetricGroups,
    ],
  );
  const { toggle } = useMetricExpansion(groups, shared);
  const { rows } = useMetricGroupRows(groups, expanded, flattenMetricGroups);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { expanded, groups, rows, toggle };
}

// 🔏 Private Functions

/**
 * The loaded groups as the metrics tree: no values means no data, and an unloaded facet means no children.
 */
function toMetricGroups(
  groups: readonly LoadedGroup[],
  view: Readonly<{
    expanded: ReadonlySet<string>;
    failed: ReadonlySet<string>;
    getPendingContents: UsePendingContentsResult["getPendingContents"];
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
      key: group.key,
      label: group.label,
      level: group.level,
      ...waiting,
      path: null,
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
function toMetricSort(
  catalog: Readonly<MetricCatalog>,
  sort: readonly SortingFacetInput[] | undefined,
): SortingFacetInput[] {
  const facets = sort ?? [];
  const other = facets.findIndex(
    ({ field }) => field !== "duration" && !isMetricName(catalog, field),
  );

  return facets.slice(0, other === -1 ? facets.length : other);
}

/**
 * What an open group with subgroups still waits for, as a field that is absent when nothing waits.
 */
function toPendingField(
  group: Readonly<LoadedGroup>,
  view: Readonly<{
    expanded: ReadonlySet<string>;
    failed: ReadonlySet<string>;
    getPendingContents: UsePendingContentsResult["getPendingContents"];
  }>,
): { pending?: PendingContents } {
  const pending = view.getPendingContents(group, {
    count: group.count,
    failed: view.failed,
    isOpen: group.hasChildren && view.expanded.has(group.id),
  });

  return pending === null ? {} : { pending };
}
