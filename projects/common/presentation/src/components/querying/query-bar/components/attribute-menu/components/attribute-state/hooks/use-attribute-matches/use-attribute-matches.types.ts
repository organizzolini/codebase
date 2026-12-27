import type { AttributeView } from "../../../../attribute-menu.types";

// 🏷️ Types

/** The matches of a menu search. */
export interface UseAttributeMatchesResult {
  listMatches: (
    view: AttributeView,
    text: string,
  ) => { isCut: boolean; paths: { path: string[]; trail: string }[] };
}
