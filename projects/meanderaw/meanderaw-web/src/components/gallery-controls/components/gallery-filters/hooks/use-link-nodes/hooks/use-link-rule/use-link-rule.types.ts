import type {
  FilterField,
  FilterRule,
  GalleryFilterRule,
} from "../../../../../../gallery-controls.types";

// 🏷️ Types

/**
 * Reads one rule as the link holds it.
 */
export interface UseLinkRuleResult {
  /**
   * Reads one rule as the link holds it, or none while it is unfinished, negated, or on a field the catalog lacks.
   */
  toLinkRule: (
    node: GalleryFilterRule,
    fields: ReadonlyMap<string, FilterField>,
  ) => FilterRule | undefined;
  // TODO: Declare what the hook returns.
}
