import { useQueryCatalog } from "../../../../../../../query-link/hooks/use-query-catalog/use-query-catalog";
import { useAttributePicks } from "../../../../hooks/use-attribute-picks/use-attribute-picks";
import { useFacetToggle } from "../../../../hooks/use-facet-toggle/use-facet-toggle";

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
  const { countFilterNodes, toCaps, toOverReason } = useQueryCatalog();
  const { toFacets, toggleFilter } = useAttributePicks();
  const { toggleFacet } = useFacetToggle();

  // 🏗 Setup

  // 💪 Handlers
  const toBlockedRow = (
    row: AttributeRowModel,
    view: AttributeView,
  ): AttributeRowModel => {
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
          : toggleFacet(index, query, { path, strip, toFacets });

      blocked = toOverReason({ index, maximum, query, reach, strip }, next, [
        countFilterNodes(next.filtering?.rules ?? []),
        countFilterNodes(query.filtering?.rules ?? []),
      ]);
    }

    return { ...row, blocked };
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return { toBlockedRow };
}
