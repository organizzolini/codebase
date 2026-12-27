import type { AttributeMetadata } from "../../../../attributes.types";
import type { MatrixPoint } from "@codebase/meanderaw-core";

// 🏷️ Types

/** Which points a count takes, in LaTeX and in code. */
export interface PointCondition {
  readonly formula: string;
  readonly isCounted: (point: MatrixPoint) => boolean;
}

/** A count of single points: its key, words, and condition. */
export type PointCount = Pick<
  AttributeMetadata<number>,
  "description" | "key" | "name"
> &
  PointCondition;
