// 🏷️ Types
import type { Aspect } from "../../aspects.types";

/**
 * Aspects that share a tag. Their orbs never overlap, so a pair is in at most
 * one aspect of each family.
 */
export interface SimpleAspectFamily {
  /** The aspects of the family. */
  aspects: readonly Aspect[];
  /** The tag on every event of the family. */
  aspectTag: "Major Aspect" | "Minor Aspect" | "Specialty Aspect";
}
