import { DURATION_BUCKETS } from "../../../filtering/modules/predicates/event-filter-fields.constants";

// 🔐 Private Constants

// 🔑 Public Constants

/** Most subgroups one group returns, in order. */
export const MAXIMUM_METRIC_GROUPS = 500;

/** Separates the names of a tag's rank. */
export const RANK_SEPARATOR = " / ";

/** A duration bucket's rank: its place among the buckets. */
export const DURATION_RANKS: ReadonlyMap<string, string> = new Map(
  DURATION_BUCKETS.map((bucket, index) => [
    bucket.value,
    String(index).padStart(2, "0"),
  ]),
);
