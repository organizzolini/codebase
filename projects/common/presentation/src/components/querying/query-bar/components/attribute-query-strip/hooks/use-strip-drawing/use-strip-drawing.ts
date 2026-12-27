import { useCallback } from "react";

import { useAttributeIndex } from "../../../attribute-menu/components/attribute-index/hooks/use-attribute-index/use-attribute-index";
import { useValueComparisons } from "../../../attribute-menu/components/value-panel/hooks/use-value-comparisons/use-value-comparisons";
import { useFacetName } from "../../../facet-actions/components/facet-name/hooks/use-facet-name/use-facet-name";
import { useAttributeStrip } from "../use-attribute-strip/use-attribute-strip";
import { useMenuAttributes } from "../use-menu-attributes/use-menu-attributes";

import type { QueryCatalog, QueryState } from "../../../../query-bar.types";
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
  const { indexAttributes } = useAttributeIndex();
  const { toDrawing } = useAttributeStrip();
  const { toMenuAttributes } = useMenuAttributes();
  const { toFacetName } = useFacetName();
  const { listComparisons } = useValueComparisons();

  // 🏗 Setup

  // 💪 Handlers
  const drawStrip = useCallback(
    (
      catalog: QueryCatalog,
      value: QueryState,
      strip: AttributeStrip,
    ): StripDrawing => {
      const drawing = toDrawing(catalog, value);
      const { query } = drawing;
      const attributes = toMenuAttributes(catalog, drawing);
      // Indexed on each drawing: a memo's callback would pass the depth limit.
      const index = indexAttributes(attributes);
      const names: StripDrawing["names"][number][] = [];
      const items = {
        filter: query.filtering?.rules,
        group: query.grouping?.levels,
        sort: query.sorting?.levels,
      };

      // A loop rather than a mapping callback keeps the call stacks shallow.
      for (const at of (items[strip] ?? []).keys()) {
        names.push(toFacetName(index, query, { at, listComparisons, strip }));
      }

      return { attributes, drawing, index, names, query };
    },
    [
      indexAttributes,
      listComparisons,
      toDrawing,
      toFacetName,
      toMenuAttributes,
    ],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { drawStrip };
}
