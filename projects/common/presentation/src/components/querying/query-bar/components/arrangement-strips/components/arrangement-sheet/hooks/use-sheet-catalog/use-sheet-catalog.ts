import { useIsMobile } from "../../../../../../../../../hooks/use-mobile";
import { COMPACT_DISPLAY } from "../../../../../../query-bar.constants";

import type {
  UseSheetCatalogOptions,
  UseSheetCatalogResult,
} from "./use-sheet-catalog.types";

// 🧩 Hook

/**
 * Whether a phone, or Compact query controls, draws the sheet in the strips' place.
 */
export function useSheetCatalog(
  options: Readonly<UseSheetCatalogOptions>,
): UseSheetCatalogResult {
  const { catalog, value } = options;

  // 🪝 Hooks
  // False on the server and first drawing, which are thus the desktop's.
  const isPhone = useIsMobile();

  // 🏗 Setup
  // Compact does nothing on a phone, so it is not offered there.
  const compact = isPhone ? [] : [COMPACT_DISPLAY];
  const offered = { ...catalog, displays: [...catalog.displays, ...compact] };
  const folded = value.display.includes(COMPACT_DISPLAY.slug)
    ? ("side" as const)
    : undefined;
  const variant = isPhone ? ("bottom" as const) : folded;

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    offered,
    sheet: variant && { catalog: offered, variant },
  };
}
