// 🏷️ Types
import type {
  QuadrupleAspect,
  QuintupleAspect,
  SextupleAspect,
  TripleAspect,
} from "../../../../aspects.types";
import type { CompoundShape } from "../compound-shapes/compound-shapes.types";

/** A shape of three to six bodies, with what its events carry. */
export interface CompoundPattern extends CompoundShape {
  /** The tag on every event of the pattern. */
  aspectTag:
    | "Quadruple Aspect"
    | "Quintuple Aspect"
    | "Sextuple Aspect"
    | "Triple Aspect";
  /** Whether its titles draw the focal body after the others. */
  drawsFocalLast?: boolean;
  /** The pattern's name, as its symbol table keys it. */
  name: QuadrupleAspect | QuintupleAspect | SextupleAspect | TripleAspect;
  /** The symbol its titles open with. */
  symbol: string;
}
