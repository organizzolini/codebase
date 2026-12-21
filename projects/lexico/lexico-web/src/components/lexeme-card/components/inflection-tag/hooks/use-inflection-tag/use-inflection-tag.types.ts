import type { TagDescription } from "../../inflection-tag.types";

// 🏷️ Types

/**
 * Describes a grammatical value as a tag.
 */
export interface UseInflectionTagResult {
  /** A grammatical value's label, spoken name, and badge color. */
  describeTag: (value: string, selected?: boolean) => TagDescription;
  // TODO: Declare what the hook returns.
}
