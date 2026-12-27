// 🏷️ Types
import type { Aspect } from "../../aspects.types";

/** Aspects sharing a tag, at most one per pair of bodies. */
export interface SimpleAspectFamily {
  /** The aspects of the family. */
  aspects: readonly Aspect[];
  /** The tag on every event of the family. */
  aspectTag: "Major Aspect" | "Minor Aspect" | "Specialty Aspect";
}
