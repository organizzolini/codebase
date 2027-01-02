import { useQuerySlices } from "../../../../../query-link/hooks/use-query-slices/use-query-slices";
import { useAttributeIndex } from "../../../attribute-menu/components/attribute-index/hooks/use-attribute-index/use-attribute-index";
import { useValueComparisons } from "../../../attribute-menu/components/value-panel/hooks/use-value-comparisons/use-value-comparisons";
import { useFacetName } from "../../../facet-actions/components/facet-name/hooks/use-facet-name/use-facet-name";
import { useAttributeStrip } from "../use-attribute-strip/use-attribute-strip";
import { useMenuAttributes } from "../use-menu-attributes/use-menu-attributes";

import type { QueryState } from "../../../../../query-link/components/query-language/query-language.types";
import type { QueryCatalog } from "../../../../query-bar.types";
import type { AttributeStrip } from "../../../attribute-menu/attribute-menu.types";
import type {
  StripDrawing,
  UseStripDrawingResult,
} from "./use-strip-drawing.types";

// 🧩 Hook

/**
 * Works out what a strip draws of its catalog and query.
 */
export function useStripDrawing(): UseStripDrawingResult {
  // 🪝 Hooks
  const { canScore } = useQuerySlices();
  const { indexAttributes, isPickedRule } = useAttributeIndex();
  const { toDrawing } = useAttributeStrip();
  const { toMenuAttributes } = useMenuAttributes();
  const { toFacetName } = useFacetName();
  const { listComparisons } = useValueComparisons();

  // 🏗 Setup

  // 💪 Handlers
  const drawStrip = (
    catalog: QueryCatalog,
    value: QueryState,
    strip: AttributeStrip,
  ): StripDrawing => {
    const drawing = toDrawing(catalog, value, canScore);
    const { query } = drawing;
    const attributes = toMenuAttributes(catalog, drawing);
    // Indexed on each drawing: a memo's callback would pass the depth limit.
    const index = indexAttributes(attributes);
    const names: StripDrawing["names"][number][] = [];
    const items = {
      filter: query.filtering?.rules,
      group: query.grouping?.facets,
      select: query.selecting?.attributes,
      sort: query.sorting?.facets,
    };

    // A loop rather than a mapping callback keeps the call stacks shallow.
    for (const at of (items[strip] ?? []).keys()) {
      names.push(
        toFacetName(index, query, {
          at,
          isPickedRule,
          listComparisons,
          strip,
        }),
      );
    }

    return { attributes, drawing, index, names, query };
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return { drawStrip };
}
