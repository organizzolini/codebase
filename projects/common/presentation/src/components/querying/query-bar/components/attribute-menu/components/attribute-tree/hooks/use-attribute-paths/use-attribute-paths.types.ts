import type { AttributeView } from "../../../../attribute-menu.types";

// 🏷️ Types

/** An attribute tree's paths. */
export interface UseAttributePathsResult {
  listPaths: (
    { index, strip }: AttributeView,
    path: readonly string[],
  ) => { path: string[] }[];
}
