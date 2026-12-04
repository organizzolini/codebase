// ♟️ Constants

/** Most subgroups one group returns, in order. */
export const MAXIMUM_METRIC_GROUPS = 500;

/** Milliseconds in a day, the step between local days. */
export const MILLISECONDS_PER_DAY = 86_400_000;

/** The zone read when the dataset holds no event. */
export const DEFAULT_TIMEZONE = "UTC";

/** Why the eventMetrics query is deprecated. */
export const METRICS_DEPRECATION =
  "Use metrics, with the period as the date rule of its filter.";
