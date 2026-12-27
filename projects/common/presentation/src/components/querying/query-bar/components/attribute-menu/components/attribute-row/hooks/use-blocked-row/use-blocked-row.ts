import { useCallback } from "react";

import { useQueryCatalog } from "../../../../../../../query-link/hooks/use-query-catalog/use-query-catalog";
import { useFilterToggle } from "../../../../hooks/use-filter-toggle/use-filter-toggle";
import { useLevelToggle } from "../../../../hooks/use-level-toggle/use-level-toggle";
import { useAttributeRows } from "../use-attribute-rows/use-attribute-rows";

import type {
  AttributeRowModel,
  AttributeView,
} from "../../../../attribute-menu.types";
import type { UseBlockedRowResult } from "./use-blocked-row.types";

// 🧩 Hook

/**
 * Blocks a row whose tick would pass a limit.
 */
export function useBlockedRow(): UseBlockedRowResult {
  // 🪝 Hooks
  const { countFilterNodes } = useQueryCatalog();
  const { toCaps, toOverReason } = useAttributeRows();
  const { toggleFilter } = useFilterToggle();
  const { toggleLevel } = useLevelToggle();

  // 🏗 Setup

  // 💪 Handlers
  const toBlockedRow = useCallback(
    (row: AttributeRowModel, view: AttributeView): AttributeRowModel => {
      const { box, isDisabled, path } = row;
      const { either, index, limits, query, strip } = view;
      let { blocked } = row;
      const { maximum, reach } = toCaps(limits, strip);

      if (
        blocked === undefined &&
        box !== undefined &&
        !isDisabled &&
        (maximum ?? reach) !== undefined
      ) {
        const next =
          strip === "filter"
            ? toggleFilter(index, query, { either, path })
            : toggleLevel(index, query, { path, strip });

        blocked = toOverReason({ index, maximum, query, reach, strip }, next, [
          countFilterNodes(next.filtering?.rules ?? []),
          countFilterNodes(query.filtering?.rules ?? []),
        ]);
      }

      return { ...row, blocked };
    },
    [countFilterNodes, toCaps, toggleFilter, toggleLevel, toOverReason],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { toBlockedRow };
}
