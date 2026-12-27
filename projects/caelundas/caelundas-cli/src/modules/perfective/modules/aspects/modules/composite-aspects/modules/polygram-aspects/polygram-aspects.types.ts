// 🏷️ Types
import type {
  QuintupleAspect,
  SextupleAspect,
} from "../../../../aspects.types";
import type { CompoundShape } from "../compound-shapes/compound-shapes.types";

/** A star of bodies evenly spaced around the zodiac. */
export interface Polygram {
  /** The tag on every event of the pattern. */
  aspectTag: "Quintuple Aspect" | "Sextuple Aspect";
  /** The aspects joining the points of the star. */
  shape: CompoundShape<QuintupleAspect | SextupleAspect>;
  /** The symbol its titles open with. */
  symbol: string;
}
