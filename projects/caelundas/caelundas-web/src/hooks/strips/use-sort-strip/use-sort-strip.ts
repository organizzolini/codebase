import { useGroupItems } from "../use-group-items/use-group-items";
import { useGroupRows } from "../use-group-rows/use-group-rows";

import { useSortChipActions } from "./hooks/use-sort-chip-actions/use-sort-chip-actions";
import { useSortIcon } from "./hooks/use-sort-icon/use-sort-icon";
import { useSortItems } from "./hooks/use-sort-items/use-sort-items";
import { useSortMetric } from "./hooks/use-sort-metric/use-sort-metric";
import { useSorts } from "./hooks/use-sorts/use-sorts";
import { useViewSortItems } from "./hooks/use-view-sort-items/use-view-sort-items";

import type { UseSortStripResult } from "./use-sort-strip.types";

// 🧩 Hook

/**
 * Offers, labels and settles the sorts the sort strip picks.
 */
export function useSortStrip(): UseSortStripResult {
  // 🪝 Hooks

  const { parseSortToken, toSorts, toSortToken, toSortValue } = useSorts();

  const { findSortMetric, labelSort, pathSort, replaceSortAt } = useSortMetric({
    parseSortToken,
    toSortToken,
  });

  const {
    describeTagItems,
    dropListedRows,
    isOfferedRow,
    nestTagItems,
    pickCandidates,
    toFieldItem,
    toTagItemRows,
  } = useGroupRows();

  const { getSortIcon, isSortChoice, labelSortChip, listSortNames } =
    useSortIcon({ findSortMetric, isOfferedRow, labelSort });

  const {
    createKeyItems,
    createMetricSortItems,
    flipSortAt,
    getSortChipIcon,
    prefixTagItem,
  } = useSortItems({ findSortMetric, getSortIcon });

  const { createSortChipActions } = useSortChipActions({ flipSortAt });

  const { createGroupItems } = useGroupItems({
    describeTagItems,
    dropListedRows,
    nestTagItems,
    pickCandidates,
    toFieldItem,
    toTagItemRows,
  });

  const { createSortItems, createViewSortItems } = useViewSortItems({
    createGroupItems,
    createKeyItems,
    createMetricSortItems,
    prefixTagItem,
  });

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    createKeyItems,
    createMetricSortItems,
    createSortChipActions,
    createSortItems,
    createViewSortItems,
    flipSortAt,
    getSortChipIcon,
    getSortIcon,
    isSortChoice,
    labelSort,
    labelSortChip,
    listSortNames,
    pathSort,
    replaceSortAt,
    toSorts,
    toSortValue,
  };
}
