import type { AttributeView } from "../../../../attribute-menu.types";

// 🏷️ Types

/** An attribute tree's paths. */
export interface UseAttributePathsResult {
  listPaths: (
    options: AttributeView,
    path: readonly string[],
  ) => { path: string[] }[];
}
