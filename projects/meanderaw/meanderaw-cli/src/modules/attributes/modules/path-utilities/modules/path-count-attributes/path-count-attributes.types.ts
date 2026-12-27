import type { AttributeMetadata } from "../../../../attributes.types";
import type { PATH_COUNTS } from "./path-count-attributes.constants";

// 🏷️ Types

/** A path count's catalog words and key. */
export type PathCount = Pick<
  AttributeMetadata<number>,
  "description" | "formula" | "key" | "name"
>;

/** The key of a count in {@link PATH_COUNTS}. */
export type PathCountKey = (typeof PATH_COUNTS)[number]["key"];

/** One matrix's value for every path count. */
export type PathCounts = Readonly<Record<PathCountKey, number>>;

/** The path counts read off the turns of the strands. */
export type TurnCounts = Pick<
  PathCounts,
  | "inflectionCount"
  | "maxMonotonicTurnLength"
  | "tightestTurnCount"
  | "totalTurnCount"
>;
